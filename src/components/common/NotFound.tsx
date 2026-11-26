import { Link } from "react-router-dom"
import { buttonVariants } from "@/components/ui/button"
import { EmptyState } from "./EmptyState"

export function NotFound({ what = "page", backTo = "/" }: { what?: string; backTo?: string }) {
  return (
    <EmptyState
      title={`This ${what} doesn't exist`}
      description="It may have been deleted."
      action={
        <Link to={backTo} className={buttonVariants({ variant: "outline" })}>
          Go back
        </Link>
      }
    />
  )
}
