import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      suppressHydrationWarning
      className={cn(
        "file:text-text-primary placeholder:text-text-tertiary selection:bg-accent-primary selection:text-white border-border-default flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-colors outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-accent-primary focus-visible:ring-accent-subtle focus-visible:ring-[3px]",
        "aria-invalid:ring-red-500/20 aria-invalid:border-red-500",
        className
      )}
      {...props}
    />
  )
}

function InputWithLabel({
  label,
  id,
  className,
  ...props
}: React.ComponentProps<"input"> & { label: string }) {
  const generatedId = React.useId()
  const inputId = id || generatedId

  return (
    <div className="grid w-full items-center gap-1.5">
      <label
        htmlFor={inputId}
        className="text-text-primary text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
      >
        {label}
      </label>
      <Input id={inputId} className={className} {...props} />
    </div>
  )
}

export { Input, InputWithLabel }
