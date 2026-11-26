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
