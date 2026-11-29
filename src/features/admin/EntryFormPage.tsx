import { useDeferredValue, useId, useMemo, useRef, useState, type UIEvent, type ClipboardEvent, type FormEvent } from "react"
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { ExternalLink, ImagePlus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { Field } from "@/components/common/Field"
import { Markdown } from "@/components/common/Markdown"
import { NotFound } from "@/components/common/NotFound"
import { OptionSelect } from "@/components/common/OptionSelect"
import { PageHeader } from "@/components/common/PageHeader"
import { TagInput } from "@/components/common/TagInput"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { createEntry, deleteEntry, updateEntry, useAppStore } from "@/data/store"
import { todayKey } from "@/lib/dates"
import { submitOnShortcut } from "@/lib/formShortcuts"
import { cn } from "@/lib/utils"
import { insertAtCursor, pasteAsMarkdown } from "@/lib/paste"
import { KIND_LABEL, type EntryInput, type EntryKind } from "@/types"

const KIND_OPTIONS = [
  { value: "blog" as const, label: "Blog post" },
  { value: "note" as const, label: "Note" },
]

// Images are stored inline (data URIs) in the entry body, so keep them reasonably small.
const IMAGE_WARN_BYTES = 1.5 * 1024 * 1024

type EditorMode = "write" | "split" | "preview"

interface EntryFormProps {
  initialValues: EntryInput
  submitLabel: string
  onSubmit: (values: EntryInput) => void
  onCancel: () => void
}

function EntryForm({ initialValues, submitLabel, onSubmit, onCancel }: EntryFormProps) {
  const uid = useId()
  const [values, setValues] = useState(initialValues)
  const [titleError, setTitleError] = useState<string>()
  const [mode, setMode] = useState<EditorMode>("split")
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  // Rendering markdown (with syntax highlighting) on every keystroke can lag on long posts.
  const previewBody = useDeferredValue(values.body)
  const fileRef = useRef<HTMLInputElement>(null)
  const allEntries = useAppStore((s) => s.entries)
  const tagSuggestions = useMemo(() => [...new Set(allEntries.flatMap((e) => e.tags))].sort(), [allEntries])

  const set = <K extends keyof EntryInput>(key: K, value: EntryInput[K]) => setValues((v) => ({ ...v, [key]: value }))

  const embedImage = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file")
      return
    }
    if (file.size > IMAGE_WARN_BYTES) toast("Large image", { description: "It's stored inside the post, so it will slow loading." })
    const reader = new FileReader()
    reader.onload = () => {
      const name = (file.name || "screenshot").replace(/\.[^.]+$/, "").replace(/[[\]()]/g, "")
      if (mode === "preview") setMode("write")
      // Wait for the textarea to be back in the DOM if we were previewing.
      requestAnimationFrame(() => {
        if (bodyRef.current) insertAtCursor(bodyRef.current, `\n\n![${name}](${reader.result})\n\n`)
      })
    }
    reader.onerror = () => toast.error("Could not read that image")
    reader.readAsDataURL(file)
  }

  const onBodyPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const image = [...e.clipboardData.items].find((i) => i.type.startsWith("image/"))?.getAsFile()
    if (image) {
      e.preventDefault()
      embedImage(image)
      return
    }
    pasteAsMarkdown(e)
  }

  // Keep the live preview roughly aligned with the editor while scrolling.
  const syncPreviewScroll = (e: UIEvent<HTMLTextAreaElement>) => {
    const editor = e.currentTarget
    const preview = previewRef.current
    if (!preview) return
    const max = editor.scrollHeight - editor.clientHeight
    const ratio = max > 0 ? editor.scrollTop / max : 0
    preview.scrollTop = ratio * (preview.scrollHeight - preview.clientHeight)
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const title = values.title.trim()
    if (!title) {
      setTitleError("Give the entry a title.")
      return
    }
    onSubmit({ ...values, title, summary: values.summary.trim(), link: values.link.trim(), date: values.date || todayKey() })
  }

  return (
    <form onSubmit={handleSubmit} onKeyDown={submitOnShortcut} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_14rem]">
        <Field label="Title" htmlFor={`${uid}-title`} error={titleError}>
          <Input
            id={`${uid}-title`}
            autoFocus={!initialValues.title}
            value={values.title}
            onChange={(e) => {
              set("title", e.target.value)
              setTitleError(undefined)
            }}
            placeholder="e.g. Caching with Redis"
            aria-invalid={!!titleError}
            className="h-9 text-[0.9375rem]"
          />
        </Field>
        <Field label="Type" htmlFor={`${uid}-kind`}>
          <OptionSelect id={`${uid}-kind`} value={values.kind} onChange={(kind) => set("kind", kind)} options={KIND_OPTIONS} />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_14rem]">
        <Field label="Tags" htmlFor={`${uid}-tags`} hint="Enter or comma to add">
          <TagInput
            id={`${uid}-tags`}
            value={values.tags}
            onChange={(tags) => set("tags", tags)}
            suggestions={tagSuggestions}
            placeholder="Node.js, Redis"
          />
        </Field>
        <Field label="Date" htmlFor={`${uid}-date`}>
          <Input id={`${uid}-date`} type="date" value={values.date} onChange={(e) => set("date", e.target.value)} />
        </Field>
      </div>

      <Field label="Summary" htmlFor={`${uid}-summary`} optional hint="Shown in lists. Blank uses the start of the content.">
        <Textarea
          id={`${uid}-summary`}
          value={values.summary}
          onChange={(e) => set("summary", e.target.value)}
          placeholder="One or two sentences"
          className="min-h-16"
        />
      </Field>

      <div className="grid gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[0.8125rem] font-medium">Content</span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => fileRef.current?.click()}>
              <ImagePlus />
              Image
            </Button>
            <Tabs value={mode} onValueChange={(v) => setMode(v as EditorMode)}>
              <TabsList className="h-7">
                <TabsTrigger value="write" className="px-2.5 text-xs">Write</TabsTrigger>
                <TabsTrigger value="split" className="hidden px-2.5 text-xs lg:inline-flex">Split</TabsTrigger>
                <TabsTrigger value="preview" className="px-2.5 text-xs">Preview</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) embedImage(file)
            e.target.value = ""
          }}
        />
        <div className={cn("grid gap-3", mode === "split" && "lg:grid-cols-2")}>
          {mode !== "preview" && (
            <Textarea
              ref={bodyRef}
              aria-label="Content"
              value={values.body}
              onChange={(e) => set("body", e.target.value)}
              onPaste={onBodyPaste}
              onScroll={mode === "split" ? syncPreviewScroll : undefined}
              placeholder={"Markdown supported: ## headings, **bold**, `code`, lists, ```code blocks```.\nPaste a screenshot to embed it."}
              className={cn(
                "min-h-[28rem] font-mono text-[0.8125rem] leading-6",
                mode === "split" && "lg:h-[calc(100dvh-10rem)] lg:resize-none lg:field-sizing-fixed",
              )}
            />
          )}
          {mode !== "write" && (
            <div
              ref={previewRef}
              aria-label="Preview"
              className={cn(
                "min-h-[28rem] rounded-md border bg-card px-4 py-3",
                // Split on small screens falls back to the editor alone.
                mode === "split" && "hidden lg:block lg:h-[calc(100dvh-10rem)] lg:overflow-y-auto",
              )}
            >
              {previewBody.trim() ? <Markdown>{previewBody}</Markdown> : <p className="text-sm text-muted-foreground">Nothing to preview.</p>}
            </div>
          )}
        </div>
      </div>

      <Field label="External link" htmlFor={`${uid}-link`} optional hint="e.g. the original source">
        <Input id={`${uid}-link`} type="url" value={values.link} onChange={(e) => set("link", e.target.value)} placeholder="https://…" />
      </Field>

      <div className="flex items-center justify-end gap-2">
        <span className="mr-auto hidden text-xs text-muted-foreground sm:inline">
          <kbd className="font-mono">Ctrl</kbd> + <kbd className="font-mono">S</kbd> to save
        </span>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  )
}

