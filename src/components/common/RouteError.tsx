import { useRouteError } from "react-router-dom"
import { EmptyState } from "./EmptyState"

/** Shown instead of React Router's developer screen when a page throws. */
export function RouteError() {
  const error = useRouteError()
  console.error(error)
  return (
    <div className="devprep grid min-h-dvh place-items-center bg-background">
      <EmptyState
        title="Something went wrong"
        description="This page hit an unexpected error. Reloading usually fixes it."
        action={
          <a href="/" className="text-sm text-brand underline underline-offset-2">
            Back to the homepage
          </a>
        }
      />
    </div>
  )
}
