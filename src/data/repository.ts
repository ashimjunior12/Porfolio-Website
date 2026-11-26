import type { Entry } from "@/types"

/**
 * Persistence boundary. The store only talks to this interface:
 * Supabase when configured, otherwise this browser's localStorage.
 */
export interface EntryRepository {
  list(): Promise<Entry[]>
  upsert(entry: Entry): Promise<Entry>
  upsertMany(entries: Entry[]): Promise<void>
  remove(id: string): Promise<void>
}
