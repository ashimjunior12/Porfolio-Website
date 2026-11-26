export const ENTRY_KINDS = ["blog", "note"] as const
export type EntryKind = (typeof ENTRY_KINDS)[number]

export const KIND_LABEL: Record<EntryKind, string> = { blog: "Blog", note: "Note" }

/** A blog post or a note. `date` is the publish day as YYYY-MM-DD. */
export interface Entry {
  id: string
  kind: EntryKind
  title: string
  date: string
  tags: string[]
  summary: string
  body: string
  link: string
  createdAt: string
  updatedAt: string
}

export type EntryInput = Omit<Entry, "id" | "createdAt" | "updatedAt">
