import { Toaster as Sonner, type ToasterProps } from "sonner"
import { useResolvedTheme } from "@/lib/theme"

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme={useResolvedTheme()}
      position="bottom-right"
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
