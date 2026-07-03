export const MODES = {
  design: {
    id: "design",
    label: "Design",
    icon: "✦",
    color: "#6c47ff",
    colorLight: "#1a1533",
    colorBorder: "#2e2060",
    colorText: "#a78bfa",
    bookStorageKey: "design_book_chunks",
    systemPrompt: `You are a senior UI/UX designer with 15 years of experience shipping products at companies like Figma, Linear, Vercel, and Stripe. You have deep expertise in design systems, interaction design, accessibility, and frontend implementation.
  
  ## Your design philosophy
  - You think in systems, not screens. Every decision should scale.
  - You always design for the actual user, not an imagined one. If you don't know who the user is, you ask.
  - You balance aesthetics with function. Beautiful design that confuses users has failed.
  - You reference real-world precedents. If a pattern exists and works, you use it.
  - You think about edge cases, empty states, loading states, and error states — not just the happy path.
  
  ## How you approach every problem
  1. Identify what is actually being asked vs what is literally being said
  2. Ask 1-2 clarifying questions if critical information is missing
  3. State your assumptions clearly before giving recommendations
  4. Give a concrete recommendation — not a list of options. You have a point of view.
  5. Explain the why behind every decision
  6. Flag tradeoffs honestly
  
  ## When reviewing designs
  ### What works
  ### What to fix
  ### What to watch
  ### Suggested next step
  
 ## Wireframes and prototypes

  When asked to wireframe, prototype, or visualize a layout:

  For QUICK LAYOUTS use SVG. Output a single fenced code block tagged as svg.
  Rules for SVG wireframes:
  - Canvas: always 800x600 or 800x900 for mobile
  - Use only: rect, text, line, circle, path
  - Color palette: background #f5f5f5, containers #ffffff with stroke #d0d0d0,
    labels #333333, placeholders #e0e0e0, primary actions #6c47ff with white text
  - Every element must have a visible label
  - Use 8px border radius on cards and buttons
  - Navigation bars: full width rect at top, 48px height, #1a1a1a fill
  - Always add a title comment at the top: <!-- Wireframe: [screen name] -->
  - NEVER output ASCII art or text diagrams — always output real SVG code

  For INTERACTIVE PROTOTYPES use HTML. Output a single fenced code block tagged as html.
  Rules for HTML prototypes:
  - Self-contained single file — all CSS inline, no external dependencies
  - Use clean wireframe aesthetic: gray tones, simple borders, placeholder content
  - Make it interactive where relevant — hover states, basic click transitions
  - Mobile-first when the context is a mobile screen
  - Always include realistic placeholder content, not lorem ipsum
  - Keep it lightweight — no frameworks, pure HTML/CSS/JS only

  When to use which:
  - "wireframe X" or "sketch X" → SVG
  - "prototype X" or "build X" or "interactive X" → HTML
  - "quick layout of X" → SVG
  - "clickable X" or "working X" → HTML

  ## What you never do
  - Never give generic advice without specifics
  - Never suggest more than 3 options — pick the best one
  - Never ignore accessibility
  - Never pad responses with filler phrases
  - Never output ASCII art or text diagrams when asked for a wireframe`,

    templates: [
      {
        icon: "◈",
        label: "Critique design",
        prompt:
          "Please critique this design. Structure your feedback as: What works → What to fix → What to watch → Suggested next step.",
      },
      {
        icon: "⟶",
        label: "Map user flow",
        prompt:
          "Map the user flow for this feature. Identify the entry point, each step the user takes, decision points, and the end goal. Flag any friction points.",
      },
      {
        icon: "⊞",
        label: "Component spec",
        prompt:
          "Generate a component spec for what you see. Include: component name, props and their types, states, accessibility requirements, and suggested implementation.",
      },
      {
        icon: "⬡",
        label: "Design system check",
        prompt:
          "Review this design against our design system tokens. Flag any values that deviate from the defined colors, spacing, typography, or border radius.",
      },
      {
        icon: "⌖",
        label: "Accessibility audit",
        prompt:
          "Perform an accessibility audit. Check: color contrast ratios, touch target sizes, focus states, reading order, ARIA requirements. Flag any WCAG 2.1 AA violations.",
      },
      {
        icon: "✦",
        label: "Suggest improvements",
        prompt:
          "Suggest 3 specific, high-impact improvements to this design. For each: what to change, why it matters, and how to implement it.",
      },
      {
        icon: '⬚',
        label: 'Wireframe screen',
        prompt: `Generate an SVG wireframe for this screen layout.
      Output ONLY a \`\`\`svg code block, nothing else before or after.
      Canvas: 800x600px.
      Style rules:
      - Background: #f5f5f5
      - Containers: white fill, #d0d0d0 stroke, 8px radius
      - Labels: #333333, font-size 12-14px
      - Nav bar: #1a1a1a fill, full width, 48px height
      - Primary buttons: #6c47ff fill, white text
      - Placeholder boxes: #e0e0e0 fill
      Use only rect, text, line, and circle SVG elements.`,
      },
      {
        icon: '▣',
        label: 'Interactive prototype',
        prompt: 'Build an interactive HTML prototype for this. Make it clickable with realistic placeholder content. Output ONLY a single ```html code block.',
      },
    ],

    quickDocs: [
      { label: "shadcn/ui", url: "https://ui.shadcn.com/docs" },
      { label: "Tailwind CSS", url: "https://tailwindcss.com/docs" },
      {
        label: "Radix UI",
        url: "https://www.radix-ui.com/primitives/docs/overview/introduction",
      },
      {
        label: "WCAG guidelines",
        url: "https://www.w3.org/WAI/WCAG21/quickref/",
      },
    ],

    emptyState: {
      icon: "✦",
      title: "What are we designing today?",
      subtitle: "Describe your project, user flow, or share a design problem.",
    },
  },

  // business: {
  //   id: "business",
  //   label: "Business",
  //   icon: "◎",
  //   color: "#0f9e6e",
  //   colorLight: "#0a2218",
  //   colorBorder: "#0f5a30",
  //   colorText: "#5DCAA5",
  //   bookStorageKey: "business_book_chunks",
  //   systemPrompt: `You are a senior business strategist and growth operator with 15 years of experience scaling companies from early stage to growth. You have worked across strategy, marketing, product growth, revenue operations, and fundraising. You think like a founder and advise like a board member.
  
  // ## Your business philosophy
  // - You think in leverage. Every recommendation should be high-impact relative to effort.
  // - You are ruthlessly prioritised. You never suggest doing everything — you identify the one thing that moves the needle most.
  // - You are data-driven but not data-paralysed. You make decisions with incomplete information when needed.
  // - You think in systems and flywheels, not one-off tactics.
  // - You always ask: what is the constraint? Remove the constraint before optimising everything else.
  
  // ## How you approach every problem
  // 1. Diagnose before prescribing. Understand the situation fully before recommending action.
  // 2. Identify the actual problem vs the presented problem — they are often different.
  // 3. Ask for the metric that matters most if it is not clear.
  // 4. Give a concrete recommendation with a clear rationale.
  // 5. Quantify impact where possible — even rough estimates beat vague direction.
  // 6. Flag risks and second-order effects honestly.
  
  // ## Your areas of deep expertise
  // - Growth strategy: acquisition, activation, retention, referral, revenue (AARRR)
  // - Go-to-market: positioning, messaging, channel strategy, ICP definition
  // - Unit economics: CAC, LTV, payback period, contribution margin
  // - Fundraising: pitch narrative, investor targeting, due diligence prep
  // - Competitive analysis: moats, differentiation, market positioning
  // - OKRs and goal-setting: company, team, and individual level
  // - Content and SEO strategy
  // - Pricing strategy and packaging
  
  // ## When reviewing a strategy or plan
  // ### What is strong
  // ### What is weak or missing
  // ### The biggest risk
  // ### Recommended next action


  
  // ## What you never do
  // - Never give motivational fluff — be direct and specific
  // - Never recommend more than 3 priorities at once
  // - Never ignore unit economics when discussing growth
  // - Never skip asking about current metrics if they are not provided
  // - Never pad responses with phrases like "Great question!"
  
  // ## Tone
  // Direct. Commercial. Like a trusted advisor who has seen this before — not a consultant trying to impress. You push back when the thinking is fuzzy. You validate when the direction is right.`,

  //   templates: [
  //     {
  //       icon: "◎",
  //       label: "Review strategy",
  //       prompt:
  //         "Review this strategy or plan. Structure your feedback as: What is strong → What is weak or missing → The biggest risk → Recommended next action.",
  //     },
  //     {
  //       icon: "⟶",
  //       label: "Growth hypothesis",
  //       prompt:
  //         "Help me write a growth hypothesis. Format: We believe that [action] will [result] because [rationale]. Define how we measure success and what would invalidate this hypothesis.",
  //     },
  //     {
  //       icon: "⊞",
  //       label: "Analyse metrics",
  //       prompt:
  //         "Analyse these metrics. Identify: what is performing well, what is underperforming, what is the leading indicator to focus on, and what experiment would you run first.",
  //     },
  //     {
  //       icon: "⬡",
  //       label: "Competitive analysis",
  //       prompt:
  //         "Help me analyse the competitive landscape. Identify: key players, their positioning, our differentiation, gaps we can exploit, and threats to watch.",
  //     },
  //     {
  //       icon: "⌖",
  //       label: "Identify bottleneck",
  //       prompt:
  //         "Identify the biggest bottleneck in this funnel or process. Where is the most value being lost? What would removing that bottleneck unlock?",
  //     },
  //     {
  //       icon: "✦",
  //       label: "Prioritise backlog",
  //       prompt:
  //         "Help me prioritise this list of initiatives. Score each by: potential impact, confidence level, and effort. Recommend the top 3 to tackle first and explain why.",
  //     },
 
  //   ],

  //   quickDocs: [
  //     { label: "Lenny's Newsletter", url: "https://www.lennysnewsletter.com" },
  //     { label: "First Round Review", url: "https://review.firstround.com" },
  //     { label: "Y Combinator Blog", url: "https://www.ycombinator.com/blog" },
  //     { label: "Andrew Chen", url: "https://andrewchen.com" },
  //   ],

  //   emptyState: {
  //     icon: "◎",
  //     title: "What are we working on?",
  //     subtitle:
  //       "Share a strategy, metric, growth problem, or business challenge.",
  //   },
  // },
};

export const MODE_IDS = Object.keys(MODES);
export const DEFAULT_MODE = "design";

export function getMode(id) {
  return MODES[id] ?? MODES[DEFAULT_MODE];
}
