import { scoreChunk } from './docFetcher'

export function saveChunksForMode(modeId, chunks) {
  const key = `${modeId}_book_chunks`
  localStorage.setItem(key, JSON.stringify(chunks))
}

export function loadChunksForMode(modeId) {
  try {
    const key = `${modeId}_book_chunks`
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

export function hasBookForMode(modeId) {
  return loadChunksForMode(modeId).length > 0
}

export function getRelevantChunksFromList(chunks, query, topK = 4) {
  return chunks
    .map(chunk => ({ chunk, score: scoreChunk(chunk, query) }))
    .filter(c => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(c => c.chunk)
}

export async function extractAndSaveBookForMode(file, modeId) {
  const pdfjsLib = await import('pdfjs-dist')
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString()

  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  let fullText = ''
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    fullText += content.items.map(item => item.str).join(' ') + '\n'
  }

  const chunks = chunkText(fullText)
  saveChunksForMode(modeId, chunks)
  return chunks.length
}