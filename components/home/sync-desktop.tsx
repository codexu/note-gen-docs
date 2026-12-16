"use client"

import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { NoteGenDesktopReplica } from "./notegen-desktop-replica"
import { SearchDemoContext, searchExamples } from "./search-redesign-demo"

const width = 1280
const height = 820

export function SyncDesktop({ lang, active, onSelect, syncing, provider, characterCount, children }: {
  lang: "cn" | "en"
  active: number
  onSelect: (index: number) => void
  syncing: boolean
  provider: string
  characterCount: number
  children: ReactNode
}) {
  const t = (cn: string, en: string) => lang === "en" ? en : cn
  const demo = searchExamples[lang]
  const files = [demo.file, demo.sources[1], demo.sources[0]]
  const [space, setSpace] = useState(0)
  const viewport = useRef<HTMLDivElement>(null)
  const scale = space / width

  useLayoutEffect(() => {
    const el = viewport.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setSpace(entry.contentRect.width))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={viewport}
      role="region"
      aria-label={t("NoteGen 桌面端", "NoteGen desktop")}
      className="sync-window relative z-10 aspect-[1280/820] w-full min-w-0 overflow-clip rounded-lg bg-background shadow-xl ring-1 ring-border"
    >
      <div className="absolute left-0 top-0 origin-top-left" style={{ width, height, transform: `scale(${scale})` }}>
        <SearchDemoContext.Provider value={demo}>
          <NoteGenDesktopReplica lang={lang} initialWorkspace="writing" fill autoCycle={false}
            statusBarProps={{
              syncState: syncing ? "syncing" : "synced", recentSyncActivity: provider, characterCount,
              currentDocument: { path: files[active], provider, phase: syncing ? "syncing" : "idle" },
            }}
            editorExample={{
              tabs: {
                tabs: files.map((label, i) => ({ id: String(i), label, kind: "file" })),
                activeId: String(active), onTabChange: id => onSelect(Number(id)),
              },
              content: <article key={active} className="h-full overflow-y-auto px-9 py-7 text-base leading-7">
                {children}
              </article>,
            }}
          />
        </SearchDemoContext.Provider>
      </div>
    </div>
  )
}
