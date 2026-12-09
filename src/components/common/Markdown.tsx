import { Children, isValidElement, memo } from "react"
import ReactMarkdown, { defaultUrlTransform, type Components, type UrlTransform } from "react-markdown"
import remarkBreaks from "remark-breaks"
import remarkGfm from "remark-gfm"
import { cn } from "@/lib/utils"
import { resolveLanguage } from "@/lib/codeLanguage"
import { unwrapHardWrappedLines } from "@/lib/markdownText"
import { CodeBlock } from "./CodeBlock"

// remark-breaks keeps single line breaks, so plain pasted text reads as written.
const PLUGINS = [remarkGfm, remarkBreaks]

// Screenshots pasted in the editor are stored inline as data:image URIs; allow those for <img> only.
const urlTransform: UrlTransform = (url, key, node) =>
  key === "src" && node.tagName === "img" && /^data:image\/(png|jpe?g|gif|webp|avif);/i.test(url)
    ? url
    : defaultUrlTransform(url)

const components: Components = {
  // A paragraph that is nothing but bold text (e.g. "**Example:**") is styled as a small subheading.
  p: ({ children }) => {
    const only = Children.toArray(children).filter((c) => !(typeof c === "string" && !c.trim()))
    const isLeadIn = only.length === 1 && isValidElement(only[0]) && only[0].type === "strong"
    return <p className={isLeadIn ? "lead-in" : undefined}>{children}</p>
  },
  // Fenced code blocks get syntax highlighting; inline code is styled via CSS.
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const match = /language-([\w+#-]+)/.exec(className ?? "")
    const text = String(children)
    if (!match && !text.includes("\n")) return <code>{children}</code>
    const { language, label } = resolveLanguage(match?.[1])
    return <CodeBlock code={text} language={language} label={label} showLineNumbers={false} />
  },
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  ),
  img: ({ src, alt }) => <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" />,
}

export const Markdown = memo(function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("prose-devprep", className)}>
      <ReactMarkdown remarkPlugins={PLUGINS} components={components} urlTransform={urlTransform}>
        {unwrapHardWrappedLines(children)}
      </ReactMarkdown>
    </div>
  )
})
