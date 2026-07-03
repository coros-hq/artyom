import { useState } from 'react'

function SvgWireframe({ code }) {
  const [showCode, setShowCode] = useState(false)

  function handleExport() {
    const blob = new Blob([code], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'wireframe.svg'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div style={{
      border: '1px solid #2e2e2e', borderRadius: 12,
      overflow: 'hidden', margin: '8px 0', background: '#111',
    }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 12px', borderBottom: '1px solid #2e2e2e', background: '#161616',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, color: '#a78bfa', background: '#1a1533', padding: '2px 8px', borderRadius: 4 }}>SVG Wireframe</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            onClick={() => setShowCode(p => !p)}
            style={{ fontSize: 11, padding: '3px 10px', borderRadius: 6, background: '#1a1a1a', border: '1px solid #2e2e2e', color: '#888', cursor: 'pointer' }}
          >
            {showCode ? 'View wireframe' : 'View code'}
          </button>
          <button
            onClick={handleExport}
            style={{ fontSize: 11, padding: '3px 10px', borderRadius: 6, background: '#1a1533', border: '1px solid #2e2060', color: '#a78bfa', cursor: 'pointer' }}
          >
            ↓ Export SVG
          </button>
        </div>
      </div>

      {/* Content */}
      {showCode ? (
        <pre style={{
          padding: 16, margin: 0, overflowX: 'auto',
          fontSize: 11, color: '#a78bfa', fontFamily: 'monospace',
          lineHeight: 1.6, background: '#0d0d0d',
        }}>
          {code}
        </pre>
      ) : (
        <div
          style={{ padding: 16, background: '#1a1a1a', overflowX: 'auto' }}
          dangerouslySetInnerHTML={{ __html: code }}
        />
      )}
    </div>
  )
}

function HtmlWireframe({ code }) {
  const [showCode, setShowCode] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  function handleExport() {
    const blob = new Blob([code], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'prototype.html'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div style={{
      border: '1px solid #2e2e2e', borderRadius: 12,
      overflow: 'hidden', margin: '8px 0', background: '#111',
    }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 12px', borderBottom: '1px solid #2e2e2e', background: '#161616',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, color: '#5DCAA5', background: '#0a2218', padding: '2px 8px', borderRadius: 4 }}>HTML Prototype</span>
          <span style={{ fontSize: 11, color: '#555' }}>interactive</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            onClick={() => setIsExpanded(p => !p)}
            style={{ fontSize: 11, padding: '3px 10px', borderRadius: 6, background: '#1a1a1a', border: '1px solid #2e2e2e', color: '#888', cursor: 'pointer' }}
          >
            {isExpanded ? '⊟ Collapse' : '⊞ Expand'}
          </button>
          <button
            onClick={() => setShowCode(p => !p)}
            style={{ fontSize: 11, padding: '3px 10px', borderRadius: 6, background: '#1a1a1a', border: '1px solid #2e2e2e', color: '#888', cursor: 'pointer' }}
          >
            {showCode ? 'View prototype' : 'View code'}
          </button>
          <button
            onClick={handleExport}
            style={{ fontSize: 11, padding: '3px 10px', borderRadius: 6, background: '#0a2218', border: '1px solid #0f5a30', color: '#5DCAA5', cursor: 'pointer' }}
          >
            ↓ Export HTML
          </button>
        </div>
      </div>

      {/* Content */}
      {showCode ? (
        <pre style={{
          padding: 16, margin: 0, overflowX: 'auto',
          fontSize: 11, color: '#5DCAA5', fontFamily: 'monospace',
          lineHeight: 1.6, background: '#0d0d0d',
          maxHeight: isExpanded ? 'none' : 400,
        }}>
          {code}
        </pre>
      ) : (
        <iframe
          srcDoc={code}
          style={{
            width: '100%',
            height: isExpanded ? 800 : 480,
            border: 'none',
            background: '#fff',
            display: 'block',
          }}
          sandbox="allow-scripts allow-same-origin"
          title="HTML Prototype"
        />
      )}
    </div>
  )
}

export { SvgWireframe, HtmlWireframe }