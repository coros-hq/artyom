import { useState } from 'react'
import { emptyTokens } from '../lib/tokenStore'

const CATEGORIES = [
  { key: 'colors',      label: 'Colors',         placeholder: { name: 'primary', value: '#6c47ff', description: 'Main brand color' } },
  { key: 'typography',  label: 'Typography',      placeholder: { name: 'heading', value: 'Cal Sans, 32px/1.2', description: 'Page headings' } },
  { key: 'spacing',     label: 'Spacing',         placeholder: { name: 'base', value: '4px' } },
  { key: 'radii',       label: 'Border radius',   placeholder: { name: 'md', value: '8px' } },
  { key: 'shadows',     label: 'Shadows',         placeholder: { name: 'card', value: '0 2px 8px rgba(0,0,0,0.12)' } },
  { key: 'breakpoints', label: 'Breakpoints',     placeholder: { name: 'md', value: '768px' } },
]

function TokenRow({ item, onChange, onDelete, placeholder }) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
      <input
        value={item.name}
        onChange={e => onChange({ ...item, name: e.target.value })}
        placeholder={placeholder.name}
        style={{
          width: 110, background: '#1a1a1a', border: '1px solid #2e2e2e',
          borderRadius: 6, padding: '6px 10px', color: '#e0e0e0',
          fontSize: 12, outline: 'none',
        }}
      />
      <input
        value={item.value}
        onChange={e => onChange({ ...item, value: e.target.value })}
        placeholder={placeholder.value}
        style={{
          flex: 1, background: '#1a1a1a', border: '1px solid #2e2e2e',
          borderRadius: 6, padding: '6px 10px', color: '#e0e0e0',
          fontSize: 12, outline: 'none',
        }}
      />
      {placeholder.description !== undefined && (
        <input
          value={item.description || ''}
          onChange={e => onChange({ ...item, description: e.target.value })}
          placeholder="description (optional)"
          style={{
            width: 160, background: '#1a1a1a', border: '1px solid #2e2e2e',
            borderRadius: 6, padding: '6px 10px', color: '#666',
            fontSize: 12, outline: 'none',
          }}
        />
      )}
      {/* Color preview swatch */}
      {placeholder.key === 'colors' && item.value?.startsWith('#') && (
        <div style={{ width: 20, height: 20, borderRadius: 4, background: item.value, border: '1px solid #333', flexShrink: 0 }} />
      )}
      <button
        onClick={onDelete}
        style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: 14, padding: '0 4px', flexShrink: 0 }}
      >
        ✕
      </button>
    </div>
  )
}

export default function TokenPanel({ project, onSave, onClose }) {
  const [tokens, setTokens] = useState(project?.tokens ?? emptyTokens())
  const [activeTab, setActiveTab] = useState('colors')
  const [saved, setSaved] = useState(false)

  function updateList(key, index, updated) {
    setTokens(prev => ({
      ...prev,
      [key]: prev[key].map((item, i) => i === index ? updated : item)
    }))
  }

  function addRow(key) {
    setTokens(prev => ({
      ...prev,
      [key]: [...prev[key], { name: '', value: '', description: '' }]
    }))
  }

  function deleteRow(key, index) {
    setTokens(prev => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index)
    }))
  }

  function handleSave() {
    onSave(tokens)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const activeCategory = CATEGORIES.find(c => c.key === activeTab)

  return (
    <div style={{
      padding: '16px 48px', borderBottom: '1px solid #1e1e1e',
      background: '#0d0d0d', maxHeight: 420, overflowY: 'auto',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontSize: 13, color: '#aaa', fontWeight: 500 }}>Design tokens</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={handleSave}
            style={{
              padding: '4px 14px', background: saved ? '#1a3a1a' : '#6c47ff',
              border: 'none', borderRadius: 6, color: saved ? '#5DCAA5' : '#fff',
              fontSize: 12, cursor: 'pointer',
            }}
          >
            {saved ? '✓ Saved' : 'Save tokens'}
          </button>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: 13 }}>✕</button>
        </div>
      </div>

      <p style={{ fontSize: 12, color: '#555', marginBottom: 12 }}>
        Define your design system once per project. These tokens are injected into every message automatically.
      </p>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16, flexWrap: 'wrap' }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat.key}
            onClick={() => setActiveTab(cat.key)}
            style={{
              fontSize: 11, padding: '4px 10px', borderRadius: 6, cursor: 'pointer',
              background: activeTab === cat.key ? '#1a1533' : '#1a1a1a',
              border: `1px solid ${activeTab === cat.key ? '#2e2060' : '#2e2e2e'}`,
              color: activeTab === cat.key ? '#a78bfa' : '#666',
            }}
          >
            {cat.label}
            {tokens[cat.key]?.length > 0 && (
              <span style={{ marginLeft: 4, fontSize: 10, color: activeTab === cat.key ? '#a78bfa' : '#555' }}>
                {tokens[cat.key].length}
              </span>
            )}
          </button>
        ))}
        <button
          onClick={() => setActiveTab('components')}
          style={{
            fontSize: 11, padding: '4px 10px', borderRadius: 6, cursor: 'pointer',
            background: activeTab === 'components' ? '#1a1533' : '#1a1a1a',
            border: `1px solid ${activeTab === 'components' ? '#2e2060' : '#2e2e2e'}`,
            color: activeTab === 'components' ? '#a78bfa' : '#666',
          }}
        >
          Component notes
        </button>
      </div>

      {/* Token rows */}
      {activeTab === 'components' ? (
        <div>
          <p style={{ fontSize: 12, color: '#555', marginBottom: 8 }}>
            Describe your existing components, patterns, or anything the model should know about your UI.
          </p>
          <textarea
            value={tokens.components}
            onChange={e => setTokens(prev => ({ ...prev, components: e.target.value }))}
            placeholder={`e.g. We use shadcn/ui as our base component library.\nAll buttons use rounded-full.\nWe have a custom DataTable built with TanStack Table.\nModals always use a centered overlay with a blurred backdrop.`}
            style={{
              width: '100%', background: '#1a1a1a', border: '1px solid #2e2e2e',
              borderRadius: 8, padding: '10px 14px', color: '#e0e0e0',
              fontSize: 12, resize: 'vertical', outline: 'none',
              lineHeight: 1.6, minHeight: 100,
            }}
          />
        </div>
      ) : (
        <div>
          {/* Column headers */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 6, paddingLeft: 2 }}>
            <span style={{ width: 110, fontSize: 11, color: '#555' }}>name</span>
            <span style={{ flex: 1, fontSize: 11, color: '#555' }}>value</span>
            {activeCategory?.placeholder?.description !== undefined && (
              <span style={{ width: 160, fontSize: 11, color: '#555' }}>description</span>
            )}
          </div>

          {tokens[activeTab]?.map((item, i) => (
            <TokenRow
              key={i}
              item={item}
              placeholder={{ ...activeCategory.placeholder, key: activeTab }}
              onChange={updated => updateList(activeTab, i, updated)}
              onDelete={() => deleteRow(activeTab, i)}
            />
          ))}

          <button
            onClick={() => addRow(activeTab)}
            style={{
              marginTop: 4, fontSize: 12, color: '#6c47ff', background: 'none',
              border: '1px dashed #2e2060', borderRadius: 6, padding: '6px 14px',
              cursor: 'pointer', width: '100%',
            }}
          >
            + Add {activeCategory?.label.toLowerCase()} token
          </button>
        </div>
      )}
    </div>
  )
}