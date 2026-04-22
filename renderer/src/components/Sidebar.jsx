import { useState } from 'react'
import ModeSelector from './ModeSelector'
import { hasBookForMode, extractAndSaveBookForMode } from '../lib/bookStore'

export default function Sidebar({ mode, onModeChange, projects, activeProject, onSelect, onCreate, onDelete, onRename }) {
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [bookLoaded, setBookLoaded] = useState(() => hasBookForMode(mode))
  const [bookLoading, setBookLoading] = useState(false)

  // Update book status when mode changes
  useState(() => {
    setBookLoaded(hasBookForMode(mode))
  }, [mode])

  function startRename(e, project) {
    e.stopPropagation()
    setEditingId(project.id)
    setEditName(project.name)
  }

  function commitRename(id) {
    if (editName.trim()) onRename(id, editName.trim())
    setEditingId(null)
  }

  return (
    <aside style={{
      width: 220, background: '#161616',
      borderRight: '1px solid #2a2a2a',
      display: 'flex', flexDirection: 'column', height: '100%',
    }}>
      {/* Drag region + logo */}
      <div style={{
        WebkitAppRegion: 'drag', height: 52, paddingLeft: 80,
        display: 'flex', alignItems: 'center', flexShrink: 0,
      }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: '#fff', WebkitAppRegion: 'no-drag' }}>
          ✦ AI Assistant
        </span>
      </div>

      {/* Mode selector */}
      <ModeSelector activeMode={mode} onChange={onModeChange} />

      {/* New project button */}
      <div style={{ padding: '10px 12px 6px' }}>
        <button
          onClick={onCreate}
          style={{
            width: '100%', padding: '8px 12px',
            background: mode === 'design' ? '#6c47ff' : '#0f9e6e',
            border: 'none', borderRadius: 8, color: '#fff',
            fontSize: 13, cursor: 'pointer', textAlign: 'left',
          }}
        >
          + New project
        </button>
      </div>

      {/* Project list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px' }}>
        <div style={{ fontSize: 11, color: '#555', textTransform: 'uppercase', letterSpacing: 1, padding: '8px 6px 4px' }}>
          Projects
        </div>

        {projects.length === 0 && (
          <div style={{ fontSize: 12, color: '#444', padding: '8px 6px' }}>
            No {mode} projects yet
          </div>
        )}

        {projects.map(p => {
          const modeConfig = mode === 'design'
            ? { active: '#1f1a3a', border: '#2e2060', text: '#c4b5fd' }
            : { active: '#0a2218', border: '#0f5a30', text: '#5DCAA5' }

          return (
            <div
              key={p.id}
              onClick={() => onSelect(p.id)}
              style={{
                padding: '8px 10px', borderRadius: 8, cursor: 'pointer', marginBottom: 2,
                background: activeProject?.id === p.id ? modeConfig.active : 'transparent',
                border: `1px solid ${activeProject?.id === p.id ? modeConfig.border : 'transparent'}`,
                display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              {editingId === p.id ? (
                <input
                  autoFocus
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  onBlur={() => commitRename(p.id)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') commitRename(p.id)
                    if (e.key === 'Escape') setEditingId(null)
                  }}
                  onClick={e => e.stopPropagation()}
                  style={{
                    flex: 1, background: '#2a2a2a', border: '1px solid #444',
                    borderRadius: 4, padding: '2px 6px', color: '#fff',
                    fontSize: 13, outline: 'none',
                  }}
                />
              ) : (
                <>
                  <span style={{
                    flex: 1, fontSize: 13,
                    color: activeProject?.id === p.id ? modeConfig.text : '#aaa',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {p.name}
                  </span>
                  <span style={{ fontSize: 10, color: '#555', flexShrink: 0 }}>{p.messageCount}</span>
                  <button onClick={e => startRename(e, p)} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: 12, padding: '0 2px' }}>✎</button>
                  <button onClick={e => { e.stopPropagation(); onDelete(p.id) }} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: 12, padding: '0 2px' }}>✕</button>
                </>
              )}
            </div>
          )
        })}
      </div>

      {/* Book upload — mode scoped */}
      <div style={{ padding: '12px', borderTop: '1px solid #1e1e1e' }}>
        <div style={{ fontSize: 11, color: '#555', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
          Knowledge base
        </div>
        {bookLoaded ? (
          <div style={{
            fontSize: 12, padding: '8px 10px', borderRadius: 8,
            background: mode === 'design' ? '#1a1533' : '#0a2218',
            border: `1px solid ${mode === 'design' ? '#2e2060' : '#0f5a30'}`,
            color: mode === 'design' ? '#a78bfa' : '#5DCAA5',
          }}>
            ✦ Book loaded
            <button
              onClick={() => {
                localStorage.removeItem(`${mode}_book_chunks`)
                setBookLoaded(false)
              }}
              style={{ display: 'block', marginTop: 4, fontSize: 11, color: '#666', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              Remove
            </button>
          </div>
        ) : (
          <label style={{
            display: 'block', border: '1px dashed #333', borderRadius: 8,
            padding: '10px 8px', textAlign: 'center', cursor: 'pointer',
            fontSize: 12, color: bookLoading ? '#888' : '#555',
          }}>
            <input type="file" accept=".pdf" style={{ display: 'none' }} onChange={async e => {
              const file = e.target.files[0]
              if (!file) return
              setBookLoading(true)
              await extractAndSaveBookForMode(file, mode)
              setBookLoaded(true)
              setBookLoading(false)
            }} />
            {bookLoading ? '⏳ Processing…' : `＋ Add ${mode} book`}
          </label>
        )}
      </div>
    </aside>
  )
}