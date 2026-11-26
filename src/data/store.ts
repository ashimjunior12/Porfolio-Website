import { useSyncExternalStore } from "react"
import { toast } from "sonner"
import { createId } from "@/lib/id"
import type { Entry, EntryInput } from "@/types"
import { entries as repo } from "./index"
import { seedEntries } from "./seed"

export interface AppState {
  status: "loading" | "ready"
  entries: Entry[]
  /** Set when the data source couldn't be read; the site then shows the bundled seed content. */
  loadError?: string
}

let state: AppState = { status: "loading", entries: [] }
const listeners = new Set<() => void>()

function setState(patch: Partial<AppState>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Select a slice of state. Select stable references (e.g. `s => s.entries`) and derive with useMemo. */
export function useAppStore<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state))
}

/** Newest first; ties broken by last edit. */
const sorted = (list: Entry[]) =>
  [...list].sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt))

export async function loadEntries() {
  try {
    setState({ status: "ready", entries: sorted(await repo.list()), loadError: undefined })
  } catch (err) {
    console.error("Could not load entries, showing bundled content instead", err)
    const message = err instanceof Error ? err.message : String((err as { message?: string })?.message ?? err)
    setState({ status: "ready", entries: sorted(seedEntries), loadError: message })
  }
}

/** Optimistic writes: update memory immediately, persist in the background, reload if it fails. */
function persist(task: Promise<unknown>) {
  task.catch((err: unknown) => {
    console.error(err)
    toast.error("Could not save changes", { description: err instanceof Error ? err.message : undefined })
    void loadEntries()
  })
}

const now = () => new Date().toISOString()

export function createEntry(input: EntryInput): Entry {
  const timestamp = now()
  const entry: Entry = { ...input, id: createId(), createdAt: timestamp, updatedAt: timestamp }
  setState({ entries: sorted([...state.entries, entry]) })
  persist(repo.upsert(entry))
  return entry
}

export function updateEntry(id: string, patch: Partial<EntryInput>) {
  const existing = state.entries.find((e) => e.id === id)
  if (!existing) return
  const updated: Entry = { ...existing, ...patch, updatedAt: now() }
  setState({ entries: sorted(state.entries.map((e) => (e.id === id ? updated : e))) })
  persist(repo.upsert(updated))
}

export function deleteEntry(id: string) {
  setState({ entries: state.entries.filter((e) => e.id !== id) })
  persist(repo.remove(id))
}

/** Copy the bundled starter content (old content.js) into the data source. Existing ids are overwritten. */
export async function importSeed() {
  await repo.upsertMany(seedEntries)
  await loadEntries()
  return seedEntries.length
}
