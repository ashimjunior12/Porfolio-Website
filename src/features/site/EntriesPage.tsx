import { useEffect, useMemo } from "react"
import { Navigate, useSearchParams } from "react-router-dom"
import { EntryList } from "@/components/site/EntryList"
import { Pagination } from "@/components/site/Pagination"
import { useAppStore } from "@/data/store"
import type { EntryKind } from "@/types"

const COPY: Record<EntryKind, { title: string; lead: string; empty: string }> = {
  blog: { title: "Blog", lead: "Longer writing, once I have something worked out.", empty: "No posts yet." },
  note: { title: "Notes", lead: "Short, unpolished, thinking out loud.", empty: "No notes yet." },
}

const PAGE_SIZE = 10

/** The public Blog and Notes lists. */
export function EntriesPage({ kind }: { kind: EntryKind }) {
  const all = useAppStore((s) => s.entries)
  const ready = useAppStore((s) => s.status !== "loading")
  const entries = useMemo(() => all.filter((e) => e.kind === kind), [all, kind])
  const copy = COPY[kind]
  const [params] = useSearchParams()
  const requested = Number(params.get("page") ?? "1")
  const totalPages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE))
  const page = Number.isInteger(requested) && requested >= 1 ? requested : 1
  const visible = entries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const base = kind === "note" ? "/notes" : "/blog"
  const hrefFor = (p: number) => (p === 1 ? base : `${base}?page=${p}`)

  // Start each page at the top of the list rather than at the pager.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [page])

  // Out-of-range or junk page numbers go to the nearest real page.
  if (ready && (page > totalPages || String(page) !== (params.get("page") ?? "1"))) {
    return <Navigate to={hrefFor(Math.min(page, totalPages))} replace />
  }

  return (
    <section className="view" key={kind}>
      <p className="eyebrow">{copy.title}</p>
      <h2 className="head">{copy.title}</h2>
      <p className="lead">{copy.lead}</p>
      {ready && (
        <>
          <EntryList entries={visible} empty={copy.empty} />
          <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
        </>
      )}
    </section>
  )
}
