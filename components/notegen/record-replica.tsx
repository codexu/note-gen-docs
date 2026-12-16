"use client"

import { useMemo, useState } from "react"
import {
  CheckCircle2,
  FileText,
  Filter,
  Image,
  ChevronDown,
  Pause,
  MoreHorizontal,
  Play,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
} from "lucide-react"

import { NoteGenTagManagementReplica } from "@/components/notegen/tag-management-replica"
import { NoteGenReplicaIconButton } from "@/components/notegen/replica-primitives"
import { NoteGenTagPlusIcon } from "@/components/notegen/tag-plus-icon"
import type { NoteGenReplicaLanguage } from "@/components/notegen/types"
import { cn } from "@/lib/utils"

export function NoteGenTagChip({ label, count, active, color = "bg-blue-500" }: { label: string; count?: number; active?: boolean; color?: string }) {
  return <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-md px-2 text-[9px] text-muted-foreground", active && "bg-accent font-medium text-foreground")}><span className={cn("size-1.5 rounded-full", color)} />{label}{count !== undefined ? <span className="text-[8px] opacity-60">{count}</span> : null}</span>
}

export function NoteGenRecordHeader({ lang = "cn", onCreateTag }: { lang?: NoteGenReplicaLanguage; onCreateTag?: () => void }) {
  return (
    <div className="flex h-10 shrink-0 items-center gap-1 border-b px-2">
      <div className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-md bg-muted/50 px-2 text-muted-foreground"><Search className="size-3" /><span className="truncate">{lang === "en" ? "Search captures" : "搜索记录"}</span><span className="ml-auto rounded border px-1 text-[7px]">⌘ K</span></div>
      <NoteGenReplicaIconButton icon={NoteGenTagPlusIcon} label={lang === "en" ? "New tag" : "新建标签"} onClick={onCreateTag} disabled={!onCreateTag} className="size-7 disabled:cursor-default" />
      <span className="flex size-7 items-center justify-center rounded-md text-muted-foreground"><Filter className="size-3.5" /></span>
      <span className="flex size-7 items-center justify-center rounded-md text-muted-foreground"><SlidersHorizontal className="size-3.5" /></span>
    </div>
  )
}

export const recordBadgeTone = {
  audio: "border-rose-300/80 bg-rose-100 text-rose-900",
  link: "border-blue-300/80 bg-blue-100 text-blue-900",
  text: "border-lime-300/80 bg-lime-100 text-lime-900",
  image: "border-fuchsia-300/80 bg-fuchsia-100 text-fuchsia-900",
  todo: "border-slate-300/80 bg-slate-200 text-slate-900",
}

export function NoteGenRecordItem({
  type = "text", title, excerpt, time = "10:24", active, tags, lang = "cn", duration = "01:42", imageCount,
}: {
  type?: keyof typeof recordBadgeTone
  title: string
  excerpt?: string
  time?: string
  active?: boolean
  tags?: string[]
  lang?: NoteGenReplicaLanguage
  duration?: string
  imageCount?: number
}) {
  const label = lang === "en"
    ? { text: "Text", audio: "Recording", image: "Image", link: "Link", todo: "Todo" }[type]
    : { text: "文本", audio: "录音", image: "插图", link: "链接", todo: "待办" }[type]
  return (
    <div data-workflow-target={type === "audio" ? "recording" : type === "link" ? "saved-link" : undefined} className={cn(
      "min-w-0 overflow-hidden border-b border-l-2 border-b-border/60 p-2 text-sm transition-colors last:border-b-0 hover:bg-muted/45",
      active ? "border-l-primary bg-accent/45" : "border-l-transparent bg-background"
    )}>
      <div className="flex items-center gap-2">
        <span className={cn("inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-xs font-medium", recordBadgeTone[type])}>
          {label}
        </span>
        <span className="ml-auto shrink-0 text-muted-foreground">{time}</span>
      </div>
      <div className="mt-2 flex min-w-0 flex-col gap-1.5">
        <p className="truncate font-semibold">{title}</p>
        {excerpt && title !== excerpt && (
          <p className="line-clamp-3 text-muted-foreground [overflow-wrap:anywhere]">{excerpt}</p>
        )}
      </div>
      {type === "audio" && (
        <div className="mt-2 flex min-w-0 items-center gap-2 rounded-lg bg-muted/30 px-2 py-0.5">
          <span className="grid size-7 shrink-0 place-items-center text-foreground"><Play className="size-4" /></span>
          <div className="relative flex h-5 min-w-0 flex-1 items-center" aria-hidden="true">
            <span className="h-1 w-full rounded-full bg-muted" />
            <span className="absolute left-0 size-3 rounded-full border border-ring bg-white" />
          </div>
          <PlaybackTime position={0} duration={duration} />
        </div>
      )}
      {imageCount ? (
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {Array.from({ length: imageCount }, (_, index) => (
            <div key={index} className="grid h-12 place-items-center rounded-md border bg-background">
              <Image className="size-4 text-muted-foreground" />
            </div>
          ))}
        </div>
      ) : null}
      {tags?.length ? <p className="mt-1.5 truncate text-xs text-muted-foreground">{tags.join(" · ")}</p> : null}
    </div>
  )
}

