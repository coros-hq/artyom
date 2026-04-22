import { MODES } from '../config/modes'

export default function ModeSelector({ activeMode, onChange }) {
  return (
    <div style={{
      display: 'flex', gap: 6, padding: '16px 12px 8px',
      borderBottom: '1px solid #1e1e1e',
    }}>
      {Object.values(MODES).map(mode => {
        const isActive = activeMode === mode.id
        return (
          <button
            key={mode.id}
            onClick={() => onChange(mode.id)}
            style={{
              flex: 1, padding: '8px 6px', borderRadius: 8, cursor: 'pointer',
              background: isActive ? mode.colorLight : 'transparent',
              border: `1px solid ${isActive ? mode.colorBorder : '#2a2a2a'}`,
              color: isActive ? mode.colorText : '#666',
              fontSize: 12, fontWeight: isActive ? 500 : 400,
              transition: 'all 0.15s', display: 'flex',
              alignItems: 'center', justifyContent: 'center', gap: 6,
            }}
          >
            <span style={{ fontSize: 14 }}>{mode.icon}</span>
            {mode.label}
          </button>
        )
      })}
    </div>
  )
}