import { useState } from "react"
import { Highlight, themes } from "prism-react-renderer"
import { Check, Copy } from "lucide-react"
import { cn } from "@/lib/utils"
import type { CodeLanguage } from "@/lib/codeLanguage"
import { useResolvedTheme } from "@/lib/theme"

interface CodeBlockProps {
  code: string
  language?: CodeLanguage
  label?: string
  showLineNumbers?: boolean
  className?: string
}

export function CodeBlock({ code, language = "tsx", label, showLineNumbers = true, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const theme = useResolvedTheme()
  const trimmed = code.replace(/\n+$/, "")

  const copy = async () => {
    await navigator.clipboard.writeText(trimmed)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className={cn("code-block overflow-hidden rounded-lg border bg-code", className)}>
      <div className="flex h-8 items-center justify-between border-b bg-subtle pr-1.5 pl-3">
        <span className="font-mono text-[0.6875rem] text-muted-foreground">{label ?? language}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[0.6875rem] text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <Highlight theme={theme === "dark" ? themes.vsDark : themes.github} code={trimmed} language={language}>
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre className="max-h-[min(36rem,70vh)] overflow-auto py-3 font-mono text-[0.8125rem] leading-[1.6rem]">
            <code>
              {tokens.map((line, i) => {
                const lineProps = getLineProps({ line })
                return (
                  <div key={i} {...lineProps} className="table-row">
                    {showLineNumbers && (
                      <span className="table-cell w-10 pr-4 text-right text-muted-foreground/50 select-none">
                        {i + 1}
                      </span>
                    )}
                    <span className={cn("table-cell pr-4", !showLineNumbers && "pl-4")}>
                      {line.map((token, j) => {
                        // Drop the theme's background so blocks sit on our own `bg-code`.
                        const { style, ...rest } = getTokenProps({ token })
                        return <span key={j} {...rest} style={{ ...style, background: "none" }} />
                      })}
                    </span>
                  </div>
                )
              })}
            </code>
          </pre>
        )}
      </Highlight>
    </div>
  )
}
