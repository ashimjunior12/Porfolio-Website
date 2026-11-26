import type { Entry } from "@/types"
import type { EntryRepository } from "./repository"
import { seedEntries } from "./seed"

const KEY = "portfolio:entries"

function read(): Entry[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Entry[]
  } catch {
    /* fall through to seed */
  }
  return seedEntries
}

function write(entries: Entry[]) {
  localStorage.setItem(KEY, JSON.stringify(entries))
}

/** Browser-only storage: edits are visible only on this device. */
export function createLocalStorageRepository(): EntryRepository {
  return {
    async list() {
      return read()
    },
    async upsert(entry) {
      write([...read().filter((e) => e.id !== entry.id), entry])
      return entry
    },
    async upsertMany(entries) {
      const ids = new Set(entries.map((e) => e.id))
      write([...read().filter((e) => !ids.has(e.id)), ...entries])
    },
    async remove(id) {
      write(read().filter((e) => e.id !== id))
    },
  }
}
