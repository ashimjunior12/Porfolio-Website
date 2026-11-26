import type { SupabaseClient } from "@supabase/supabase-js"
import type { Entry } from "@/types"
import type { EntryRepository } from "./repository"

const TABLE = "portfolio_entries"

interface Row {
  id: string
  kind: Entry["kind"]
  title: string
  date: string
  tags: string[] | null
  summary: string | null
  body: string | null
  link: string | null
  created_at: string
  updated_at: string
}

const toRow = (e: Entry): Row => ({
  id: e.id,
  kind: e.kind,
  title: e.title,
  date: e.date,
  tags: e.tags,
  summary: e.summary,
  body: e.body,
  link: e.link,
  created_at: e.createdAt,
  updated_at: e.updatedAt,
})

const fromRow = (r: Row): Entry => ({
  id: r.id,
  kind: r.kind,
  title: r.title,
  date: String(r.date).slice(0, 10),
  tags: r.tags ?? [],
  summary: r.summary ?? "",
  body: r.body ?? "",
  link: r.link ?? "",
  createdAt: new Date(r.created_at).toISOString(),
  updatedAt: new Date(r.updated_at).toISOString(),
})

// Row level security makes a forbidden write affect zero rows instead of erroring.
const NOT_ALLOWED = "Not allowed. Is this account listed in portfolio_admins?"

export function createSupabaseRepository(client: SupabaseClient): EntryRepository {
  return {
    async list() {
      const { data, error } = await client.from(TABLE).select("*").order("date", { ascending: false })
      if (error) throw error
      return (data as Row[]).map(fromRow)
    },

    async upsert(entry) {
      const { data, error } = await client.from(TABLE).upsert(toRow(entry), { onConflict: "id" }).select("id")
      if (error) throw error
      if (!data?.length) throw new Error(NOT_ALLOWED)
      return entry
    },

    async upsertMany(entries) {
      if (entries.length === 0) return
      const { data, error } = await client.from(TABLE).upsert(entries.map(toRow), { onConflict: "id" }).select("id")
      if (error) throw error
      if (!data?.length) throw new Error(NOT_ALLOWED)
    },

    async remove(id) {
      const { data, error } = await client.from(TABLE).delete().eq("id", id).select("id")
      if (error) throw error
      if (!data?.length) throw new Error(NOT_ALLOWED)
    },
  }
}
