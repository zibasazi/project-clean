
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
    return <div className={cn("w-14 h-8", className)} />
  }
  
  const isDark = resolvedTheme === "dark"

  return (
    <div
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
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
          "pointer-events-none absolute flex h-full w-full items-center justify-center transition-opacity",
          !isDark ? "opacity-100 duration-200 ease-in" : "opacity-0 duration-100 ease-out"
        )}
      >
        <Sun className="h-4 w-4 text-foreground" />
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute flex h-full w-full items-center justify-center transition-opacity",
          isDark ? "opacity-100 duration-200 ease-in" : "opacity-0 duration-100 ease-out"
        )}
      >
        <Moon className="h-4 w-4 text-primary-foreground" />
      </span>
      <span
        aria-hidden="true"
        className={cn(
          isDark ? "translate-x-6" : "translate-x-0",
          "pointer-events-none inline-block h-7 w-7 transform rounded-full bg-background shadow-lg ring-0 transition duration-200 ease-in-out"
        )}
      />
    </div>
  )
}

