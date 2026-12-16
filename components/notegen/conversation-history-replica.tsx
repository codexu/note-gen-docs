"use client"

import { useState } from "react"
import { Archive, ArchiveRestore, Check, CircleCheck, CirclePause, Clock3, Ellipsis, Loader2, Pencil, Pin, PinOff, Search, Trash2, Undo2, WandSparkles, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "./model-settings/ui/button"
import { NoteGenReplicaActionMenu } from "./replica-action-menu"
import { NoteGenReplicaDialog } from "./replica-dialog"
import type { NoteGenReplicaLanguage } from "./types"

type Scope = "history" | "scheduled" | "archive"
export type NoteGenConversation = {
  id: string
  title: string
  preview: string
  time: string
  pinned?: boolean
  archived?: boolean
  schedule?: string
  paused?: boolean
  status?: "attention" | "running" | "unread"
  queued?: number
}

export function conversationExamples(en: boolean): NoteGenConversation[] {
  return [
    { id: "approval", title: en ? "Search acceptance criteria" : "搜索改版验收清单", preview: en ? "Ready to update Search requirements.md" : "准备更新《搜索改版需求.md》中的验收清单。", time: "10:42", status: "attention" },
    { id: "summary", title: en ? "Interview review" : "整理用户访谈", preview: en ? "Comparing the interviews with the review notes." : "正在对照访谈录音和评审纪要。", time: "10:28", status: "running", queued: 1 },
    { id: "weekly", title: en ? "Weekly feedback digest" : "每周反馈汇总", preview: en ? "Three users lost their position in the results." : "有三位用户提到，返回时找不到上次浏览的位置。", time: "09:00", schedule: en ? "Mon 09:00" : "每周一 09:00", status: "unread" },
    { id: "guide", title: en ? "Interview guide" : "访谈提纲", preview: en ? "Ask about the most recent search first." : "先问用户最近一次搜索的经历。", time: "08:50", pinned: true },
    { id: "daily", title: en ? "Daily review" : "每日评审摘要", preview: en ? "No new reviews today." : "今天没有新的评审记录。", time: "08:30", schedule: en ? "Daily 08:30" : "每天 08:30", paused: true },
    { id: "draft", title: en ? "First draft" : "搜索流程初稿", preview: en ? "The draft is ready for review." : "初稿已整理，等待评审。", time: en ? "Dec 12" : "12月12日", archived: true },
  ]
}

function highlight(value: string, query: string) {
  const index = value.toLowerCase().indexOf(query.toLowerCase())
  if (!query || index < 0) return value
  return <>{value.slice(0, index)}<mark className="rounded-sm bg-amber-400/25 text-foreground">{value.slice(index, index + query.length)}</mark>{value.slice(index + query.length)}</>
}

export function NoteGenConversationHistory({ lang = "cn", initialScope = "history", conversations, initialId, onChange, onOpen, onClose }: {
  lang?: NoteGenReplicaLanguage
  initialScope?: Scope
  conversations?: NoteGenConversation[]
  initialId?: string
  onChange?: (items: NoteGenConversation[]) => void
  onOpen?: (item: NoteGenConversation) => void
  onClose?: () => void
}) {
  const en = lang === "en"
  const t = (cn: string, english: string) => en ? english : cn
  const [items, setItems] = useState(() => conversations ?? conversationExamples(en))
  const [current, setCurrent] = useState(initialId ?? items.find(item => !item.archived)?.id)
  const [scope, setScope] = useState(initialScope)
  const [search, setSearch] = useState("")
  const [undo, setUndo] = useState<string>()
  const [dialog, setDialog] = useState<{ item: NoteGenConversation; action: "rename" | "delete" }>()
  const [name, setName] = useState("")
  const query = search.trim()
  const matches = items.filter(item => [item.title, item.preview, item.schedule].some(value => value?.toLowerCase().includes(query.toLowerCase())))
  const lists = {
    history: matches.filter(item => !item.archived),
    scheduled: matches.filter(item => item.schedule && !item.archived),
    archive: matches.filter(item => item.archived),
  }
  const groups = {
    attention: t("等你处理", "Needs attention"), running: t("执行中", "Running"), unread: t("新结果", "New results"),
    pinned: t("已置顶", "Pinned"), today: t("今天", "Today"), earlier: t("更早", "Earlier"),
  }
  const group = (item: NoteGenConversation) => item.archived ? "earlier" : item.status ?? (item.pinned ? "pinned" : "today")
  const archived = items.find(item => item.id === undo && item.archived)
  function update(next: NoteGenConversation[]) {
    setItems(next)
    onChange?.(next)
  }
  function patch(id: string, changes: Partial<NoteGenConversation>) {
    update(items.map(item => item.id === id ? { ...item, ...changes } : item))
  }
  function restore(item: NoteGenConversation) {
    patch(item.id, { archived: false })
    setUndo(undefined)
    setScope("history")
  }
  const cancel = () => setDialog(undefined)
  return (
    <section data-notegen-replica="frame" className="relative mx-auto flex h-[38rem] max-h-full w-full max-w-xl flex-col overflow-hidden rounded-xl border bg-background text-sm text-foreground">
      <header className="grid gap-3 border-b px-4 pt-4 pb-1">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">{t("历史对话", "Conversation history")}</h3>
          {query && <span className="text-xs text-muted-foreground">{lists[scope].length} {t("条结果", "results")}</span>}
          {onClose && <Button variant="ghost" size="icon-xs" className="ml-auto" aria-label={t("关闭", "Close")} onClick={onClose}><X /></Button>}
        </div>
        <label className="flex h-9 items-center gap-2 rounded-lg border px-3 text-muted-foreground focus-within:ring-2 focus-within:ring-ring/30">
          <Search className="size-4" />
          <input className="min-w-0 flex-1 text-foreground outline-none" type="search" placeholder={t("搜索对话", "Search conversations")} value={search} onChange={event => setSearch(event.target.value)} />
        </label>
        <div className="flex gap-3">
          {(["history", "scheduled", "archive"] as const).map(key => (
            <button key={key} type="button" aria-pressed={scope === key} onClick={() => { setScope(key); setUndo(undefined) }}
              className="flex items-center gap-1.5 border-b-2 border-transparent px-1 py-2 font-medium text-muted-foreground aria-pressed:border-primary aria-pressed:text-foreground">
              {key === "scheduled" ? <Clock3 className="size-3.5" /> : key === "archive" && <Archive className="size-3.5" />}
              {{ history: t("对话", "Chats"), scheduled: t("任务", "Tasks"), archive: t("已归档", "Archived") }[key]}
              <span className="text-xs text-muted-foreground">{lists[key].length}</span>
              {lists[key].some(item => item.status === "unread") && <span className="size-1.5 rounded-full bg-blue-500" />}
            </button>
          ))}
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-1 pb-2">
        {!lists[scope].length && <p className="py-16 text-center text-muted-foreground">{query ? t("没有匹配的对话", "No matches") : scope === "archive" ? t("暂无已归档对话", "No archived chats") : scope === "scheduled" ? t("还没有任务", "No tasks yet") : t("暂无历史对话", "No conversations yet")}</p>}
        {Object.entries(groups).map(([key, label]) => {
          const rows = lists[scope].filter(item => group(item) === key)
          if (!rows.length) return null
          return <div key={key}>
            <h4 className="flex items-center gap-1.5 px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground">{key === "pinned" && <Pin className="size-3" />}{label}</h4>
            {rows.map(item => {
              const selected = !item.archived && current === item.id
              const busy = item.status === "running" || item.status === "attention"
              return <div key={item.id} className={cn("flex items-center rounded-lg pr-1 hover:bg-accent focus-within:bg-accent", selected && "bg-primary/5")}>
                <button type="button" className="grid min-w-0 flex-1 gap-1 px-3 py-2.5 text-left" aria-current={selected || undefined}
                  onClick={() => {
                    setCurrent(item.id)
                    if (item.status === "unread") patch(item.id, { status: undefined })
                    onOpen?.(item)
                  }}>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-medium">{highlight(item.title, query)}</span>
                    {selected && <span className="flex items-center gap-1 text-xs text-muted-foreground"><Check className="size-3.5" />{t("当前", "Current")}</span>}
                    {item.schedule && <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Clock3 className="size-3.5" />{item.paused ? t("已暂停", "Paused") : item.schedule}</span>}
                    {item.status && <span className="ml-auto flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                      {item.status === "attention" ? <><CirclePause className="size-3.5" />{t("待确认", "Awaiting approval")}</> : item.status === "running" ? <><Loader2 className="size-3.5 motion-safe:animate-spin" />{groups.running}</> : <><CircleCheck className="size-3.5" />{t("已完成", "Completed")}</>}
                      {item.queued ? " · " + t("排队 ", "Queued ") + item.queued : null}
                    </span>}
                  </span>
                  <span className="flex gap-3 text-xs leading-4 text-muted-foreground"><span className="min-w-0 flex-1 truncate">{highlight(item.preview, query)}</span><time>{item.time}</time></span>
                </button>
                <NoteGenReplicaActionMenu title={t("管理对话", "Manage chat") + " " + item.title} trigger={<span className="grid size-7 place-items-center text-muted-foreground"><Ellipsis className="size-4" /></span>}
                  items={item.archived ? [
                    { id: "restore", icon: <ArchiveRestore />, label: t("恢复", "Restore"), onSelect: () => restore(item) },
                    { id: "delete", icon: <Trash2 />, label: t("永久删除", "Delete permanently"), disabled: busy, onSelect: () => setDialog({ item, action: "delete" }) },
                  ] : [
                    { id: "pin", icon: item.pinned ? <PinOff /> : <Pin />, label: item.pinned ? t("取消置顶", "Unpin") : t("置顶", "Pin"), onSelect: () => patch(item.id, { pinned: !item.pinned }) },
                    { id: "rename", icon: <Pencil />, label: t("重命名对话", "Rename chat"), onSelect: () => { setName(item.title); setDialog({ item, action: "rename" }) } },
                    { id: "archive", icon: <Archive />, label: t("归档", "Archive"), onSelect: () => { patch(item.id, { archived: true, paused: !!item.schedule }); setUndo(item.id) } },
                  ]} />
              </div>
            })}
          </div>
        })}
      </div>
      {archived && <footer className="flex items-center gap-2 border-t bg-muted/40 px-4 py-2">
        <Archive className="size-4" /><span className="flex-1 truncate">{t("已归档", "Archived ")} “{archived.title}”{archived.schedule && t("并暂停关联任务", " and paused the task")}</span>
        <Button variant="ghost" size="sm" onClick={() => restore(archived)}><Undo2 />{t("撤销", "Undo")}</Button>
      </footer>}
      {dialog && <NoteGenReplicaDialog open onClose={cancel} title={dialog.action === "rename" ? t("重命名对话", "Rename chat") : t("永久删除对话", "Permanently delete") + " “" + dialog.item.title + "”?"}
        footer={<><Button variant="outline" onClick={cancel}>{t("取消", "Cancel")}</Button>
          {dialog.action === "rename" ? <Button disabled={!name.trim()} onClick={() => { patch(dialog.item.id, { title: name.trim() }); cancel() }}>{t("保存", "Save")}</Button>
            : <Button variant="destructive" onClick={() => { update(items.filter(item => item.id !== dialog.item.id)); cancel() }}>{t("永久删除", "Delete permanently")}</Button>}</>}>
        {dialog.action === "rename" ? <div className="flex gap-2"><input aria-label={t("标题", "Title")} className="min-w-0 flex-1 rounded-lg border px-2" value={name} onChange={e => setName(e.target.value)} />
          <Button variant="outline" onClick={() => setName(dialog.item.preview.slice(0, 24))}><WandSparkles />{t("AI 拟标题", "Suggest title")}</Button></div>
          : <p>{t("此对话、全部消息和关联任务将永久删除，无法恢复。已保存的笔记会保留。", "This permanently deletes the chat, its messages and linked task. Saved notes are kept.")}</p>}
      </NoteGenReplicaDialog>}
    </section>
  )
}