function PlaybackTime({ position, duration }: { position: number; duration: string }) {
  const elapsed = Math.floor(position)
  return (
    <span dir="ltr" className="shrink-0 whitespace-nowrap text-xs text-muted-foreground tabular-nums">
      <span className="text-foreground">{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}</span>
      {" / "}{duration.replace(/^0(?=\d:)/, "")}
    </span>
  )
}

// Same 72 bins and amplitude scaling as the client, with fixed sample peaks.
const samplePeaks = [
  0.04, 0.12, 0.26, 0.09, 0.54, 0.37, 0.7, 0.22, 0.5, 0.15, 0.04, 0.02,
  0.03, 0.08, 0.3, 0.65, 0.2, 0.43, 0.83, 0.37, 0.55, 0.16, 0.09, 0.05,
  0.12, 0.35, 0.62, 0.28, 0.18, 0.41, 0.27, 0.1, 0.05, 0.2, 0.09, 0.04,
  0.08, 0.02, 0.07, 0.21, 0.41, 0.29, 0.5, 0.18, 0.68, 0.31, 0.12, 0.05,
  0.02, 0.03, 0.08, 0.29, 0.5, 0.2, 0.33, 0.62, 1, 0.38, 0.17, 0.29,
  0.06, 0.03, 0.16, 0.39, 0.21, 0.54, 0.3, 0.16, 0.4, 0.18, 0.05, 0.01,
]

export function NoteGenAudioWaveform({ duration = "01:42", position = 18, playing = false }: {
  duration?: string
  position?: number
  playing?: boolean
}) {
  const total = duration.split(":").reduce((sum, part) => sum * 60 + Number(part), 0)
  const progress = total > 0 ? Math.max(0, Math.min(position / total, 1)) : 0
  const played = Math.floor(progress * samplePeaks.length)
  const Icon = playing ? Pause : Play
  return (
    <div className="flex w-full min-w-0 items-center gap-2 py-1">
      <span data-workflow-target="play" className="grid size-9 shrink-0 place-items-center rounded-lg border border-transparent bg-primary bg-clip-padding text-primary-foreground pointer-coarse:size-11">
        <Icon className="size-4" />
      </span>
      <div dir="ltr" className="flex min-w-0 flex-1 items-center gap-2">
        <div data-workflow-target="seek" className="relative flex h-9 min-w-0 flex-1 items-center pointer-coarse:h-11" aria-hidden="true">
          <div
            className="absolute inset-x-0 top-1/2 grid h-6 -translate-y-1/2 grid-rows-1 items-center"
            style={{ gridTemplateColumns: `repeat(${samplePeaks.length}, minmax(0, 1fr))` }}
          >
            {samplePeaks.map((peak, index) => (
              <span
                key={index}
                data-played={index < played ? "" : undefined}
                className="mx-auto w-[68%] max-w-1 rounded-full bg-muted-foreground/30 data-[played]:bg-primary"
                style={{ height: `${Math.max(8, Math.sqrt(peak) * 100)}%` }}
              />
            ))}
          </div>
          <div className="absolute inset-x-px h-7">
            <span className="absolute h-full w-0.5 -translate-x-1/2 rounded-full bg-primary" style={{ left: `${progress * 100}%` }} />
          </div>
        </div>
        <PlaybackTime position={Math.max(0, Math.min(position, total))} duration={duration} />
      </div>
      <span className="inline-flex h-9 shrink-0 items-center gap-1 rounded-md border border-transparent px-2 pr-1.5 text-[0.8rem] font-medium text-foreground tabular-nums pointer-coarse:h-11">
        1×<ChevronDown className="size-3.5" />
      </span>
    </div>
  )
}

