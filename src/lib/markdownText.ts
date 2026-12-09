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

const DASH_RULE = /^\s*-{3,}(\s+-{3,})+\s*$/

/** Column start positions taken from a dash rule such as "-----  ------  ----". */
function columnStarts(rule: string): number[] {
  return [...rule.matchAll(/-{3,}/g)].map((m) => m.index ?? 0)
}

function sliceColumns(line: string, starts: number[]): string[] {
  return starts.map((start, i) => line.slice(start, starts[i + 1]).trim().replace(/\|/g, "\\|"))
}

/**
 * Converts Pandoc-style "simple tables" (a header row, a row of dashes per column, then rows aligned
 * under them) into GitHub tables, which the renderer understands. Code blocks are left alone.
 */
export function convertSimpleTables(src: string): string {
  const lines = src.split("\n")
  const out: string[] = []
  let inFence = false
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence
    const rule = lines[i + 1]
    const isTableStart = !inFence && line.trim() !== "" && rule !== undefined && DASH_RULE.test(rule)
    if (!isTableStart) {
      out.push(line)
      continue
    }
    const starts = columnStarts(rule)
    const rows: string[][] = []
    let j = i + 2
    for (; j < lines.length && lines[j].trim() !== ""; j++) {
      if (DASH_RULE.test(lines[j])) continue // optional closing rule
      rows.push(sliceColumns(lines[j], starts))
    }
    const toRow = (cells: string[]) => `| ${cells.join(" | ")} |`
    out.push(toRow(sliceColumns(line, starts)), toRow(starts.map(() => "---")), ...rows.map(toRow))
    i = j - 1
  }
  return out.join("\n")
}

/** Everything applied to stored markdown before it is rendered. */
export function prepareMarkdown(src: string): string {
  return unwrapHardWrappedLines(convertSimpleTables(src))
}
