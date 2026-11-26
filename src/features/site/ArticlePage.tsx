import { useEffect, type ReactNode } from "react"
import { useParams } from "react-router-dom"
import { ExternalLink } from "lucide-react"
import { InlineTitle } from "@/components/common/InlineTitle"
import { Markdown } from "@/components/common/Markdown"
import { NotFound } from "@/components/common/NotFound"
import { PageHeader } from "@/components/common/PageHeader"
import { useAppStore } from "@/data/store"
import { formatDay } from "@/lib/dates"
import { KIND_LABEL } from "@/types"

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="py-6 first:pt-0">
      <h2 className="mb-3 flex items-center gap-3 text-sm font-semibold">
        {title}
        <span className="h-px flex-1 bg-border" aria-hidden />
      </h2>
      {children}
    </section>
  )
}

/** Full blog post or note, laid out like a DevPrep question page (read-only). */
export function ArticlePage() {
  const { id = "" } = useParams()
  const status = useAppStore((s) => s.status)
  const entry = useAppStore((s) => s.entries.find((e) => e.id === id))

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
  const meta = [KIND_LABEL[entry.kind], ...entry.tags, formatDay(entry.date)]
  const body = entry.body.trim() ? entry.body : entry.summary

  return (
    <article className="devprep view">
      <PageHeader
        back={isNote ? { to: "/notes", label: "Notes" } : { to: "/blog", label: "Blog" }}
        title={<InlineTitle text={entry.title} />}
        description={
          <span className="flex flex-wrap gap-x-2 gap-y-1">
            {meta.map((m, i) => (
              <span key={i} className="whitespace-nowrap">
                {i > 0 && <span className="mr-2 text-border">/</span>}
                {m}
              </span>
            ))}
          </span>
        }
      />

      <div className="max-w-3xl">
        {body.trim() ? (
          <Section title={isNote ? "Note" : "Article"}>
            <Markdown>{body}</Markdown>
          </Section>
        ) : (
          <div className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
            Nothing written yet.
          </div>
        )}
        {/^https?:\/\//i.test(entry.link) && (
          <Section title="Source">
            <a
              href={entry.link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[0.9375rem] text-brand underline underline-offset-2"
            >
              {entry.link.replace(/^https?:\/\//, "")}
              <ExternalLink className="size-3.5" />
            </a>
          </Section>
        )}
      </div>
    </article>
  )
}
