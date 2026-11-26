import type { KeyboardEvent } from "react"

/** Attach to a <form> to submit with ⌘/Ctrl + Enter or ⌘/Ctrl + S. */
export function submitOnShortcut(e: KeyboardEvent<HTMLFormElement>) {
  const mod = e.metaKey || e.ctrlKey
  if (mod && (e.key === "Enter" || e.key === "s")) {
    e.preventDefault()
    e.currentTarget.requestSubmit()
  }
}
