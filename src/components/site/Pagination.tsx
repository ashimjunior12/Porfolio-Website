import { Link } from "react-router-dom"

/** Page numbers to show: always first/last and the neighbours of the current page, with gaps as null. */
function pageList(current: number, total: number): (number | null)[] {
  const pages = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total))
  const sorted = [...pages].sort((a, b) => a - b)
  const out: (number | null)[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push(p - sorted[i - 1] === 2 ? p - 1 : null)
    out.push(p)
  })
  return out
}

export function Pagination({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (page: number) => string }) {
  if (totalPages <= 1) return null
  return (
    <nav className="pager" aria-label="Pagination">
      {page > 1 ? (
        <Link to={hrefFor(page - 1)} className="pager-step" rel="prev">
          &larr; Newer
        </Link>
      ) : (
        <span className="pager-step" aria-disabled="true">&larr; Newer</span>
      )}
      <div className="pager-pages">
        {pageList(page, totalPages).map((p, i) =>
          p === null ? (
            <span key={`gap-${i}`} className="pager-gap">…</span>
          ) : (
            <Link key={p} to={hrefFor(p)} className="pager-num mono-num" aria-current={p === page ? "page" : undefined}>
              {p}
            </Link>
          ),
        )}
      </div>
      {page < totalPages ? (
        <Link to={hrefFor(page + 1)} className="pager-step" rel="next">
          Older &rarr;
        </Link>
      ) : (
        <span className="pager-step" aria-disabled="true">Older &rarr;</span>
      )}
    </nav>
  )
}
