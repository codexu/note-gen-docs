"use client"

import { useState } from "react"
import { ArrowLeft, BookOpen, ChevronRight, CircleAlert, CircleCheck, Clock3, FileText, ListOrdered, Maximize, Minus, Pause, Play, Plus, Settings2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "./model-settings/ui/button"
import type { NoteGenReplicaLanguage } from "./types"

export function NoteGenWikiWorkspace({ lang = "cn", initialState = "complete", onClose }: {
  lang?: NoteGenReplicaLanguage
  initialState?: "complete" | "paused" | "issues" | "topic"
  onClose?: () => void
}) {
  const en = lang === "en"
  const t = (cn: string, english: string) => en ? english : cn
  const [paused, setPaused] = useState(initialState === "paused")
  const [issues, setIssues] = useState(initialState === "issues" ? [4, 6] : [])
  const [panel, setPanel] = useState<"issues" | "settings" | null>(null)
  const [filter, setFilter] = useState(-1)
  const [zoom, setZoom] = useState(1)
  const [trail, setTrail] = useState<number[]>(initialState === "topic" ? [0] : [])
  const [reading, setReading] = useState(false)
  const nodes = [
    { x: 30, y: 36, title: t("搜索体验", "Search UX"), body: t("用户需要在浏览多条结果时保留搜索上下文。", "Readers need to keep their place while browsing results.") },
    { x: 67, y: 37, title: t("筛选条件", "Search filters"), body: t("更换关键词后保留目录筛选，清空搜索时重置。", "Keep folder filters when the query changes. Reset them when search is cleared.") },
    { x: 48, y: 69, title: t("返回导航", "Back navigation"), body: t("从笔记返回时，列表应恢复到原来的滚动位置。", "Restore the list position when returning from a note.") },
    { x: 16, y: 13, title: t("访谈记录", "Interviews"), body: t("第八条是计划，第九条是结果，用户需要来回核对。", "Readers compare the plan in result eight with the outcome in result nine.") },
    { x: 48, y: 12, title: t("评审纪要", "Review notes"), body: t("第一版优先解决返回后的状态恢复。", "Preserving state on return is the first priority.") },
    { x: 85, y: 20, title: t("筛选规则", "Filter rules"), body: t("目录筛选支持连续查询。", "Folder filters persist across consecutive queries.") },
    { x: 82, y: 63, title: t("验收清单", "Acceptance"), body: t("确认搜索词、目录和列表位置。", "Verify the query, folder and scroll position.") },
    { x: 15, y: 64, title: t("原型反馈", "Prototype"), body: t("返回时列表跳到顶部，影响连续阅读。", "Returning to the top interrupts reading.") },
    { x: 30, y: 86, title: t("回归用例", "Regression"), body: t("清空后再搜，列表应从顶部开始。", "After clearing the query, start the next search at the top.") },
  ]
  const edges = [[0,3],[0,4],[0,7],[1,4],[1,5],[1,6],[2,6],[2,7],[2,8]].filter(([from]) => filter === -1 || filter === from)
  const visible = new Set(edges.flat())
  const active = trail.at(-1)
  const selected = active === undefined ? undefined : nodes[active]
  const related = edges.filter(pair => active !== undefined && pair.includes(active)).flat().filter(i => i !== active)
  const state = paused ? t("整理已暂停", "Paused") : issues.length ? t(issues.length + " 项任务需要处理", issues.length + " tasks need attention") : t("已完成整理", "Up to date")
  function retry(ids: number[]) {
    setIssues(items => items.filter(i => !ids.includes(i)))
    setPaused(false)
    if (ids.length === issues.length) setPanel(null)
  }
  function close() { setTrail([]); setReading(false) }
  function reset() { close(); setZoom(1); setFilter(-1) }
  return <div className="@container flex h-full min-h-0 min-w-0 flex-col gap-4 overflow-y-auto bg-background p-4 text-sm text-foreground" onKeyDown={e => { if (e.key === "Escape") close() }}>
    <header className="flex items-center gap-3">
      <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight"><BookOpen className="size-5" />{t("Wiki 知识空间", "Wiki workspace")}</h2>
      <span className="text-xs text-muted-foreground">{t("仅本地", "Local only")}</span>
      {onClose && <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label={t("关闭", "Close")} onClick={onClose}><X /></Button>}
    </header>
    <section className="shrink-0 rounded-xl border bg-muted/30">
      <div className="flex flex-wrap items-center gap-2 p-2.5">
        <span className={cn("grid size-9 place-items-center rounded-full [&>svg]:size-5", paused ? "bg-amber-500/10 text-amber-600" : issues.length ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-600")}>
          {paused ? <Pause /> : issues.length ? <CircleAlert /> : <CircleCheck />}
        </span>
        <span role="status" className="min-w-16 flex-1 truncate font-medium">{state}</span>
        <div className="ml-auto flex gap-0.5">
          <Button size="sm" variant="ghost" onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}{paused ? t("恢复", "Resume") : t("暂停", "Pause")}</Button>
          <Button size="sm" variant="ghost" disabled><ListOrdered />{t("队列", "Queue")} 0</Button>
          {!!issues.length && <Button size="sm" variant="ghost" aria-expanded={panel === "issues"} className={issues.length ? "text-destructive" : ""} onClick={() => setPanel(panel === "issues" ? null : "issues")}><CircleAlert />{t("异常", "Issues")} {issues.length}</Button>}
          <Button size="sm" variant="ghost" aria-expanded={panel === "settings"} onClick={() => setPanel(panel === "settings" ? null : "settings")}><Settings2 />{t("维护设置", "Settings")}</Button>
        </div>
      </div>
      {panel === "issues" && <div className="grid gap-2 border-t p-3">
        <div className="flex items-center justify-between font-medium">{issues.length ? t("需要处理", "Needs attention") : t("暂无需要处理的问题", "No issues")}
          {!!issues.length && <Button variant="outline" size="sm" onClick={() => retry(issues)}>{t("全部重试", "Retry all")}</Button>}</div>
        {issues.map(id => <div key={id} className="flex items-center gap-2"><FileText className="size-4" />{nodes[id].title}.md<span className="text-xs text-muted-foreground">{t("读取超时", "Timed out")}</span>
          <Button variant="ghost" size="sm" className="ml-auto" onClick={() => retry([id])}>{t("重试", "Retry")}</Button></div>)}
      </div>}
      {panel === "settings" && <div className="flex flex-wrap items-center gap-3 border-t p-3"><Clock3 className="size-4" />{t("自动维护", "Automatic maintenance")}
        <span className="text-xs text-muted-foreground">{t("资料变化后会增量更新。手动编辑过的笔记会保留。", "Updates changed sources and preserves manual edits.")}</span>
        <Button variant="outline" size="sm" onClick={() => setPaused(!paused)}>{paused ? t("恢复整理", "Resume") : t("暂停整理", "Pause")}</Button></div>}
    </section>
    <section className="@container/graph relative flex min-h-72 flex-1 flex-col overflow-hidden rounded-xl border">
      <header className="flex flex-wrap items-center gap-3 border-b px-3 py-2.5 text-xs text-muted-foreground">
        <h3 className="text-sm font-semibold text-foreground">{t("知识图谱", "Knowledge graph")}</h3>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-blue-500" />{t("主题", "Topics")} {filter === -1 ? 3 : 1}</span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-muted-foreground" />{t("来源", "Sources")} {visible.size - (filter === -1 ? 3 : 1)}</span>
        <span>{edges.length} {t("条关联", "links")}</span>
        <select aria-label={t("选择主题", "Choose topic")} className="ml-auto h-8 rounded-lg border bg-background px-2 text-foreground" value={filter} onChange={e => { close(); setFilter(Number(e.target.value)); setZoom(1) }}>
          <option value="-1">{t("全部主题", "All topics")}</option>{nodes.slice(0, 3).map((node, i) => <option key={i} value={i}>{node.title}</option>)}
        </select>
      </header>
      <div className="relative flex min-h-0 flex-1">
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div className="absolute inset-0 bottom-9 overflow-auto">
            <div className="relative min-h-full min-w-full origin-center" style={{ width: zoom * 100 + "%", height: zoom * 100 + "%", transform: zoom < 1 ? "scale(" + zoom + ")" : undefined }}>
              <svg className="absolute inset-0 size-full" aria-hidden="true">
                {edges.map(([a,b]) => <line key={a + "-" + b} x1={nodes[a].x + "%"} y1={nodes[a].y + "%"} x2={nodes[b].x + "%"} y2={nodes[b].y + "%"} className={active === a || active === b ? "stroke-blue-500" : "stroke-muted-foreground/35"} />)}
              </svg>
              {nodes.map((node, i) => visible.has(i) && <button key={i} type="button" title={node.title} aria-pressed={active === i} onClick={() => { setTrail([...trail, i]); setReading(false) }}
                className="absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full hover:bg-muted" style={{ left: node.x + "%", top: node.y + "%" }}>
                <span className={cn("rounded-full ring-background", i < 3 ? "size-4 bg-blue-500" : "size-2.5 bg-muted-foreground", active === i && "ring-2 outline-2 outline-offset-2 outline-blue-400")} />
                <span className="absolute top-7 max-w-28 truncate rounded bg-background/90 px-1 text-xs whitespace-nowrap">{node.title}</span>
              </button>)}
            </div>
          </div>
          <div className="absolute right-3 bottom-2 flex gap-0.5 rounded-lg border bg-background/95 p-0.5 shadow-xs">
            <Button size="icon-sm" variant="ghost" aria-label={t("缩小", "Zoom out")} onClick={() => setZoom(Math.max(.5, zoom / 1.25))}><Minus /></Button>
            <Button size="icon-sm" variant="ghost" aria-label={t("放大", "Zoom in")} onClick={() => setZoom(Math.min(3, zoom * 1.25))}><Plus /></Button>
            <Button size="sm" variant="ghost" onClick={reset}><Maximize />{t("返回全图", "Overview")}</Button>
          </div>
        </div>
        {selected && active !== undefined && <aside className="absolute inset-0 flex flex-col overflow-auto border-l bg-background @md/graph:static @md/graph:w-[42%] @md/graph:max-w-72">
          <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
            {trail.length > 1 && <Button variant="ghost" size="icon-sm" aria-label={t("返回上一个节点", "Previous node")} onClick={() => { setTrail(trail.slice(0, -1)); setReading(false) }}><ArrowLeft /></Button>}
            {active < 3 ? t("主题", "Topic") : t("来源", "Source")}
            <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label={t("关闭节点详情", "Close details")} onClick={close}><X /></Button>
          </div>
          <div className="space-y-2 px-4 pb-4"><h4 className="text-base font-semibold">{selected.title}{reading && ".md"}</h4>
            {!reading && <h5 className="text-xs text-muted-foreground">{t("摘要", "Summary")}</h5>}<p className="leading-relaxed">{selected.body}</p>
            {reading && <p>{t("验收时，在工作目录中搜索周报，打开第八条再返回，确认第九条仍然可见。", "To verify, search for weekly notes, open result eight and return. Result nine should still be visible.")}</p>}
          </div>
          <div className="border-t p-4"><h5 className="mb-2 font-semibold">{active < 3 ? t("引用来源", "Sources") : t("相关主题", "Topics")} ({related.length})</h5>
            {related.map(i => <Button key={i} className="w-full justify-start" variant="ghost" onClick={() => { setTrail([...trail, i]); setReading(false) }}><FileText />{nodes[i].title}<ChevronRight className="ml-auto" /></Button>)}
          </div>
          <div className="mt-auto border-t p-3"><Button size="sm" variant="outline" onClick={() => setReading(!reading)}>{reading ? t("返回", "Back") : active < 3 ? t("阅读主题", "Read topic") : t("阅读摘要", "Read summary")}</Button></div>
        </aside>}
      </div>
    </section>
  </div>
}
