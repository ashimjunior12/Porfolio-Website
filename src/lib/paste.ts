import type { ClipboardEvent } from "react"
import { textToMarkdown } from "./textToMarkdown"

/** Insert text at the cursor, keeping native undo (Ctrl+Z) working. */
export function insertAtCursor(el: HTMLTextAreaElement | HTMLInputElement, text: string) {
  el.focus()
  if (document.execCommand?.("insertText", false, text)) return
  el.setRangeText(text, el.selectionStart ?? 0, el.selectionEnd ?? 0, "end")
  el.dispatchEvent(new Event("input", { bubbles: true }))
}

/**
 * For Markdown textareas: when plain text with code or tables is pasted,
 * insert it converted to Markdown so it renders properly.
 */
export function pasteAsMarkdown(e: ClipboardEvent<HTMLTextAreaElement>) {
  const text = e.clipboardData.getData("text/plain")
  if (!text.includes("\n")) return
  const markdown = textToMarkdown(text)
  if (markdown === text.replace(/\r\n?/g, "\n").trim()) return
  e.preventDefault()
  insertAtCursor(e.currentTarget, markdown)
}
