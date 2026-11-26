import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Plus, Search } from "lucide-react"
import { toast } from "sonner"
import { EmptyState } from "@/components/common/EmptyState"
import { OptionSelect } from "@/components/common/OptionSelect"
import { PageHeader } from "@/components/common/PageHeader"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { importSeed, useAppStore } from "@/data/store"
import { seedEntries } from "@/data/seed"
import { formatDay } from "@/lib/dates"
import { excerptOf } from "@/lib/markdownText"
import { supabase } from "@/lib/supabase"
import { KIND_LABEL, type EntryKind } from "@/types"

const KIND_OPTIONS = [
  { value: "all" as const, label: "All entries" },
  { value: "blog" as const, label: "Blog posts" },
  { value: "note" as const, label: "Notes" },
]

export function AdminEntriesPage() {
  const entries = useAppStore((s) => s.entries)
  const [query, setQuery] = useState("")
  const [kind, setKind] = useState<EntryKind | "all">("all")
  const [importing, setImporting] = useState(false)

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return entries
      .filter((e) => kind === "all" || e.kind === kind)
      .filter((e) => !term || `${e.title}\n${e.tags.join(" ")}\n${e.body}`.toLowerCase().includes(term))
  }, [entries, query, kind])

  const blogCount = entries.filter((e) => e.kind === "blog").length
  const noteCount = entries.length - blogCount

  const runImport = async () => {
    setImporting(true)
    try {
      const n = await importSeed()
      toast(`Imported ${n} entries`)
    } catch (err) {
      toast.error("Import failed", { description: err instanceof Error ? err.message : undefined })
    } finally {
      setImporting(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Posts & notes"
        description={
          entries.length === 0
            ? "Everything you write here appears on the Blog and Notes pages."
            : `${blogCount} ${blogCount === 1 ? "post" : "posts"} · ${noteCount} ${noteCount === 1 ? "note" : "notes"}`
        }
        actions={
          <Link to="/admin/new" className={buttonVariants()}>
            <Plus />
            New entry
          </Link>
        }
      />

      {entries.length === 0 ? (
        <div className="rounded-md border bg-card">
          <EmptyState
            title="Nothing published yet"
            description={
              supabase && seedEntries.length > 0
                ? `Write your first post, or copy the ${seedEntries.length} entries from the old content.js into Supabase.`
                : "Write your first post or note. Markdown is supported."
            }
            action={
              <div className="flex gap-2">
                <Link to="/admin/new" className={buttonVariants({ variant: "outline" })}>
                  Write an entry
                </Link>
                {supabase && seedEntries.length > 0 && (
                  <Button variant="outline" onClick={runImport} disabled={importing}>
                    {importing ? "Importing…" : "Import starter content"}
                  </Button>
                )}
              </div>
            }
          />
        </div>
      ) : (
        <>
          <div className="mb-3 flex flex-col gap-2 sm:flex-row">
            <div className="relative sm:max-w-xs sm:flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search entries"
                aria-label="Search entries"
                className="pl-8"
              />
            </div>
            <OptionSelect aria-label="Filter by type" value={kind} onChange={setKind} options={KIND_OPTIONS} className="sm:w-44" />
          </div>

          <div className="overflow-hidden rounded-md border bg-card">
            {visible.length === 0 ? (
              <EmptyState title="No matching entries" description="Try a different search or type." />
            ) : (
              <ul className="divide-y">
                {visible.map((entry) => (
                  <li key={entry.id}>
                    <Link to={`/admin/${entry.id}/edit`} className="block px-4 py-3 transition-colors hover:bg-subtle">
                      <div className="flex items-baseline justify-between gap-4">
                        <p className="truncate font-medium">{entry.title}</p>
                        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatDay(entry.date)}</span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {KIND_LABEL[entry.kind]}
                        {entry.tags.length > 0 && ` · ${entry.tags.join(", ")}`}
                        {excerptOf(entry) && ` · ${excerptOf(entry)}`}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </>
  )
}
