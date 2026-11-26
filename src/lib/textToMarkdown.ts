/**
 * Turns plain text copied from a chat, doc or PDF into Markdown:
 * - unfenced code becomes ```fenced``` blocks (JS/TS/JSX or Python)
 * - tab / wide-space separated rows become a Markdown table
 * - short section labels ("Implementation:", "How does this work?") become bold lines
 *
 * Heuristic by nature: it errs on the side of leaving prose alone.
 */

export type CodeLang = "tsx" | "python"

export type Segment =
  | { kind: "code"; lang: CodeLang; lines: string[] }
  | { kind: "text"; lines: string[] }

/** Lines that are code on their own, even without a neighbour. */
const STRONG = new RegExp(
  [
    String.raw`^\s*import\s+[\w{*"']`,
    String.raw`^\s*export\s+(?:default\s+)?(?:async\s+)?(?:function|const|class|let|interface|type)\b`,
    String.raw`^\s*(?:const|let)\s+[\w$\{[]`,
    String.raw`^\s*var\s+\w`,
    String.raw`^\s*(?:async\s+)?function\s*[\w*(]`,
    String.raw`^\s*class\s+\w+\s*[{(:]`,
    String.raw`^\s*interface\s+\w+`,
    String.raw`^\s*type\s+\w+\s*=`,
    String.raw`^\s*(?:async\s+)?def\s+\w+\s*\(`,
    String.raw`^\s*from\s+[\w.]+\s+import\s`,
    String.raw`^\s*console\.\w+\(`,
    String.raw`^\s*print\(`,
    String.raw`^\s*@\w+`,
    String.raw`^\s*</?[A-Za-z][\w.]*[\s>/]`,
    String.raw`^\s*//\s`,
    String.raw`^\s*/\*`,
  ].join("|"),
)