export function NoteGenRecordImageGrid({ count = 3 }: { count?: number }) {
  return <div className="grid grid-cols-3 gap-1.5">{Array.from({ length: count }).map((_, index) => <div key={index} className="relative aspect-square overflow-hidden rounded-md border bg-gradient-to-br from-muted to-muted/40"><Image className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 text-muted-foreground/45" />{index === count - 1 && count > 3 ? <span className="absolute inset-0 flex items-center justify-center bg-foreground/55 text-[9px] text-background">+{count - 3}</span> : null}</div>)}</div>
}

export function NoteGenTodoCard({ title, done, meta }: { title: string; done?: boolean; meta?: string }) {
  return <div className="flex items-start gap-2 rounded-lg border bg-card p-2.5"><span className={cn("mt-0.5 size-3.5 rounded border", done && "flex items-center justify-center border-foreground bg-foreground text-background")}>{done ? <CheckCircle2 className="size-2.5" /> : null}</span><div className="min-w-0 flex-1"><p className={cn("text-[9px]", done && "text-muted-foreground line-through")}>{title}</p>{meta ? <p className="mt-1 text-[7px] text-muted-foreground">{meta}</p> : null}</div></div>
}

export function NoteGenRecordEmptyState({ lang = "cn" }: { lang?: NoteGenReplicaLanguage }) {
  return <div className="flex h-full min-h-48 flex-col items-center justify-center text-center"><span className="flex size-12 items-center justify-center rounded-2xl border bg-muted/30"><FileText className="size-5 text-muted-foreground" /></span><h3 className="mt-3 text-[10px] font-medium">{lang === "en" ? "No captures yet" : "还没有记录"}</h3><p className="mt-1 max-w-48 text-[8px] leading-4 text-muted-foreground">{lang === "en" ? "Text, voice, images, and links will appear here." : "文字、语音、图片和链接会出现在这里。"}</p></div>
}

export function NoteGenRecordDetail({ lang = "cn" }: { lang?: NoteGenReplicaLanguage }) {
  return (
    <section className="flex h-full min-h-0 flex-col bg-background">
      <header className="flex h-10 items-center gap-2 border-b px-3"><span className="flex items-center gap-1 text-[9px] text-muted-foreground"><Tag className="size-3" />{lang === "en" ? "Inbox / Idea" : "收件箱 / 灵感"}</span><div className="ml-auto flex items-center gap-2 text-muted-foreground"><Sparkles className="size-3.5" /><MoreHorizontal className="size-3.5" /></div></header>
      <div className="min-h-0 flex-1 overflow-hidden p-5"><div className="mx-auto max-w-xl"><h2 className="text-lg font-semibold tracking-tight">{lang === "en" ? "A lightweight way to keep useful fragments" : "一种保留有用碎片的轻量方式"}</h2><p className="mt-2 text-[9px] text-muted-foreground">2026-08-27 · 10:24</p><p className="mt-5 text-[10px] leading-5 text-foreground/80">{lang === "en" ? "Capture first. Structure later. Let ideas arrive without interrupting the work already in progress." : "先记录，再整理。让想法自然抵达，不必打断手头正在进行的工作。零散内容会在需要时重新成为完整笔记。"}</p><div className="mt-5"><NoteGenAudioWaveform /></div></div></div>
    </section>
  )
}

export function NoteGenRecordSidebar({ lang = "cn", className }: { lang?: NoteGenReplicaLanguage; className?: string }) {
  const [createRequest, setCreateRequest] = useState(0)
  const fixture = useMemo(() => {
    const root = lang === "en" ? "Knowledge" : "知识"
    const idea = root + (lang === "en" ? "/Ideas" : "/灵感")
    const writing = idea + (lang === "en" ? "/Writing" : "/写作")
    const thoughts = idea + (lang === "en" ? "/Thoughts" : "/随想")
    const meeting = root + (lang === "en" ? "/Meetings" : "/会议")
    const design = root + (lang === "en" ? "/References/Interfaces" : "/参考资料/界面")
    return {
      root,
      tags: [{ path: lang === "en" ? "Inbox" : "收件箱", locked: true }, ...[root, idea, writing, thoughts, meeting, design].map(path => ({ path }))],
      records: [{ id: 0, tagPaths: [writing, thoughts] }, { id: 1, tagPaths: [meeting] }, { id: 2, tagPaths: [design] }],
    }
  }, [lang])
  return (
    <aside className={cn("flex h-full min-h-0 flex-col bg-sidebar", className)}>
      <NoteGenRecordHeader lang={lang} onCreateTag={() => setCreateRequest(current => current + 1)} />
      <NoteGenTagManagementReplica key={lang} lang={lang} initialTags={fixture.tags} initialRecords={fixture.records} initialSelectedPath={fixture.root} createRequest={createRequest}>
        {(filtered) => <div className="flex flex-col">{filtered.map(({ id, tagPaths }, index) => id === 0
          ? <NoteGenRecordItem key={id} lang={lang} type="text" active={index === 0} title={lang === "en" ? "A lightweight way to keep useful fragments" : "一种保留有用碎片的轻量方式"} excerpt={lang === "en" ? "Capture first, structure later…" : "先记录，再整理，让想法自然抵达……"} tags={tagPaths.map(path => path.slice(path.lastIndexOf("/") + 1))} />
          : id === 1 ? <NoteGenRecordItem key={id} lang={lang} type="audio" active={index === 0} title={lang === "en" ? "Product meeting notes" : "产品会议速记"} excerpt={lang === "en" ? "Keep the search term and scroll position when going back." : "从笔记返回时，保留关键词和列表位置。"} time="09:48" tags={tagPaths.map(path => path.slice(path.lastIndexOf("/") + 1))} />
          : <NoteGenRecordItem key={id} lang={lang} type="image" active={index === 0} title={lang === "en" ? "Interface references" : "界面参考"} excerpt={lang === "en" ? "3 images" : "3 张图片"} time={lang === "en" ? "Yesterday" : "昨天"} tags={tagPaths.map(path => path.slice(path.lastIndexOf("/") + 1))} />)}</div>}
      </NoteGenTagManagementReplica>
    </aside>
  )
}

export function NoteGenRecordWorkspace({ lang = "cn" }: { lang?: NoteGenReplicaLanguage }) {
  return <div className="grid h-full min-h-0 grid-cols-[38%_62%]"><NoteGenRecordSidebar lang={lang} className="border-r" /><NoteGenRecordDetail lang={lang} /></div>
}