const viewAction = (id: string) => ({ label: "View", onClick: () => window.open(`/read/${id}`, "_blank", "noopener") })

export function NewEntryPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const kind: EntryKind = params.get("kind") === "note" ? "note" : "blog"

  return (
    <>
      <PageHeader title="New entry" back={{ to: "/admin", label: "Posts & notes" }} />
      <EntryForm
        initialValues={{ kind, title: "", date: todayKey(), tags: [], summary: "", body: "", link: "" }}
        submitLabel="Publish"
        onSubmit={(values) => {
          const entry = createEntry(values)
          toast(`${KIND_LABEL[entry.kind]} published`, { action: viewAction(entry.id) })
          navigate("/admin", { replace: true })
        }}
        onCancel={() => navigate("/admin")}
      />
    </>
  )
}

export function EditEntryPage() {
  const { id = "" } = useParams()
  const navigate = useNavigate()
  const entry = useAppStore((s) => s.entries.find((e) => e.id === id))
  const [confirmOpen, setConfirmOpen] = useState(false)
  if (!entry) return <NotFound what="entry" backTo="/admin" />

  return (
    <>
      <PageHeader
        title={`Edit ${entry.kind === "note" ? "note" : "post"}`}
        back={{ to: "/admin", label: "Posts & notes" }}
        actions={
          <>
            <Link to={`/read/${entry.id}`} target="_blank" className={buttonVariants({ variant: "outline" })}>
              <ExternalLink />
              View
            </Link>
            <Button variant="ghost" size="icon" aria-label="Delete entry" onClick={() => setConfirmOpen(true)}>
              <Trash2 />
            </Button>
          </>
        }
      />
      <EntryForm
        key={id}
        initialValues={{
          kind: entry.kind,
          title: entry.title,
          date: entry.date,
          tags: entry.tags,
          summary: entry.summary,
          body: entry.body,
          link: entry.link,
        }}
        submitLabel="Save changes"
        onSubmit={(values) => {
          updateEntry(id, values)
          toast("Changes saved", { action: viewAction(id) })
          navigate("/admin", { replace: true })
        }}
        onCancel={() => navigate("/admin")}
      />

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Delete this ${entry.kind === "note" ? "note" : "post"}?`}
        description={`"${entry.title}" will be removed from the site for everyone.`}
        onConfirm={() => {
          deleteEntry(entry.id)
          toast(`${KIND_LABEL[entry.kind]} deleted`)
          navigate("/admin", { replace: true })
        }}
      />
    </>
  )
}
