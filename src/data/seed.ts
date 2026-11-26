import type { Entry, EntryKind } from "@/types"
import seed from "./seed.json"

interface SeedEntry {
  id: string
  title: string
  date: string
  tags?: string[]
  summary?: string
  body?: string
  link?: string
}

const toEntry = (e: SeedEntry, kind: EntryKind): Entry => {
  const timestamp = new Date(`${e.date}T00:00:00`).toISOString()
  return {
    id: e.id,
    kind,
    title: e.title,
    date: e.date,
    tags: e.tags ?? [],
    summary: e.summary ?? "",
    body: e.body ?? "",
    link: e.link ?? "",
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

/** Starter content bundled with the site (the old content.js). Used without Supabase, or to fill an empty table. */
export const seedEntries: Entry[] = [
  ...(seed.blog as SeedEntry[]).map((e) => toEntry(e, "blog")),
  ...(seed.notes as SeedEntry[]).map((e) => toEntry(e, "note")),
]
