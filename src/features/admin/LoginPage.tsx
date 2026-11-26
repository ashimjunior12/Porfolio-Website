import { useId, useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { Field } from "@/components/common/Field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { supabase } from "@/lib/supabase"

export function LoginPage() {
  const uid = useId()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setPending(true)
    setError(undefined)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setPending(false)
    if (error) setError(error.message)
  }

  return (
    <div className="devprep grid min-h-dvh place-items-center bg-background px-4">
      <div className="w-full max-w-xs">
        <p className="font-mono text-[0.9375rem] font-medium tracking-tight">portfolio / admin</p>
        <p className="mt-0.5 mb-8 text-sm text-muted-foreground">Sign in to manage blog posts and notes.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Email" htmlFor={`${uid}-email`}>
            <Input
              id={`${uid}-email`}
              type="email"
              autoComplete="email"
              autoFocus
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Password" htmlFor={`${uid}-password`}>
            <Input
              id={`${uid}-password`}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" className="h-9 w-full" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 text-xs text-muted-foreground">
          Accounts are created in the Supabase dashboard under Authentication → Users, then added to{" "}
          <code className="font-mono">portfolio_admins</code>.
        </p>
        <Link to="/" className="mt-4 inline-block text-xs text-muted-foreground hover:text-foreground">
          ← Back to site
        </Link>
      </div>
    </div>
  )
}
