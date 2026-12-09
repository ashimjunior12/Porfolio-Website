import { useEffect, useMemo } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react"
import { InlineTitle } from "@/components/common/InlineTitle"
import { Markdown } from "@/components/common/Markdown"
import { NotFound } from "@/components/common/NotFound"
import { useAppStore } from "@/data/store"
import { formatDay } from "@/lib/dates"
import { plainFromMarkdown } from "@/lib/markdownText"
import { KIND_LABEL, type Entry } from "@/types"

const WORDS_PER_MINUTE = 220

function readingMinutes(markdown: string) {
  const words = plainFromMarkdown(markdown).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}

function NeighbourLink({ entry, direction }: { entry: Entry; direction: "newer" | "older" }) {
  const older = direction === "older"
  return (
    <Link
      to={`/read/${encodeURIComponent(entry.id)}`}
      className={`group flex flex-col gap-1 rounded-lg border p-4 transition-colors hover:border-foreground/25 hover:bg-subtle ${older ? "sm:items-end sm:text-right" : ""}`}
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        {!older && <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />}
        {older ? "Older" : "Newer"}
        {older && <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />}
      </span>
      <span className="text-[0.9375rem] leading-snug font-semibold text-foreground">
        <InlineTitle text={entry.title} />
      </span>
    </Link>
  )
}

/** Full blog post or note, laid out for comfortable long-form reading. */
export function ArticlePage() {
  const { id = "" } = useParams()
  const status = useAppStore((s) => s.status)
  const entries = useAppStore((s) => s.entries)
  const entry = entries.find((e) => e.id === id)

  // Entries are kept newest first, so neighbours within the same section are one step either way.
  const { newer, older } = useMemo(() => {
    if (!entry) return {}
    const sameKind = entries.filter((e) => e.kind === entry.kind)
    const i = sameKind.findIndex((e) => e.id === entry.id)
    return { newer: sameKind[i - 1], older: sameKind[i + 1] }
  }, [entries, entry])

  useEffect(() => {
    document.title = entry ? `${entry.title} - Aadarsha Bhattarai` : "Aadarsha Bhattarai"
    return () => {
      document.title = "Aadarsha Bhattarai"
    }
  }, [entry])

  if (status === "loading") return null
  if (!entry) {
    return (
      <div className="devprep">
        <NotFound what="post" backTo="/blog" />
      </div>
    )
  }

  const isNote = entry.kind === "note"
  const section = isNote ? { to: "/notes", label: "Notes" } : { to: "/blog", label: "Blog" }
  const body = entry.body.trim() ? entry.body : entry.summary
  // Show the summary under the title only when it adds something, not when it repeats the opening lines.
  const summary = entry.summary.trim().replace(/(\.\.\.|…)$/, "").trim()
  const repeatsBody = plainFromMarkdown(entry.body).startsWith(plainFromMarkdown(summary))
  const dek = entry.body.trim() && summary && !repeatsBody ? entry.summary.trim() : ""
  const minutes = readingMinutes(body)

  return (
    <article className="devprep view">
      <header className="mb-10">
        <Link
          to={section.to}
          className="mb-8 inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          {isNote ? "All notes" : "All posts"}
        </Link>

        <p className="mb-3 text-xs font-semibold tracking-[0.08em] text-brand uppercase">{KIND_LABEL[entry.kind]}</p>
        <h1 className="text-[1.5rem] leading-[1.25] font-bold tracking-[-0.02em] text-balance text-foreground sm:text-[1.75rem]">
          <InlineTitle text={entry.title} />
        </h1>
        {dek && (
          <p className="mt-3 text-base leading-relaxed text-pretty text-muted-foreground">{dek}</p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-y py-3 text-[0.8125rem] text-muted-foreground">
          <time dateTime={entry.date} className="tabular-nums">
            {formatDay(entry.date)}
          </time>
          <span aria-hidden className="size-1 rounded-full bg-muted-foreground/50" />
          <span>{minutes} min read</span>
          {entry.tags.length > 0 && (
            <ul className="flex flex-wrap gap-1.5 sm:ml-auto" aria-label="Tags">
              {entry.tags.map((t) => (
                <li key={t} className="rounded-full border bg-subtle px-2.5 py-0.5 text-xs font-medium text-foreground/80">
                  {t}
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      {body.trim() ? (
        <Markdown>{body}</Markdown>
      ) : (
        <div className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          Nothing written yet.
        </div>
      )}

      {/^https?:\/\//i.test(entry.link) && (
        <a
          href={entry.link}
          target="_blank"
          rel="noreferrer"
          className="group mt-12 flex items-center justify-between gap-4 rounded-lg border p-4 transition-colors hover:border-foreground/25 hover:bg-subtle"
        >
          <span className="min-w-0">
            <span className="block text-xs font-medium text-muted-foreground">Source</span>
            <span className="block truncate text-[0.9375rem] font-medium text-foreground">
              {entry.link.replace(/^https?:\/\//, "")}
            </span>
          </span>
          <ExternalLink className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
        </a>
      )}

      {(newer || older) && (
        <nav aria-label={`More ${section.label.toLowerCase()}`} className="mt-14 border-t pt-8">
          <div className="grid gap-3 sm:grid-cols-2">
            {newer ? <NeighbourLink entry={newer} direction="newer" /> : <span className="hidden sm:block" />}
            {older && <NeighbourLink entry={older} direction="older" />}
          </div>
        </nav>
      )}
    </article>
  )
}
