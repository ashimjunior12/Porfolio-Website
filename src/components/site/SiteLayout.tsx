import { useEffect } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { SiteHeader } from "./SiteHeader"

const YEAR = new Date().getFullYear()

export function SiteLayout() {
  const { pathname } = useLocation()
  // Block body: scrollTo returns a Promise in newer Chrome, and an effect must not return anything but a cleanup.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [pathname])

  // Post pages use a wider column (header and footer follow, so edges stay aligned).
  const reading = pathname.startsWith("/read/")
  useEffect(() => {
    document.documentElement.classList.toggle("reading", reading)
    return () => document.documentElement.classList.remove("reading")
  }, [reading])

  return (
    <>
      <SiteHeader />
      <main>
        <div className="wrap">
          <Outlet />
        </div>
      </main>
      <footer>
        <div className="foot-inner">
          <p className="quote">
            Turning <code>undefined is not a function</code> into a lifestyle.
          </p>
          <p className="foot-meta">© {YEAR} Aadarsha Bhattarai</p>
        </div>
      </footer>
    </>
  )
}
