/** Prism grammar name used for highlighting; unknown languages render as plain text. */
export type CodeLanguage = string

const LANGUAGE_ALIASES: Record<string, CodeLanguage> = {
  js: "tsx", jsx: "tsx", javascript: "tsx", ts: "tsx", typescript: "tsx", tsx: "tsx",
  css: "css", html: "markup", xml: "markup", markup: "markup", json: "json",
  py: "python", python: "python", go: "go", sql: "sql", yaml: "yaml", yml: "yaml",
  rust: "rust", rs: "rust", cpp: "cpp", c: "c", graphql: "graphql",
}

const LABELS: Record<string, string> = {
  tsx: "js / ts", markup: "html", yml: "yaml", sh: "bash", shell: "bash", plaintext: "text", txt: "text",
}

export interface ResolvedLanguage {
  language: CodeLanguage
  label: string
}

/** Map a fence tag (```ts) to a Prism grammar plus the short label shown on the block. */
export function resolveLanguage(lang?: string): ResolvedLanguage {
  const key = (lang ?? "").toLowerCase()
  if (!key) return { language: "text", label: "text" }
  const language = LANGUAGE_ALIASES[key] ?? key
  return { language, label: LABELS[language] ?? LABELS[key] ?? key }
}
