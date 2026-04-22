export function formatTokensForPrompt(tokens) {
    if (!tokens) return ''
    const sections = []
  
    if (tokens.colors?.length) {
      sections.push(`Colors:\n${tokens.colors.map(c => `  ${c.name}: ${c.value}${c.description ? ` — ${c.description}` : ''}`).join('\n')}`)
    }
  
    if (tokens.typography?.length) {
      sections.push(`Typography:\n${tokens.typography.map(t => `  ${t.name}: ${t.value}${t.description ? ` — ${t.description}` : ''}`).join('\n')}`)
    }
  
    if (tokens.spacing?.length) {
      sections.push(`Spacing scale:\n${tokens.spacing.map(s => `  ${s.name}: ${s.value}`).join('\n')}`)
    }
  
    if (tokens.radii?.length) {
      sections.push(`Border radius:\n${tokens.radii.map(r => `  ${r.name}: ${r.value}`).join('\n')}`)
    }
  
    if (tokens.shadows?.length) {
      sections.push(`Shadows:\n${tokens.shadows.map(s => `  ${s.name}: ${s.value}`).join('\n')}`)
    }
  
    if (tokens.breakpoints?.length) {
      sections.push(`Breakpoints:\n${tokens.breakpoints.map(b => `  ${b.name}: ${b.value}`).join('\n')}`)
    }
  
    if (tokens.components?.trim()) {
      sections.push(`Component notes:\n${tokens.components}`)
    }
  
    if (!sections.length) return ''
  
    return `--- Design system tokens ---
  The following tokens define this project's design system.
  Always use these values when making recommendations. Never suggest values outside this system.
  
  ${sections.join('\n\n')}`
  }
  
  export function emptyTokens() {
    return {
      colors: [],
      typography: [],
      spacing: [],
      radii: [],
      shadows: [],
      breakpoints: [],
      components: '',
    }
  }