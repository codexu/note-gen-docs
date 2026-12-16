"use client"

import { LanguageToggle } from "fumadocs-ui/components/layout/language-toggle"
import { ThemeToggle } from "fumadocs-ui/components/layout/theme-toggle"
import { GithubIcon, LanguagesIcon, StarIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function formatStarCount(count: number) {
  if (count < 1000) return String(count)

  return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`
}

// The header and hero mount together. Share their request and let the API handle caching.
let pendingStars: Promise<number | null> | undefined

function loadStars() {
  return pendingStars ??= fetch("/api/github-stats")
    .then(response => response.ok ? response.json() : null)
    .then(data => {
      const count: unknown = data?.stargazers_count
      return typeof count === "number" && Number.isSafeInteger(count) && count > 0 ? count : null
    })
    .catch(() => null)
    .finally(() => { pendingStars = undefined })
}

export function GitHubStarLink({ variant = "header" }: { variant?: "header" | "hero" }) {
  const [starCount, setStarCount] = useState<number | null>(null)
  const hero = variant === "hero"

  useEffect(() => {
    let active = true
    loadStars().then(count => { if (active) setStarCount(count) })
    return () => { active = false }
  }, [])

  return (
    <a
      href="https://github.com/codexu/note-gen"
      target="_blank"
      rel="noreferrer"
      className={hero
        ? cn(buttonVariants({ variant: "outline", size: "lg" }), "min-w-48")
        : "inline-flex h-9 items-center gap-2 rounded-full border bg-muted/40 px-2.5 text-xs font-medium transition-colors hover:bg-accent hover:text-accent-foreground"}
      aria-label={starCount === null ? "GitHub" : `GitHub, ${starCount} stars`}
    >
      <GithubIcon className="size-4" />
      {hero && "GitHub"}
      {starCount !== null && (
        <span className={cn("inline-flex items-center gap-1 tabular-nums", hero ? "ml-1 border-l pl-3" : "text-muted-foreground")}>
          <StarIcon className={cn("fill-current", hero ? "size-3.5" : "size-3")} />
          {formatStarCount(starCount)}
        </span>
      )}
    </a>
  )
}

export function HeaderActions() {
  return (
    <div className="flex items-center gap-1.5">
      <LanguageToggle>
        <LanguagesIcon className="size-5" />
      </LanguageToggle>
      <ThemeToggle />
      <GitHubStarLink />
    </div>
  )
}
