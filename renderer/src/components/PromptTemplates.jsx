export default function PromptTemplates({ templates, onSelect }) {
  return (
    <div style={{
      display: 'flex', gap: 6, padding: '10px 48px 0',
      overflowX: 'auto', flexShrink: 0, scrollbarWidth: 'none',
    }}>
      {templates.map(t => (
        <button
          key={t.label}
          onClick={() => onSelect(t.prompt)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 12px', borderRadius: 20, flexShrink: 0,
            background: '#161616', border: '1px solid #2a2a2a',
            color: '#888', fontSize: 12, cursor: 'pointer',
            transition: 'all 0.15s', whiteSpace: 'nowrap',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = '#444'
            e.currentTarget.style.color = '#ccc'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = '#2a2a2a'
            e.currentTarget.style.color = '#888'
          }}
        >
          <span style={{ fontSize: 11 }}>{t.icon}</span>
          {t.label}
        </button>
      ))}
    </div>
  )
}