/** Lines that look like code, but only count when they sit next to other code. */
const WEAK: RegExp[] = [
  /[;{}[(,]\s*$/,
  /=>/,
  /^\s*[}\])]+[;,)\]]*\s*$/,
  /^\s*[\w$.[\]'"]+\s*(?:=|\+=|-=|\*=|\|\|=|\?\?=)\s*[^=\s]/,
  /^\s*(?:await\s+)?[\w$.]+\(.*\)\s*;?\s*$/,
  /^\s*(?:return|throw|break|continue|yield|raise|pass)\b/,
  /^\s*(?:if|elif|else|for|while|try|except|finally|with|switch|case|catch|do)\b.*[:{(]\s*$/,
  /^\s*(?:if|for|while|switch|catch)\s*\(/,
  /^\s*\.\w+\(/,
  /^\s*(?:def|class|import|from)\s/,
]

const LIST_ITEM = /^\s*(?:\d+[.)]|[-*•])\s+/
const isBlank = (l: string) => l.trim() === ""
const isIndented = (l: string) => /^\s+\S/.test(l)
const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

/** Sentences ending in punctuation with no code symbols are prose. */
function isProse(line: string): boolean {
  return /[.?!]["')]?\s*$/.test(line) && wordCount(line) > 3 && !/[;{}=<>]|\w\(/.test(line)
}

export function isCodeLine(line: string): boolean {
  if (isBlank(line) || LIST_ITEM.test(line) || isProse(line)) return false
  return STRONG.test(line) || WEAK.some((re) => re.test(line))
}

function nextNonBlank(lines: string[], from: number): number {
  for (let j = from + 1; j < lines.length; j++) if (!isBlank(lines[j])) return j
  return -1
}

function detectLang(block: string[]): CodeLang {
  const src = block.join("\n")
  if (/^\s*(?:def |elif |except\b|print\(|from [\w.]+ import |import [\w.]+(?:\s+as\s+\w+)?\s*$)/m.test(src)) return "python"
  if (/:\s*$/m.test(src) && !/[;{}]|=>|\bconst\b|\blet\b/.test(src)) return "python"
  return "tsx"
}

function dedent(block: string[]): string[] {
  const indents = block.filter((l) => !isBlank(l)).map((l) => l.match(/^\s*/)![0].length)
  const min = indents.length ? Math.min(...indents) : 0
  return block.map((l) => l.slice(min))
}

/** Split lines into alternating prose and code segments. */
export function segment(lines: string[]): Segment[] {
  const out: Segment[] = []
  let text: string[] = []
  const flushText = () => {
    if (text.length) out.push({ kind: "text", lines: text })
    text = []
  }

  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    const next = nextNonBlank(lines, i)
    const starts = isCodeLine(line) && (STRONG.test(line) || (next !== -1 && isCodeLine(lines[next])))
    if (!starts) {
      text.push(line)
      i++
      continue
    }

    const block: string[] = []
    while (i < lines.length) {
      const l = lines[i]
      if (isBlank(l)) {
        const j = nextNonBlank(lines, i)
        if (j !== -1 && (isCodeLine(lines[j]) || (isIndented(lines[j]) && !LIST_ITEM.test(lines[j])))) {
          block.push(l)
          i++
          continue
        }
        break
      }
      if (isCodeLine(l) || (isIndented(l) && !LIST_ITEM.test(l) && block.length > 0)) {
        block.push(l)
        i++
        continue
      }
      break
    }
    flushText()
    out.push({ kind: "code", lang: detectLang(block), lines: dedent(block) })
  }
  flushText()
  return out
}

/* ---------------------------------- Prose ---------------------------------- */

const splitCells = (line: string) =>
  line
    .trim()
    .split(/\t+|\s{3,}/)
    .map((c) => c.trim())
    .filter(Boolean)

const isTableRow = (line: string) =>
  !LIST_ITEM.test(line) && /\S(?:\t|\s{3,})\S/.test(line.trim()) && splitCells(line).length >= 2

function toTable(rows: string[]): string[] {
  const cells = rows.map((r) => splitCells(r).map((c) => c.replace(/\|/g, "\\|")))
  const width = Math.max(...cells.map((c) => c.length))
  const fmt = (c: string[]) => `| ${[...c, ...Array(width - c.length).fill("")].join(" | ")} |`
  return [fmt(cells[0]), `| ${Array(width).fill("---").join(" | ")} |`, ...cells.slice(1).map(fmt)]
}

const numberOf = (line: string) => Number(line.match(/^\s*(\d+)[.)]\s/)?.[1] ?? NaN)

/** A short line like "Implementation:" or "5. AbortController vs Boolean Flag" that introduces a block. */
function headingText(lines: string[], i: number): string | null {
  const line = lines[i].trim()
  const words = wordCount(line)
  if (words === 0 || words > 7 || line.length > 70) return null

  const n = numberOf(line)
  if (!Number.isNaN(n)) {
    const rest = line.replace(/^\d+[.)]\s+/, "")
    if (/[.,;!]$/.test(rest) || rest.endsWith("?")) return null
    // Part of a running list (1., 2., 3.) — keep it as a list item.
    const prev = i > 0 ? numberOf(lines[i - 1]) : NaN
    const j = nextNonBlank(lines, i)
    const next = j !== -1 ? numberOf(lines[j]) : NaN
    if (prev === n - 1 || next === n + 1) return null
    return rest.replace(/:$/, "")
  }

  if (LIST_ITEM.test(line) || !/^[A-Z]/.test(line) || /[.,;!]$/.test(line)) return null
  const j = nextNonBlank(lines, i)
  if (j === -1) return null
  const introducesBlock = LIST_ITEM.test(lines[j]) || isTableRow(lines[j]) || isCodeLine(lines[j])
  const followsBreak = i === 0 || isBlank(lines[i - 1])
  return introducesBlock || (followsBreak && line.endsWith(":")) ? line : null
}

function proseToMarkdown(lines: string[]): string[] {
  const out: string[] = []
  const block = (content: string[]) => {
    if (out.length && out[out.length - 1] !== "") out.push("")
    out.push(...content, "")
  }

  let i = 0
  while (i < lines.length) {
    const line = lines[i]

    if (isTableRow(line)) {
      let j = i
      while (j < lines.length && isTableRow(lines[j])) j++
      if (j - i >= 2) {
        block(toTable(lines.slice(i, j)))
        i = j
        continue
      }
    }

    const heading = headingText(lines, i)
    if (heading) {
      block([`**${heading}**`])
      i++
      continue
    }

    // A list needs a blank line before it to not merge into the paragraph above.
    if (LIST_ITEM.test(line) && out.length && out[out.length - 1] !== "" && !LIST_ITEM.test(out[out.length - 1])) {
      out.push("")
    }
    out.push(line.replace(/^\s*•\s+/, "- ").trimEnd())
    i++
  }
  return out
}

export function renderSegments(segments: Segment[]): string {
  const parts = segments.map((s) =>
    s.kind === "code"
      ? ["```" + s.lang, ...s.lines.map((l) => l.trimEnd()), "```"].join("\n")
      : proseToMarkdown(s.lines).join("\n"),
  )
  return parts
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

export function textToMarkdown(text: string): string {
  const normalized = text.replace(/\r\n?/g, "\n").replace(/ /g, " ")
  if (normalized.includes("```")) return normalized.trim() // already Markdown
  return renderSegments(segment(normalized.split("\n")))
}
