import type { ReactNode } from "react"
import { ChartNoAxesCombined, Eraser, Hand, Highlighter, ImagePlus, Layers3, MousePointer2, Pencil, Shapes, FileText, MoreHorizontal, Sparkles } from "lucide-react"
import { CanvasThumbnail } from "@/components/home/canvas-thumbnail"

import type { NoteGenReplicaLanguage } from "@/components/notegen/types"
import { cn } from "@/lib/utils"

export function NoteGenCanvasProjectCard({ title, meta, active, thumbnail, variant = 0 }: { title: string; thumbnail?: ReactNode; meta?: string; active?: boolean; variant?: number }) {
  return (
    <article title={meta} className={cn(
      "min-w-0 overflow-hidden rounded-lg border bg-card text-card-foreground transition-shadow hover:shadow-sm",
      active && "border-primary ring-1 ring-primary/30"
    )}>
      <div className="relative aspect-[4/3] overflow-hidden border-b bg-muted/20">
        <div className="absolute inset-2">{thumbnail ?? <CanvasThumbnail variant={variant} />}</div>
      </div>
      <p className="truncate p-2 text-xs font-medium">{title}</p>
    </article>
  )
}

export function NoteGenCanvasSidebar({ lang = "cn", projects, activeThumbnail }: { lang?: NoteGenReplicaLanguage; activeThumbnail?: ReactNode; projects?: string[] }) {
  const titles = projects ?? (lang === "en" ? ["Product map", "Research", "Launch"] : ["产品地图", "调研资料", "发布计划"])
  return (
    <aside className="grid h-full content-start grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2 overflow-y-auto overscroll-contain p-2">
      {titles.map((title, index) => <NoteGenCanvasProjectCard key={title} title={title} active={index === 0} thumbnail={index === 0 ? activeThumbnail : undefined} variant={index} />)}
    </aside>
  )
}

export function NoteGenCanvasToolbar() {
  const tools = [MousePointer2, Hand, Pencil, Highlighter, Eraser, Shapes, Layers3, ChartNoAxesCombined, ImagePlus]
  return (
    <div className="absolute inset-y-3 left-3 z-10 flex flex-col items-start">
      <div className="flex max-h-full w-12 flex-col items-center gap-1 overflow-y-auto rounded-xl border bg-background p-1 shadow-sm [scrollbar-width:none]">
        {tools.map((Icon, index) => (
          <div key={index} className={cn("flex w-full shrink-0 justify-center", (index === 2 || index === 5) && "border-t pt-1")}>
            <span className={cn("grid size-8 place-items-center rounded-lg", index === 0 && "bg-secondary text-secondary-foreground")}>
              <Icon className="size-4" />
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function NoteGenCanvasNode({ title, text, tone = "default", className }: { title: string; text?: string; tone?: "default" | "note" | "ai"; className?: string }) {
  return <article className={cn("absolute w-36 rounded-lg border bg-background p-3 shadow-sm", tone === "note" && "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50", tone === "ai" && "border-violet-300 bg-violet-50 dark:border-violet-900 dark:bg-violet-950", className)}><div className="flex items-center gap-1.5 text-[9px] font-medium">{tone === "ai" ? <Sparkles className="size-3 text-violet-500" /> : <FileText className="size-3 text-muted-foreground" />}{title}</div>{text ? <p className="mt-2 text-[7px] leading-3 text-muted-foreground">{text}</p> : null}<span className="absolute -right-1 top-1/2 size-2 -translate-y-1/2 rounded-full border bg-background" /></article>
}

export function NoteGenCanvasChartPanel({ lang = "cn" }: { lang?: NoteGenReplicaLanguage }) {
  const values = [28, 45, 34, 62, 48, 76, 58]
  return <div className="w-48 rounded-xl border bg-background p-3 shadow-lg"><div className="flex items-center justify-between"><div><h4 className="text-[9px] font-medium">{lang === "en" ? "Weekly captures" : "每周记录"}</h4><p className="text-[7px] text-muted-foreground">{lang === "en" ? "+18% from last week" : "较上周 +18%"}</p></div><MoreHorizontal className="size-3 text-muted-foreground" /></div><div className="mt-3 flex h-20 items-end gap-2">{values.map((value, index) => <span key={index} className="flex-1 rounded-t bg-foreground/75" style={{ height: `${value}%` }} />)}</div></div>
}

export function NoteGenCanvasSurface({ lang = "cn" }: { lang?: NoteGenReplicaLanguage }) {
  return <section className="relative h-full overflow-hidden bg-[radial-gradient(circle_at_center,var(--muted-foreground)_0.65px,transparent_1px)] [background-size:20px_20px]"><NoteGenCanvasToolbar /><svg className="absolute inset-0 h-full w-full text-border" aria-hidden="true"><path d="M180 175 C260 175 260 250 350 250" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M350 250 C430 250 430 145 520 145" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg><NoteGenCanvasNode title={lang === "en" ? "Capture first" : "先记录"} text={lang === "en" ? "Keep the entry cost close to zero." : "让输入成本尽可能接近零。"} className="left-[max(4.5rem,10%)] top-[30%]" /><NoteGenCanvasNode title={lang === "en" ? "Progressive structure" : "渐进式结构"} text={lang === "en" ? "Organize only when structure becomes useful." : "只在结构变得有用时整理。"} tone="note" className="left-[40%] top-[48%]" /><NoteGenCanvasNode title={lang === "en" ? "AI synthesis" : "AI 整理"} text={lang === "en" ? "Turn fragments into durable notes." : "把碎片转化成持久的笔记。"} tone="ai" className="right-[8%] top-[24%]" /></section>
}

export function NoteGenCanvasWorkspace({ lang = "cn" }: { lang?: NoteGenReplicaLanguage }) {
  return <div className="grid h-full min-h-0 grid-cols-[30%_70%]"><NoteGenCanvasSidebar lang={lang} /><div className="border-l"><NoteGenCanvasSurface lang={lang} /></div></div>
}
