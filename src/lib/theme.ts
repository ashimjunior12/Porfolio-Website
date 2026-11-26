import { useSyncExternalStore } from "react"

export type ThemeChoice = "system" | "light" | "dark"
export type ResolvedTheme = "light" | "dark"

const KEY = "portfolio:theme"
const ORDER: ThemeChoice[] = ["system", "light", "dark"]
const media = window.matchMedia("(prefers-color-scheme: dark)")
const listeners = new Set<() => void>()

function readChoice(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY)
    if (v === "light" || v === "dark" || v === "system") return v
  } catch {
    /* ignore */
  }
  return "system"
}

let choice = readChoice()

const resolve = (c: ThemeChoice): ResolvedTheme => (c === "system" ? (media.matches ? "dark" : "light") : c)

/** Mirror the theme onto <html>: `.dark` drives Tailwind/shadcn, `data-theme` the site CSS. index.html runs the same logic before paint. */
function apply() {
  const resolved = resolve(choice)
  const root = document.documentElement
  root.classList.toggle("dark", resolved === "dark")
  root.dataset.theme = resolved
  root.style.colorScheme = resolved
  listeners.forEach((l) => l())
}

media.addEventListener("change", () => {
  if (choice === "system") apply()
})
apply()

export function cycleTheme() {
  choice = ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length]
  try {
    localStorage.setItem(KEY, choice)
  } catch {
    /* ignore */
  }
  apply()
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useThemeChoice = () => useSyncExternalStore(subscribe, () => choice)
export const useResolvedTheme = () => useSyncExternalStore(subscribe, () => resolve(choice))
