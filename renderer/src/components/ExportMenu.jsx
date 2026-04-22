import { useState } from "react";
import { conversationToMarkdown, shareToGist } from "../lib/exportConversation";

export default function ExportMenu({ project, onClose }) {
  const [state, setState] = useState("idle"); // idle | exporting | sharing | shared | error
  const [shareUrl, setShareUrl] = useState(null);
  const [error, setError] = useState(null);

  async function handleExport() {
    setState('exporting')
    try {
      const markdown = conversationToMarkdown(project)
      const filename = `${project.name.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-design-session.md`
      console.log('markdown length:', markdown.length)
      console.log('calling exportMarkdown...')
      const result = await window.projects.exportMarkdown({
        filename,
        content: markdown
      })
      console.log('exportMarkdown result:', result)
      if (result?.success) {
        setState('idle')
        onClose()
      } else {
        console.error('export failed:', result)
        setError(result?.error ?? 'Export failed — unknown reason')
        setState('error')
      }
    } catch (err) {
      console.error('handleExport threw:', err)
      setError(err.message)
      setState('error')
    }
  }

  async function handleShare() {
    setState("sharing");
    setError(null);
    try {
      const markdown = conversationToMarkdown(project);
      const url = await shareToGist(markdown, project.name);
      setShareUrl(url);
      await navigator.clipboard.writeText(url);
      setState("shared");
    } catch (err) {
      setError("Sharing failed — check your internet connection");
      setState("error");
    }
  }

  const messageCount =
    project?.messages?.filter((m) => m.content?.trim()).length ?? 0;

  return (
    <div
      style={{
        position: "absolute",
        top: 52,
        right: 24,
        zIndex: 100,
        background: "#1a1a1a",
        border: "1px solid #2e2e2e",
        borderRadius: 12,
        padding: 16,
        width: 280,
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 500, color: "#e0e0e0" }}>
          Export conversation
        </span>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            color: "#555",
            cursor: "pointer",
            fontSize: 14,
          }}
        >
          ✕
        </button>
      </div>

      <p style={{ fontSize: 12, color: "#555", marginBottom: 16 }}>
        {messageCount} messages · {project?.name}
      </p>

      {/* Export to file */}
      <button
        onClick={handleExport}
        disabled={state === "exporting" || state === "sharing"}
        style={{
          width: "100%",
          padding: "10px 14px",
          marginBottom: 8,
          background: "#161616",
          border: "1px solid #2e2e2e",
          borderRadius: 8,
          color: "#e0e0e0",
          fontSize: 13,
          cursor: "pointer",
          textAlign: "left",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span style={{ fontSize: 16 }}>↓</span>
        <div>
          <div style={{ fontWeight: 500 }}>
            {state === "exporting" ? "Saving…" : "Save as markdown"}
          </div>
          <div style={{ fontSize: 11, color: "#555", marginTop: 2 }}>
            Download a .md file to your computer
          </div>
        </div>
      </button>

      {/* Share via gist */}
      <button
        onClick={handleShare}
        disabled={state === "exporting" || state === "sharing"}
        style={{
          width: "100%",
          padding: "10px 14px",
          background: state === "shared" ? "#0a2218" : "#161616",
          border: `1px solid ${state === "shared" ? "#0f5a30" : "#2e2e2e"}`,
          borderRadius: 8,
          color: state === "shared" ? "#5DCAA5" : "#e0e0e0",
          fontSize: 13,
          cursor: "pointer",
          textAlign: "left",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span style={{ fontSize: 16 }}>
          {state === "sharing" ? "⏳" : state === "shared" ? "✓" : "⇧"}
        </span>
        <div>
          <div style={{ fontWeight: 500 }}>
            {state === "sharing"
              ? "Creating link…"
              : state === "shared"
              ? "Link copied!"
              : "Share as public link"}
          </div>
          <div
            style={{
              fontSize: 11,
              color: state === "shared" ? "#5DCAA5" : "#555",
              marginTop: 2,
            }}
          >
            {state === "shared"
              ? "Shared via GitHub Gist"
              : "Creates a GitHub Gist — link copied to clipboard"}
          </div>
        </div>
      </button>

      {/* Share URL */}
      {shareUrl && (
        <div
          style={{
            marginTop: 10,
            padding: "8px 12px",
            background: "#111",
            border: "1px solid #2a2a2a",
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <a
            href={shareUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              flex: 1,
              fontSize: 11,
              color: "#6c47ff",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              textDecoration: "none",
            }}
          >
            {shareUrl}
          </a>
          <button
            onClick={() => navigator.clipboard.writeText(shareUrl)}
            style={{
              background: "none",
              border: "none",
              color: "#666",
              cursor: "pointer",
              fontSize: 11,
              flexShrink: 0,
            }}
          >
            copy
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <p style={{ fontSize: 12, color: "#f09595", marginTop: 10 }}>{error}</p>
      )}

      {/* Note */}
      <p
        style={{ fontSize: 11, color: "#444", marginTop: 12, lineHeight: 1.5 }}
      >
        Shared links are public GitHub Gists. Anyone with the link can read the
        conversation.
      </p>
    </div>
  );
}
