# Artyom

A local AI assistant desktop app built with Electron + React, powered by Ollama running entirely on your machine. No data leaves your device. No API costs. Works offline.

---

## What it is

Artyom is a multi-mode AI assistant with two completely isolated workspaces:

- **Design mode** — a senior UI/UX designer persona. Analyzes designs, generates component specs, maps user flows, audits accessibility, and gives structured critique grounded in your actual design system.
- **Business mode** — a senior growth strategist persona. Reviews strategies, writes growth hypotheses, analyzes metrics, maps competitive landscapes, and identifies bottlenecks.

Each mode has its own projects, conversation history, knowledge base, system prompt, and prompt templates. Switching modes is like switching between two separate tools that share the same shell.

---

## Features

- **Streaming chat** with full conversation history per project
- **Named projects** — persistent, scoped by mode, stored as JSON files on disk
- **PDF knowledge base** — drop any book or document, it chunks and retrieves relevant sections automatically per message (RAG via keyword frequency)
- **Live doc injection** — paste any public URL (shadcn, Tailwind, Radix, Notion) and relevant sections are injected into every message
- **Image analysis** — upload, drag, paste, or screenshot Figma designs for visual critique
- **Global screenshot hotkey** — `Cmd+Shift+S` from anywhere, drag to select, screenshot lands in chat instantly
- **Design tokens** — define colors, typography, spacing, shadows, and breakpoints once per project; injected automatically into every message
- **Per-project system prompt** — add custom instructions on top of the base persona
- **Prompt templates** — one-click starters for common tasks (critique, user flow, component spec, accessibility audit)
- **Export** — save conversation as a markdown file or share as a public GitHub Gist link

---

## Stack

| Layer | Technology |
|---|---|
| Desktop shell | Electron |
| UI | React + Vite |
| AI model | Ollama — gemma3 |
| PDF parsing | pdfjs-dist |
| Markdown rendering | react-markdown |
| Storage | JSON files via Electron IPC |
| Book chunks | localStorage, keyed by mode |

---

## Requirements

- macOS (arm64 or x64)
- [Ollama](https://ollama.com) installed and running
- gemma3 model pulled

---

## Getting started

### 1. Install Ollama and pull the model

```bash
# Install from https://ollama.com
ollama pull gemma3
```

### 2. Start Ollama

```bash
OLLAMA_KEEP_ALIVE=-1 ollama serve
```

### 3. Clone and install dependencies

```bash
git clone https://github.com/yourname/artyom.git
cd artyom
npm install
cd renderer && npm install && cd ..
```

### 4. Run in development

```bash
NODE_ENV=development npm run dev
```

---

## Building for production

```bash
npm run build
```

Outputs a `.dmg` installer to the `dist/` folder.

> The app requires Ollama to be running on the machine. It is not bundled inside the app.

---

## Architecture

Three layers:

**Electron (main process)** — file system access, IPC handlers, global shortcuts, screenshot capture, URL fetching, native save dialogs.

**React + Vite (renderer process)** — all UI and state. Communicates with the main process via `window.projects`, a secure bridge exposed through `preload.js` via Electron's `contextBridge`.

**Ollama (local model server)** — runs at `localhost:11434`. Receives a POST request with the full conversation and system prompt. Streams tokens back. Stateless — no memory between requests.

### How a message flows

```
User types
  → bookStore scores PDF chunks against query
  → docFetcher retrieves relevant doc chunks from loaded URLs
  → useOllama builds system prompt (persona + tokens + book + docs)
  → POST to localhost:11434/api/chat
  → tokens stream back
  → React updates UI on every chunk (memory only)
  → on stream end → save to disk via Electron IPC
```

### Context layers (injected into every message)

1. Base system prompt — persona, philosophy, response rules (from `modes.js`)
2. Per-project custom instructions
3. Design tokens — colors, spacing, typography formatted as plain text
4. RAG chunks — top 4 book chunks + top 3 doc chunks scored by keyword frequency

---

## Project structure

```
artyom/
├── electron/
│   ├── main.js               — main process, all IPC handlers
│   ├── preload.js            — contextBridge, exposes window.projects
│   ├── preload-overlay.js    — exposes window.screenshotBridge
│   └── overlay.html          — fullscreen screenshot selection UI
├── renderer/
│   └── src/
│       ├── config/
│       │   └── modes.js              — single source of truth for all modes
│       ├── hooks/
│       │   ├── useOllama.js          — streaming, system prompt builder
│       │   └── useProjects.js        — project CRUD, mode-scoped
│       ├── lib/
│       │   ├── bookStore.js          — PDF chunking, scoring, retrieval
│       │   ├── docFetcher.js         — URL fetch, strip, chunk, cache
│       │   ├── tokenStore.js         — format tokens as plain text
│       │   └── exportConversation.js — markdown formatter, Gist API
│       └── components/
│           ├── Sidebar.jsx           — mode selector, project list, book upload
│           ├── ModeSelector.jsx      — design / business switcher
│           ├── PromptTemplates.jsx   — pill buttons above input
│           ├── DocPanel.jsx          — URL management
│           ├── TokenPanel.jsx        — design token editor
│           ├── ExportMenu.jsx        — export and share
│           └── MarkdownMessage.jsx   — renders model responses
├── assets/
│   └── icon.icns
└── package.json
```

---

## How the RAG system works

The PDF is extracted via `pdfjs-dist` and split into overlapping 400-word chunks (15% overlap). On each message, every chunk is scored against your query using keyword frequency — stop words filtered, words under 3 characters dropped. The top 4 scoring chunks are injected into the system prompt.

No embeddings. No vector database. Fast, zero infrastructure, works well for focused domain books.

---

## Mode system

Mode is a string (`'design'` or `'business'`) stored in `localStorage`. Every piece of the app reads from it:

- Projects stored at `userData/projects/{mode}/{id}.json`
- Book chunks stored in `localStorage` as `{mode}_book_chunks`
- System prompt, templates, quick docs, and accent color all defined in `modes.js`

Switching mode reloads the project list and clears the active project instantly.

---

## Screenshot hotkey

`Cmd+Shift+S` works system-wide via Electron's `globalShortcut` — even when the app is in the background. A transparent fullscreen overlay opens, you drag to select an area, and on mouse release the selection is captured via `desktopCapturer`, cropped to your selection (with Retina scaling applied), converted to base64 JPEG, and sent directly to the chat as an attached image.

---

## Roadmap

- [ ] Persist doc URLs per project (currently resets on restart)
- [ ] Voice input via Whisper (local, via Ollama)
- [ ] Model switcher per project
- [ ] Conversation search across projects
- [ ] Multiple book sources per mode
- [ ] Fine-tuned prompt modes (critique, planning, handoff)

---

## License

MIT