const CHUNK_SIZE = 400;
const CHUNK_STEP = 340;

function stripHtml(html) {
  // Remove script, style, nav, footer, header blocks entirely
  let text = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<nav[\s\S]*?<\/nav>/gi, "")
    .replace(/<footer[\s\S]*?<\/footer>/gi, "")
    .replace(/<header[\s\S]*?<\/header>/gi, "")
    // Replace block elements with newlines
    .replace(/<\/(p|div|li|h[1-6]|section|article|tr)>/gi, "\n")
    // Replace all remaining tags
    .replace(/<[^>]+>/g, "")
    // Decode common HTML entities
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    // Collapse whitespace
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  return text;
}

function chunkText(text) {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks = [];

  for (let i = 0; i < words.length; i += CHUNK_STEP) {
    const chunk = words.slice(i, i + CHUNK_SIZE).join(" ");
    if (chunk.length > 80) chunks.push(chunk);
  }

  return chunks;
}

export function scoreChunk(chunk, query) {
  const stopWords = new Set([
    "the",
    "a",
    "an",
    "is",
    "are",
    "was",
    "were",
    "be",
    "been",
    "have",
    "has",
    "had",
    "do",
    "does",
    "did",
    "will",
    "would",
    "could",
    "should",
    "may",
    "might",
    "to",
    "of",
    "in",
    "for",
    "on",
    "with",
    "at",
    "by",
    "from",
    "into",
    "and",
    "or",
    "but",
    "if",
    "as",
    "it",
    "its",
    "this",
    "that",
    "i",
    "we",
    "you",
    "they",
  ]);

  const queryWords = query
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));

  const chunkLower = chunk.toLowerCase();
  let score = 0;
  for (const word of queryWords) {
    const matches = chunkLower.match(new RegExp(`\\b${word}\\b`, "g"));
    if (matches) score += matches.length;
  }

  return score;
}

const docCache = new Map();

export async function fetchAndChunkUrl(url) {
  if (docCache.has(url)) return docCache.get(url);

  try {
    const html = await window.projects.fetchUrl(url);
    const text = stripHtml(html);
    const chunks = chunkText(text);
    docCache.set(url, chunks);
    return chunks;
  } catch (err) {
    console.error("Error fetching or processing URL:", err);
    return [];
  }
}

export function getRelevantDocChunks(allChunks, query, topK = 3) {
  return allChunks
    .map((chunk) => ({ chunk, score: scoreChunk(chunk, query) }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((c) => c.chunk);
}

// Saved URLs persist per session in memory
const savedUrls = [];

export function addDocUrl(url) {
  if (!savedUrls.includes(url)) savedUrls.push(url);
}

export function removeDocUrl(url) {
  const i = savedUrls.indexOf(url);
  if (i !== -1) savedUrls.splice(i, 1);
  docCache.delete(url);
}

export function getDocUrls() {
  return [...savedUrls];
}
