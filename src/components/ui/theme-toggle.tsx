
"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"

export function ThemeToggle({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    // Placeholder to prevent layout shift
    return <div className={cn("w-14 h-8", className)} />
  }
  
  const isDark = resolvedTheme === "dark"

  return (
    <div
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent p-1 transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        isDark ? "bg-primary" : "bg-input",
        className
      )}
      role="switch"
      aria-checked={isDark}
      {...props}
    >
      <span className="sr-only">Toggle theme</span>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none inline-flex h-6 w-6 transform items-center justify-center rounded-full bg-background shadow-lg ring-0 transition-transform duration-200 ease-in-out",
          isDark ? "translate-x-6" : "translate-x-0"
        )}
      >
        <Sun className={cn("h-4 w-4 text-foreground transition-all", isDark ? 'rotate-90 scale-0' : 'rotate-0 scale-100')} />
        <Moon className={cn("absolute h-4 w-4 text-foreground transition-all", isDark ? 'rotate-0 scale-100' : '-rotate-90 scale-0')} />
      </span>
    </div>
  )
}
