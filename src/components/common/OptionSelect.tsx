import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

export interface Option<T extends string> {
  value: T
  label: string
}

interface OptionSelectProps<T extends string> {
  value: T
  onChange: (value: T) => void
  options: readonly (T | Option<T>)[]
  id?: string
  className?: string
  size?: "sm" | "default"
  "aria-label"?: string
}

const normalize = <T extends string>(o: T | Option<T>): Option<T> =>
  typeof o === "string" ? { value: o, label: o } : o

/** Thin wrapper over the shadcn Select for a fixed list of string options. */
export function OptionSelect<T extends string>({
  value,
  onChange,
  options,
  id,
  className,
  size,
  ...rest
}: OptionSelectProps<T>) {
  const items = options.map(normalize)
  return (
    <Select<T>
      value={value}
      items={items}
      onValueChange={(v) => {
        if (v !== null) onChange(v)
      }}
    >
      <SelectTrigger id={id} size={size} className={cn("w-full", className)} aria-label={rest["aria-label"]}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start">
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
