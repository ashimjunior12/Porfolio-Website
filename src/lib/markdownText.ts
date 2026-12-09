/** Markdown reduced to plain text, for excerpts and search. */
export function plainFromMarkdown(src: string): string {
  return String(src || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function excerptOf(entry: { summary: string; body: string }, length = 160): string {
  return entry.summary.trim() || plainFromMarkdown(entry.body).slice(0, length)
}

// A line this long that runs straight into the next one was wrapped by a tool, not by the author.
const WRAPPED_LINE_MIN = 60
const BLOCK_START = /^\s*([-*+]\s|\d+[.)]\s|#{1,6}\s|>|\||```|~~~|<)/

/**
 * Joins hard-wrapped lines (text exported or pasted at ~72 columns) back into paragraphs, so they flow
 * to the page width. Short lines keep their break, as do code blocks, lists, tables and explicit breaks.
 */
export function unwrapHardWrappedLines(src: string): string {
  const lines = src.split("\n")
  const out: string[] = []
  let inFence = false
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence
    const next = lines[i + 1]
    const joinable =
      !inFence &&
      next !== undefined &&
      next.trim() !== "" &&
      line.trim().length >= WRAPPED_LINE_MIN &&
      !/(\s{2}|\\)$/.test(line) &&
      !/^\s*(#{1,6}\s|\||```|~~~)/.test(line) &&
      !BLOCK_START.test(next)
    if (joinable) {
      lines[i + 1] = line.replace(/\s+$/, "") + " " + next.trimStart()
    } else {
      out.push(line)
    }
  }
  return out.join("\n")
}
