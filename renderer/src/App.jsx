import { useState, useRef, useEffect } from 'react'
import { useOllama } from './hooks/useOllama'
import { useProjects } from './hooks/useProjects'
import { getMode } from './config/modes'
import MarkdownMessage from './components/MarkdownMessage'
import Sidebar from './components/Sidebar'
import DocPanel from './components/DocPanel'
import TokenPanel from './components/TokenPanel'
import PromptTemplates from './components/PromptTemplates'
import ExportMenu from './components/ExportMenu'

export default function App() {
  const [activeMode, setActiveMode] = useState(
    () => localStorage.getItem('activeMode') || 'design'
  )
  const [input, setInput] = useState('')
  const [pendingImages, setPendingImages] = useState([])
  const [imagePreview, setImagePreview] = useState([])
  const [showPromptEditor, setShowPromptEditor] = useState(false)
  const [showDocPanel, setShowDocPanel] = useState(false)
  const [showTokenPanel, setShowTokenPanel] = useState(false)
  const [showExportMenu, setShowExportMenu] = useState(false)
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)

  const { sendMessage, isStreaming, stop } = useOllama()
  const {
    projects, activeProject,
    createProject, loadProject,
    saveMessages, saveMessagesLocal,
    deleteProject, renameProject,
    setActiveProject,
  } = useProjects(activeMode)

  const mode = getMode(activeMode)
  const messages = activeProject?.messages ?? []

  // Persist active mode
  function handleModeChange(newMode) {
    setActiveMode(newMode)
    localStorage.setItem('activeMode', newMode)
    setShowDocPanel(false)
    setShowTokenPanel(false)
    setShowPromptEditor(false)
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 200) + 'px'
  }, [input])

  // Auto-load first project on mode change
  useEffect(() => {
    async function init() {
      const list = await window.projects.list(activeMode)
      if (list.length === 0) {
        await createProject(`${mode.label} project 1`)
      } else {
        await loadProject(list[0].id)
      }
    }
    init()
  }, [activeMode])

  // Screenshot listener
  useEffect(() => {
    function handleScreenshot(base64) {
      setPendingImages(prev => [...prev, base64])
      const blob = new Blob(
        [Uint8Array.from(atob(base64), c => c.charCodeAt(0))],
        { type: 'image/jpeg' }
      )
      setImagePreview(prev => [...prev, URL.createObjectURL(blob)])
    }
    window.projects.onScreenshot(handleScreenshot)
    return () => window.projects.removeScreenshotListener(handleScreenshot)
  }, [])

  function fileToBase64(file) {
    return new Promise(resolve => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result.split(',')[1])
      reader.readAsDataURL(file)
    })
  }

  async function handleImageAttach(e) {
    const files = Array.from(e.target.files || []).filter(f => f.type.startsWith('image/'))
    const base64s = await Promise.all(files.map(fileToBase64))
    setPendingImages(prev => [...prev, ...base64s])
    setImagePreview(prev => [...prev, ...files.map(f => URL.createObjectURL(f))])
  }

  async function handlePaste(e) {
    const items = Array.from(e.clipboardData?.items || []).filter(i => i.type.startsWith('image/'))
    const files = items.map(i => i.getAsFile())
    const base64s = await Promise.all(files.map(fileToBase64))
    setPendingImages(prev => [...prev, ...base64s])
    setImagePreview(prev => [...prev, ...files.map(f => URL.createObjectURL(f))])
  }

  async function handleSend() {
    const text = input.trim()
    if ((!text && !pendingImages.length) || isStreaming || !activeProject) return
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = '48px'

    const userMsg = {
      role: 'user',
      content: text || 'Please analyze this.',
      images: pendingImages.length ? pendingImages : undefined,
      imagePreviews: imagePreview.length ? imagePreview : undefined,
    }

    setPendingImages([])
    setImagePreview([])

    const messagesWithUser = [...messages, userMsg]
    await saveMessages(messagesWithUser)
    saveMessagesLocal([...messagesWithUser, { role: 'assistant', content: '', streaming: true }])

    const history = messagesWithUser.map(({ role, content, images }) => ({
      role, content, ...(images ? { images } : {})
    }))

    await sendMessage(
      history,
      (fullText) => {
        saveMessagesLocal([...messagesWithUser, { role: 'assistant', content: fullText, streaming: true }])
      },
      async (fullText) => {
        await saveMessages([...messagesWithUser, { role: 'assistant', content: fullText }])
      },
      activeProject.systemPrompt ?? '',
      activeProject.tokens ?? null,
      activeMode   // ← pass mode so correct system prompt is used
    )
  }

  async function handleSaveTokens(tokens) {
    const updated = { ...activeProject, tokens }
    await window.projects.save(activeMode, updated)
    setActiveProject(updated)
  }

  function handleTemplateSelect(prompt) {
    setInput(prompt)
    document.querySelector('textarea')?.focus()
  }

  const accentColor = mode.color

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#0f0f0f', color: '#e8e8e8', fontFamily: 'sans-serif' }}>
      <Sidebar
        mode={activeMode}
        onModeChange={handleModeChange}
        projects={projects}
        activeProject={activeProject}
        onSelect={loadProject}
        onCreate={() => createProject(`${mode.label} project ${projects.length + 1}`)}
        onDelete={deleteProject}
        onRename={renameProject}
      />

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Top bar */}
        <div style={{
          height: 52, WebkitAppRegion: 'drag', flexShrink: 0,
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', padding: '0 24px',
          borderBottom: '1px solid #1e1e1e', position: 'relative',
        }}>
          <span style={{ fontSize: 14, color: '#aaa', WebkitAppRegion: 'no-drag' }}>
            {activeProject?.name ?? ''}
          </span>

          {activeProject && (
            <div style={{ display: 'flex', gap: 8, WebkitAppRegion: 'no-drag' }}>
              {activeMode === 'design' && (
                <button onClick={() => setShowTokenPanel(p => !p)} style={{
                  background: showTokenPanel ? mode.colorLight : 'none',
                  border: `1px solid ${showTokenPanel ? mode.colorBorder : '#2e2e2e'}`,
                  borderRadius: 6, color: showTokenPanel ? mode.colorText : '#666',
                  fontSize: 12, padding: '4px 10px', cursor: 'pointer',
                }}>◈ Tokens</button>
              )}
              <button onClick={() => setShowDocPanel(p => !p)} style={{
                background: showDocPanel ? mode.colorLight : 'none',
                border: `1px solid ${showDocPanel ? mode.colorBorder : '#2e2e2e'}`,
                borderRadius: 6, color: showDocPanel ? mode.colorText : '#666',
                fontSize: 12, padding: '4px 10px', cursor: 'pointer',
              }}>⊕ Docs</button>
              <button onClick={() => setShowPromptEditor(p => !p)} style={{
                background: 'none', border: '1px solid #2e2e2e',
                borderRadius: 6, color: '#666', fontSize: 12,
                padding: '4px 10px', cursor: 'pointer',
              }}>⚙ Prompt</button>
              <button onClick={() => setShowExportMenu(p => !p)} style={{
                background: showExportMenu ? mode.colorLight : 'none',
                border: `1px solid ${showExportMenu ? mode.colorBorder : '#2e2e2e'}`,
                borderRadius: 6, color: showExportMenu ? mode.colorText : '#666',
                fontSize: 12, padding: '4px 10px', cursor: 'pointer',
              }}>↑ Export</button>
            </div>
          )}

          {showExportMenu && activeProject && (
            <ExportMenu project={activeProject} onClose={() => setShowExportMenu(false)} />
          )}
        </div>

        {/* Panels */}
        {showDocPanel && <DocPanel onClose={() => setShowDocPanel(false)} mode={activeMode} />}
        {showTokenPanel && activeMode === 'design' && (
          <TokenPanel project={activeProject} onSave={handleSaveTokens} onClose={() => setShowTokenPanel(false)} />
        )}
        {showPromptEditor && activeProject && (
          <div style={{ padding: '16px 48px', borderBottom: '1px solid #1e1e1e', background: '#111' }}>
            <p style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>
              Additional instructions for this project
            </p>
            <textarea
              defaultValue={activeProject.systemPrompt}
              onBlur={e => {
                const updated = { ...activeProject, systemPrompt: e.target.value }
                window.projects.save(activeMode, updated)
                setActiveProject(updated)
              }}
              placeholder={activeMode === 'design'
                ? 'e.g. Always use shadcn/ui. Brand color is #6c47ff. Use 4px spacing scale.'
                : 'e.g. We are a B2B SaaS targeting mid-market. ARR is $2M. Main competitors are X and Y.'
              }
              style={{
                width: '100%', background: '#1a1a1a', border: '1px solid #2e2e2e',
                borderRadius: 8, padding: '10px 14px', color: '#e0e0e0',
                fontSize: 13, resize: 'vertical', outline: 'none',
                lineHeight: 1.6, minHeight: 80,
              }}
            />
          </div>
        )}

        {/* Messages */}
        {!activeProject ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{mode.icon}</div>
              <p>Create or select a project to get started</p>
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, overflowY: 'auto', padding: '32px 48px', display: 'flex', flexDirection: 'column', gap: 24 }}>
            {messages.filter(m => !m.streaming || m.content).length === 0 && (
              <div style={{ margin: 'auto', textAlign: 'center', color: '#555' }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>{mode.emptyState.icon}</div>
                <h2 style={{ fontSize: 20, color: '#aaa', marginBottom: 8 }}>{mode.emptyState.title}</h2>
                <p style={{ fontSize: 14 }}>{mode.emptyState.subtitle}</p>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '72%', padding: '12px 16px', fontSize: 14,
                  borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  background: msg.role === 'user' ? accentColor : '#1e1e1e',
                }}>
                  {msg.imagePreviews?.map((src, j) => (
                    <img key={j} src={src} style={{ maxHeight: 200, maxWidth: '100%', borderRadius: 8, marginBottom: 8, display: 'block' }} />
                  ))}
                  {msg.role === 'user'
                    ? <p style={{ color: '#fff', lineHeight: 1.6, whiteSpace: 'pre-wrap', margin: 0 }}>{msg.content}</p>
                    : <MarkdownMessage content={msg.content} />
                  }
                  {msg.streaming && <span style={{ display: 'inline-block', width: 7, height: 13, background: '#666', marginLeft: 3, borderRadius: 2, animation: 'blink 1s infinite' }} />}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        )}

        {/* Prompt templates */}
        {activeProject && (
          <PromptTemplates
            templates={mode.templates}
            onSelect={handleTemplateSelect}
          />
        )}

        {/* Input bar */}
        <div style={{ padding: '8px 48px 24px', borderTop: '1px solid #1e1e1e' }}>
          {imagePreview.length > 0 && (
            <div style={{ display: 'flex', gap: 8, padding: '8px 0', flexWrap: 'wrap' }}>
              {imagePreview.map((src, i) => (
                <div key={i} style={{ position: 'relative' }}>
                  <img src={src} style={{ height: 72, width: 72, objectFit: 'cover', borderRadius: 8, border: '1px solid #2e2e2e' }} />
                  <button
                    onClick={() => { setPendingImages(p => p.filter((_, j) => j !== i)); setImagePreview(p => p.filter((_, j) => j !== i)) }}
                    style={{ position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: '50%', background: '#333', border: 'none', color: '#fff', fontSize: 10, cursor: 'pointer' }}
                  >✕</button>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', paddingTop: 8 }}>
            <label style={{ cursor: 'pointer', flexShrink: 0 }}>
              <input type="file" accept="image/*" multiple onChange={handleImageAttach} style={{ display: 'none' }} />
              <div style={{ width: 44, height: 44, borderRadius: 12, background: '#1a1a1a', border: '1px solid #2e2e2e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, color: '#666' }}>⊕</div>
            </label>

            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
              onPaste={handlePaste}
              placeholder={activeProject
                ? activeMode === 'design'
                  ? 'Describe your project or ask a design question…'
                  : 'Share a strategy, metric, or business challenge…'
                : 'Select a project first…'
              }
              disabled={!activeProject}
              style={{
                flex: 1, background: '#1a1a1a', border: '1px solid #2e2e2e', borderRadius: 12,
                padding: '12px 16px', color: '#e8e8e8', fontSize: 14, resize: 'none',
                outline: 'none', lineHeight: 1.5, minHeight: 48, maxHeight: 200, overflowY: 'auto',
              }}
              rows={1}
            />

            <button
              onClick={isStreaming ? stop : handleSend}
              style={{
                width: 44, height: 44, borderRadius: 12, border: 'none', cursor: 'pointer',
                background: isStreaming ? '#3a3a3a' : accentColor,
                color: '#fff', fontSize: 18, display: 'flex',
                alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}
            >
              {isStreaming ? '■' : '↑'}
            </button>
          </div>
        </div>
      </main>

      <style>{`* { box-sizing: border-box; margin: 0; padding: 0; } html, body, #root { height: 100%; overflow: hidden; background: #0f0f0f; } @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }`}</style>
    </div>
  )
}