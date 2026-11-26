/** Local calendar-day key, e.g. "2026-11-23". Never use toISOString() for this (UTC shifts the day). */
export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export const todayKey = () => toDateKey(new Date())

/** Parse a YYYY-MM-DD key as a local date. */
export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

const fullFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" })

/** "Nov 16, 2026" from a YYYY-MM-DD key. */
export function formatDay(key: string): string {
  if (!key) return ""
  const d = fromDateKey(key)
  return Number.isNaN(d.getTime()) ? key : fullFmt.format(d)
}
