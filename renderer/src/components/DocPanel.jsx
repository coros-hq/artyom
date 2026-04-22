import { useState, useEffect } from 'react'
import { addDocUrl, removeDocUrl, getDocUrls, fetchAndChunkUrl } from '../lib/docFetcher'

const QUICK_URLS = [
  { label: 'shadcn/ui', url: 'https://ui.shadcn.com/docs' },
  { label: 'Tailwind CSS', url: 'https://tailwindcss.com/docs' },
  { label: 'Radix UI', url: 'https://www.radix-ui.com/primitives/docs/overview/introduction' },
  { label: 'WCAG guidelines', url: 'https://www.w3.org/WAI/WCAG21/quickref/' },
]

export default function DocPanel({ onClose }) {
  const [urls, setUrls] = useState(getDocUrls())
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(null)
  const [error, setError] = useState(null)

  async function handleAdd(url) {
    const trimmed = (url || input).trim()
    if (!trimmed) return
    if (!trimmed.startsWith('http')) {
      setError('URL must start with http:// or https://')
      return
    }

    setLoading(trimmed)
    setError(null)
    try {
      await fetchAndChunkUrl(trimmed)
      addDocUrl(trimmed)
      setUrls(getDocUrls())
      setInput('')
    } catch (e) {
      setError('Failed to fetch — check the URL and try again')
    } finally {
      setLoading(null)
    }
  }

  function handleRemove(url) {
    removeDocUrl(url)
    setUrls(getDocUrls())
  }

  function displayUrl(url) {
    try { return new URL(url).hostname + new URL(url).pathname } catch { return url }
  }

  return (
    <div style={{
      padding: '16px 48px', borderBottom: '1px solid #1e1e1e',
      background: '#0d0d0d',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontSize: 13, color: '#aaa', fontWeight: 500 }}>Reference docs</span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: 13 }}>✕</button>
      </div>

      <p style={{ fontSize: 12, color: '#555', marginBottom: 12 }}>
        Paste any public URL — docs, articles, Notion pages. Relevant sections are injected automatically per message.
      </p>

      {/* Quick add buttons */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        {QUICK_URLS.map(({ label, url }) => (
          <button
            key={url}
            onClick={() => handleAdd(url)}
            disabled={urls.includes(url) || loading === url}
            style={{
              fontSize: 11, padding: '4px 10px', borderRadius: 6,
              background: urls.includes(url) ? '#1a1533' : '#1a1a1a',
              border: `1px solid ${urls.includes(url) ? '#2e2060' : '#2e2e2e'}`,
              color: urls.includes(url) ? '#a78bfa' : '#888',
              cursor: urls.includes(url) ? 'default' : 'pointer',
            }}
          >
            {loading === url ? '⏳' : urls.includes(url) ? '✓ ' : '+ '}{label}
          </button>
        ))}
      </div>

      {/* Custom URL input */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleAdd() }}
          placeholder="https://your-docs-url.com/..."
          style={{
            flex: 1, background: '#1a1a1a', border: '1px solid #2e2e2e',
            borderRadius: 8, padding: '8px 12px', color: '#e0e0e0',
            fontSize: 13, outline: 'none',
          }}
        />
        <button
          onClick={() => handleAdd()}
          disabled={!input.trim() || !!loading}
          style={{
            padding: '8px 16px', background: '#6c47ff', border: 'none',
            borderRadius: 8, color: '#fff', fontSize: 13, cursor: 'pointer',
          }}
        >
          {loading ? '⏳' : 'Add'}
        </button>
      </div>

      {error && <p style={{ fontSize: 12, color: '#f09595', marginBottom: 8 }}>{error}</p>}

      {/* Added URLs */}
      {urls.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {urls.map(url => (
            <div key={url} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: '#161616', border: '1px solid #2a2a2a',
              borderRadius: 8, padding: '8px 12px',
            }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#5DCAA5', flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 12, color: '#888', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {displayUrl(url)}
              </span>
              <button
                onClick={() => handleRemove(url)}
                style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: 12, padding: 0 }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}