import type { ReactNode } from "react"
import { cycleTheme, useThemeChoice, type ThemeChoice } from "@/lib/theme"

const ICONS: Record<ThemeChoice, ReactNode> = {
  system: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  ),
  light: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  ),
  dark: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  ),
}

export function ThemeButton() {
  const choice = useThemeChoice()
  const label = choice.charAt(0).toUpperCase() + choice.slice(1)
  return (
    <button className="icon-btn" type="button" aria-label="Theme" title={`Theme: ${label} (click to change)`} onClick={cycleTheme}>
      {ICONS[choice]}
    </button>
  )
}
