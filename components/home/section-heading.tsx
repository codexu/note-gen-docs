import type { ReactNode } from "react"

export function SectionHeading({ title, description, children }: {
  title: ReactNode
  description: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="home-heading flex flex-wrap self-start items-center justify-between gap-5">
      <div className="min-w-0">
        <h2 className="text-balance font-semibold tracking-tight">{title}</h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">{description}</p>
      </div>
      {children}
    </header>
  )
}
