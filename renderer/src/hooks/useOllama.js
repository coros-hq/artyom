import { useState, useRef } from 'react'
import { getMode } from '../config/modes'
import { formatTokensForPrompt } from '../lib/tokenStore'
import { loadChunksForMode, getRelevantChunksFromList } from '../lib/bookStore'
import { fetchAndChunkUrl, getRelevantDocChunks, getDocUrls } from '../lib/docFetcher'

const OLLAMA_URL = 'http://localhost:11434/api/chat'
const MODEL = 'gemma3'

const BOOK_PREFIX = `You also have access to excerpts from a reference book.
When these excerpts are relevant, weave the concepts naturally into your advice.\n\n`

async function buildSystemPromptAsync(query, customPrompt = '', tokens = null, modeId = 'design') {
  const mode = getMode(modeId)
  const base = customPrompt
    ? `${mode.systemPrompt}\n\nAdditional instructions for this project:\n${customPrompt}`
    : mode.systemPrompt

  let context = ''

  const tokenContext = formatTokensForPrompt(tokens)
  if (tokenContext) context += `\n\n${tokenContext}`

  // Book — mode-scoped
  const bookChunks = loadChunksForMode(modeId)
  if (bookChunks.length) {
    const relevant = getRelevantChunksFromList(bookChunks, query)
    if (relevant.length) {
      context += `\n\n${BOOK_PREFIX}`
      context += relevant.map((c, i) => `--- Book excerpt ${i + 1} ---\n${c}`).join('\n\n')
    }
  }

  // Live docs
  const urls = getDocUrls()
  if (urls.length) {
    const allDocChunks = []
    for (const url of urls) {
      try {
        const chunks = await fetchAndChunkUrl(url)
        allDocChunks.push(...chunks)
      } catch (err) {
        console.warn('Failed to fetch doc:', url, err)
      }
    }
    const relevant = getRelevantDocChunks(allDocChunks, query)
    if (relevant.length) {
      context += `\n\n--- Reference documentation ---\n`
      context += relevant.map((c, i) => `--- Doc excerpt ${i + 1} ---\n${c}`).join('\n\n')
    }
  }

  return base + context
}

export function useOllama() {
  const [isStreaming, setIsStreaming] = useState(false)
  const abortRef = useRef(null)

  async function sendMessage(messages, onChunk, onDone, customPrompt = '', tokens = null, modeId = 'design') {
    setIsStreaming(true)
    abortRef.current = new AbortController()
  
    const lastUser = [...messages].reverse().find(m => m.role === 'user')
    const systemPrompt = await buildSystemPromptAsync(
      lastUser?.content ?? '',
      customPrompt,
      tokens,
      modeId
    )

    // Convert messages — if a message has an image, use multimodal format
    const formattedMessages = messages.map(msg => {
      if (msg.images && msg.images.length > 0) {
        return {
          role: msg.role,
          content: msg.content,
          images: msg.images, // base64 strings, no data: prefix
        }
      }
      return { role: msg.role, content: msg.content }
    })
  
    const payload = {
      model: MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        ...formattedMessages,
      ],
      options: {
        num_ctx: 8192,       // double the context window
        num_predict: 1024,   // cap response length — speeds up completion
      },
      stream: true,
    }
  
    try {
      const res = await fetch(OLLAMA_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: abortRef.current.signal,
      })
  
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let fullText = ''
  
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const lines = decoder.decode(value).split('\n').filter(Boolean)
        for (const line of lines) {
          try {
            const json = JSON.parse(line)
            const chunk = json.message?.content ?? ''
            if (chunk) {
              fullText += chunk
              onChunk(fullText)
            }
          } catch {}
        }
      }
      onDone(fullText)
    } catch (err) {
      if (err.name !== 'AbortError') console.error('Ollama error:', err)
    } finally {
      setIsStreaming(false)
    }
  }

  function stop() {
    abortRef.current?.abort()
    setIsStreaming(false)
  }

  return { sendMessage, isStreaming, stop }
}