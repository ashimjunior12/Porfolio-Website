import { useEffect, useRef } from "react"
import { Link, useLocation, useMatch, useNavigate, useSearchParams } from "react-router-dom"
import { useAppStore } from "@/data/store"
import { cn } from "@/lib/utils"
import { ThemeButton } from "./ThemeButton"

const TABS = [
  { to: "/", label: "About", key: "about" },
  { to: "/blog", label: "Blog", key: "blog" },
  { to: "/notes", label: "Notes", key: "notes" },
  { to: "/tech", label: "Tech", key: "tech" },
] as const

/** Which tab is active; an open article highlights Blog or Notes by its kind. */
function useActiveTab(): string {
  const { pathname } = useLocation()
  const read = useMatch("/read/:id")
  const entry = useAppStore((s) => (read ? s.entries.find((e) => e.id === read.params.id) : undefined))
  if (read) return entry ? (entry.kind === "note" ? "notes" : "blog") : ""
  if (pathname === "/") return "about"
  return pathname.replace(/^\//, "").split("/")[0]
}

const isTypingTarget = (el: Element | null) =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement

export function SiteHeader() {
  const active = useActiveTab()
  const navigate = useNavigate()
  const onSearch = useMatch("/search")
  const [params] = useSearchParams()
  const q = onSearch ? (params.get("q") ?? "") : ""
  const inputRef = useRef<HTMLInputElement>(null)

  // Keep the box in sync with the URL (arriving at /search?q=… directly, or leaving search).
  useEffect(() => {
    if (inputRef.current && inputRef.current.value !== q) inputRef.current.value = q
  }, [q])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !isTypingTarget(document.activeElement)) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  const search = (value: string) => {
    if (value.trim()) navigate(`/search?q=${encodeURIComponent(value)}`, { replace: !!onSearch })
    else if (onSearch) navigate("/search", { replace: true })
  }

  return (
    <header className="top">
      <div className="top-inner">
        <Link className="brand" to="/">
          Aadarsha Bhattarai <span>/ dev</span>
        </Link>
        <nav className="tabs">
          {TABS.map((t) => (
            <Link key={t.key} to={t.to} className={cn(active === t.key && "active")}>
              {t.label}
            </Link>
          ))}
        </nav>
        <div className="top-right">
          <div className={cn("search", q && "typing")}>
            <svg className="mag" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.5" y2="16.5" />
            </svg>
            <input
              ref={inputRef}
              type="search"
              defaultValue={q}
              placeholder="Search posts and notes"
              aria-label="Search posts and notes"
              autoComplete="off"
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.currentTarget.value = ""
                  if (onSearch) navigate("/")
                }
              }}
            />
            <span className="kbd" aria-hidden="true">/</span>
            <button
              className="clear"
              type="button"
              aria-label="Clear search"
              onClick={() => {
                if (inputRef.current) inputRef.current.value = ""
                search("")
                inputRef.current?.focus()
              }}
            >
              &times;
            </button>
          </div>
          <ThemeButton />
        </div>
      </div>
    </header>
  )
}
