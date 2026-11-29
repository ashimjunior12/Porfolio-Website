import { useEffect, useState } from "react"
import { Link, NavLink, Outlet, useMatch } from "react-router-dom"
import { ArrowUpRight, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeButton } from "@/components/site/ThemeButton"
import { useAppStore } from "@/data/store"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"

export function AdminLayout() {
  const [email, setEmail] = useState("")
  const loadError = useAppStore((s) => s.loadError)
  // The entry editor shows a live preview beside the text, so it needs more room.
  const newMatch = useMatch("/admin/new")
  const editMatch = useMatch("/admin/:id/edit")
  const isEditor = !!newMatch || !!editMatch
  const width = isEditor ? "max-w-7xl" : "max-w-4xl"

  useEffect(() => {
    document.title = "Admin - Aadarsha Bhattarai"
    supabase?.auth.getSession().then(({ data }) => setEmail(data.session?.user.email ?? ""))
    return () => {
      document.title = "Aadarsha Bhattarai"
    }
  }, [])

  return (
    <div className="devprep flex min-h-dvh flex-col bg-background">
      <header className="border-b">
        <div className={cn("mx-auto flex h-12 w-full items-center gap-4 px-5", width)}>
          <Link to="/admin" className="font-mono text-[0.9375rem] font-medium tracking-tight">
            portfolio / admin
          </Link>
          <nav className="flex items-center gap-1">
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                cn(
                  "rounded-md px-2 py-1 text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground",
                  isActive && "bg-muted text-foreground",
                )
              }
            >
              Entries
            </NavLink>
            <Link
              to="/"
              className="inline-flex items-center gap-0.5 rounded-md px-2 py-1 text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground"
            >
              View site
              <ArrowUpRight className="size-3.5" />
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {email && <span className="hidden text-xs text-muted-foreground sm:inline">{email}</span>}
            {supabase && (
              <Button variant="ghost" size="sm" onClick={() => supabase?.auth.signOut()}>
                <LogOut />
                Sign out
              </Button>
            )}
            <ThemeButton />
          </div>
        </div>
      </header>
      <main className={cn("mx-auto w-full flex-1 px-5 py-10", width)}>
        {!supabase && (
          <div className="mb-6 rounded-md border bg-subtle px-4 py-3 text-[0.8125rem] text-muted-foreground">
            Supabase isn't configured, so changes are saved in this browser only. Set{" "}
            <code className="font-mono">VITE_SUPABASE_URL</code> and <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>{" "}
            to publish for everyone.
          </div>
        )}
        {loadError && (
          <div role="alert" className="mb-6 rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-[0.8125rem]">
            <p className="font-medium text-destructive">Couldn't load entries from Supabase</p>
            <p className="mt-0.5 text-muted-foreground">
              {loadError}. The list below is the bundled starter content. Has <code className="font-mono">supabase/schema.sql</code>{" "}
              been run?
            </p>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  )
}
