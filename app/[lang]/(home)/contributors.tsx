"use client"

import { ExternalLink, LayoutGrid, List, Search, Users } from "lucide-react"
import { Tooltip } from "radix-ui"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import type { Contributor } from "@/lib/github-data"
import { cn } from "@/lib/utils"

export default function HomeContributors({ contributors, lang }: {
  contributors: Contributor[]
  lang: "cn" | "en"
}) {
  const en = lang === "en"
  const [list, setList] = useState(false)
  const [query, setQuery] = useState("")
  const search = query.trim().replace(/^@/, "").toLowerCase()
  const people = contributors.map((person, index) => {
    const profile = "login" in person ? person : null
    const name = "login" in person ? person.login : person.name || (en ? "Anonymous" : "匿名贡献者")
    const count = person.contributions
    const commits = en ? `${count.toLocaleString("en-US")} ${count === 1 ? "commit" : "commits"}` : `${count.toLocaleString("zh-CN")} 次提交`
    return { id: profile?.id ?? `author-${index}`, profile, name, commits }
  }).filter(({ name }) => !list || name.toLowerCase().includes(search))

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-semibold">
          <a
            href="https://github.com/codexu/note-gen/graphs/contributors"
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 rounded-sm focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Users className="size-5 text-muted-foreground" aria-hidden />
            {en ? "Open source contributors" : "开源贡献者"}
            {contributors.length > 0 && <Badge variant="secondary">{contributors.length}</Badge>}
            <ExternalLink className="size-3.5 text-muted-foreground transition-colors group-hover:text-foreground" aria-hidden />
          </a>
        </h3>
        {contributors.length > 0 && (
          <div className="flex items-center rounded-lg border bg-muted/50 p-0.5" role="group" aria-label={en ? "Contributor view" : "贡献者展示方式"}>
            {[
              { isList: false, icon: LayoutGrid, label: en ? "Avatars" : "头像" },
              { isList: true, icon: List, label: en ? "List" : "名单" },
            ].map(({ isList, icon: Icon, label }) => (
              <button
                type="button"
                key={label}
                aria-pressed={list === isList}
                onClick={() => { setList(isList); setQuery("") }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm"
              >
                <Icon className="size-4" aria-hidden />{label}
              </button>
            ))}
          </div>
        )}
      </div>

      {list && (
        <InputGroup className="h-10">
          <InputGroupInput
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            aria-label={en ? "Find a contributor" : "查找贡献者"}
            placeholder={en ? "Find a contributor" : "查找贡献者"}
          />
          <InputGroupAddon><Search aria-hidden /></InputGroupAddon>
          <InputGroupAddon align="inline-end">
            <span role="status" className="tabular-nums">{people.length} / {contributors.length}</span>
          </InputGroupAddon>
        </InputGroup>
      )}

      {contributors.length > 0 && (
        <Tooltip.Provider delayDuration={100}>
          <ul className={cn("grid", list
            ? "gap-x-4 gap-y-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            : "grid-cols-5 gap-y-3 min-[360px]:grid-cols-6 min-[480px]:grid-cols-8 sm:grid-cols-11 lg:grid-cols-15 xl:grid-cols-22"
          )}>
            {people.map(({ id, name, profile, commits }) => {
              const content = (
                <>
                  <span className={cn(
                    "relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-muted font-semibold text-muted-foreground ring-1 ring-foreground/10",
                    list ? "size-9" : "size-10 motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:-translate-y-1 sm:size-11"
                  )}>
                    <span aria-hidden>{Array.from(name)[0].toUpperCase()}</span>
                    {profile && (
                      <img
                        src={`${profile.avatar_url}${profile.avatar_url.includes("?") ? "&" : "?"}s=96`}
                        alt=""
                        loading="lazy"
                        width={48}
                        height={48}
                        className="absolute inset-0 size-full object-cover"
                        onError={event => { event.currentTarget.hidden = true }}
                      />
                    )}
                  </span>
                  {list && (
                    <span className="min-w-0">
                      <span className="block break-all text-sm font-medium">{name}</span>
                      <span className="block text-xs text-muted-foreground">{commits}</span>
                    </span>
                  )}
                </>
              )
              const className = cn("group flex min-h-11 items-center focus-visible:ring-2 focus-visible:ring-ring",
                list ? "gap-3 rounded-lg p-2 hover:bg-muted" : "justify-center rounded-full")
              const entry = profile ? (
                <a className={className} href={profile.html_url} target="_blank" rel="noreferrer" aria-label={`${name}, ${commits}`}>{content}</a>
              ) : (
                <span className={className} tabIndex={list ? undefined : 0} role={list ? undefined : "img"} aria-label={`${name}, ${commits}`}>{content}</span>
              )
              return (
                <li key={id} className="min-w-0">
                  {list ? entry : (
                    <Tooltip.Root>
                      <Tooltip.Trigger asChild>{entry}</Tooltip.Trigger>
                      <Tooltip.Portal>
                        <Tooltip.Content sideOffset={10} collisionPadding={12} className="z-50 max-w-64 rounded-lg border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
                          <span className="block break-all font-medium">{name}</span>
                          <span className="text-xs text-muted-foreground">{commits}</span>
                        </Tooltip.Content>
                      </Tooltip.Portal>
                    </Tooltip.Root>
                  )}
                </li>
              )
            })}
          </ul>
        </Tooltip.Provider>
      )}
      {list && people.length === 0 && <p className="text-sm text-muted-foreground">{en ? "No matching contributors." : "没有找到匹配的贡献者。"}</p>}
    </div>
  )
}
