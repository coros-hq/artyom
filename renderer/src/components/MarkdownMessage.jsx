import ReactMarkdown from 'react-markdown'
import { SvgWireframe, HtmlWireframe } from './WireframeRenderer'

export default function MarkdownMessage({ content }) {
  return (
    <ReactMarkdown
      components={{
        h1: ({ children }) => <h1 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8, color: '#fff' }}>{children}</h1>,
        h2: ({ children }) => <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6, color: '#fff' }}>{children}</h2>,
        h3: ({ children }) => <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 6, color: '#ddd' }}>{children}</h3>,
        p:  ({ children }) => <p style={{ marginBottom: 10, lineHeight: 1.65, color: '#d0d0d0' }}>{children}</p>,
        ul: ({ children }) => <ul style={{ paddingLeft: 20, marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>{children}</ul>,
        ol: ({ children }) => <ol style={{ paddingLeft: 20, marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>{children}</ol>,
        li: ({ children }) => <li style={{ lineHeight: 1.6, color: '#d0d0d0' }}>{children}</li>,
        strong: ({ children }) => <strong style={{ color: '#fff', fontWeight: 600 }}>{children}</strong>,
        em: ({ children }) => <em style={{ color: '#bbb' }}>{children}</em>,
        blockquote: ({ children }) => (
          <blockquote style={{ borderLeft: '3px solid #6c47ff', paddingLeft: 12, margin: '8px 0', color: '#999' }}>{children}</blockquote>
        ),
        hr: () => <hr style={{ border: 'none', borderTop: '1px solid #2a2a2a', margin: '12px 0' }} />,
        a: ({ href, children }) => <a href={href} style={{ color: '#a78bfa', textDecoration: 'underline' }}>{children}</a>,

        // Code blocks — detect svg and html for wireframe rendering
        code({ node, inline, className, children, ...props }) {
          const code = String(children).replace(/\n$/, '')
          const language = className?.replace('language-', '') ?? ''

          // SVG wireframe
          if (language === 'svg' || (!inline && code.trimStart().startsWith('<svg'))) {
            return <SvgWireframe code={code} />
          }

          // HTML prototype
          if (language === 'html' && !inline && code.includes('<')) {
            return <HtmlWireframe code={code} />
          }

          // Inline code
          if (inline) {
            return (
              <code style={{
                background: '#2a2a2a', padding: '2px 6px',
                borderRadius: 4, fontSize: 12, color: '#a78bfa', fontFamily: 'monospace',
              }} {...props}>
                {children}
              </code>
            )
          }

          // Regular code block
          return (
            <pre style={{
              background: '#1a1a1a', border: '1px solid #2e2e2e',
              borderRadius: 8, padding: '12px 16px',
              overflowX: 'auto', marginBottom: 10,
            }}>
              <code style={{
                fontSize: 12, color: '#a78bfa',
                fontFamily: 'monospace', lineHeight: 1.6,
              }} {...props}>
                {children}
              </code>
            </pre>
          )
        },
      }}
    >
      {content}
    </ReactMarkdown>
  )
}