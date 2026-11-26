import { useMemo } from "react"
import { EntryList } from "@/components/site/EntryList"
import { useAppStore } from "@/data/store"
import type { EntryKind } from "@/types"

const COPY: Record<EntryKind, { title: string; lead: string; empty: string }> = {
  blog: { title: "Blog", lead: "Longer writing, once I have something worked out.", empty: "No posts yet." },
  note: { title: "Notes", lead: "Short, unpolished, thinking out loud.", empty: "No notes yet." },
}

/** The public Blog and Notes lists. */
export function EntriesPage({ kind }: { kind: EntryKind }) {
  const all = useAppStore((s) => s.entries)
  const ready = useAppStore((s) => s.status !== "loading")
  const entries = useMemo(() => all.filter((e) => e.kind === kind), [all, kind])
  const copy = COPY[kind]

  return (
    <section className="view" key={kind}>
      <p className="eyebrow">{copy.title}</p>
      <h2 className="head">{copy.title}</h2>
      <p className="lead">{copy.lead}</p>
      {ready && <EntryList entries={entries} empty={copy.empty} />}
    </section>
  )
}
