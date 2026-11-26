import { useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import { EntryList } from "@/components/site/EntryList"
import { useAppStore } from "@/data/store"
import { plainFromMarkdown } from "@/lib/markdownText"

export function SearchPage() {
  const [params] = useSearchParams()
  const raw = (params.get("q") ?? "").trim()
  const term = raw.toLowerCase()
  const entries = useAppStore((s) => s.entries)

  // Blog posts first, then notes, as before.
  const results = useMemo(() => {
    if (!term) return []
    const hits = entries.filter((e) =>
      `${e.title} ${e.summary} ${plainFromMarkdown(e.body)} ${e.tags.join(" ")}`.toLowerCase().includes(term),
    )
    return [...hits.filter((e) => e.kind === "blog"), ...hits.filter((e) => e.kind === "note")]
  }, [entries, term])

  return (
    <section className="view">
      <p className="eyebrow">Search</p>
      <div className="search-top">
        <h2 className="head">{term ? `Results for "${raw}"` : "Search"}</h2>
        {term && (
          <span className="result-count">
            {results.length} {results.length === 1 ? "match" : "matches"}
          </span>
        )}
      </div>
      {!term ? (
        <p className="lead">Type in the box above to search across the blog and notes.</p>
      ) : (
        <EntryList entries={results} empty="Nothing matched. Try another word." showKind />
      )}
    </section>
  )
}
