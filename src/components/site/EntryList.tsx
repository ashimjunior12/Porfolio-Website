import { Fragment } from "react"
import { Link } from "react-router-dom"
import { formatDay } from "@/lib/dates"
import { excerptOf } from "@/lib/markdownText"
import type { Entry } from "@/types"

export function EntryItem({ entry, kindLabel }: { entry: Entry; kindLabel?: string }) {
  const href = `/read/${encodeURIComponent(entry.id)}`
  return (
    <article className="item">
      <div className="meta">
        {kindLabel && (
          <>
            <span className="kind">{kindLabel}</span>
            <span className="dot" />
          </>
        )}
        <span className="mono-num">{formatDay(entry.date)}</span>
        {entry.tags.length > 0 && <span className="dot" />}
        {entry.tags.map((t, i) => (
          <Fragment key={t}>
            {i > 0 && " "}
            <span className="tag">{t}</span>
          </Fragment>
        ))}
      </div>
      <h3>
        <Link to={href}>{entry.title}</Link>
      </h3>
      <p>{excerptOf(entry)}</p>
      <Link className="readmore" to={href}>
        Read {entry.kind === "note" ? "note" : "article"} &rarr;
      </Link>
    </article>
  )
}

export function EntryList({ entries, empty, showKind }: { entries: Entry[]; empty: string; showKind?: boolean }) {
  if (entries.length === 0) return <div className="empty">{empty}</div>
  return (
    <div className="list">
      {entries.map((e) => (
        <EntryItem key={e.id} entry={e} kindLabel={showKind ? (e.kind === "note" ? "Note" : "Blog") : undefined} />
      ))}
    </div>
  )
}
