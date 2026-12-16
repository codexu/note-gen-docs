"use client"

import { useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { conversationExamples, NoteGenConversationHistory } from "./conversation-history-replica"
import { ChevronDown, Copy, FileText, History, MessageSquareDashed, MessageSquarePlus, ToolCase, Volume2, X } from "lucide-react"
import type { NoteGenReplicaLanguage } from "./types"
import { cn } from "@/lib/utils"
import { Button } from "./model-settings/ui/button"
import { NoteGenAgentComposer, type NoteGenComposerProps } from "./chat-composer-replica"
import { NoteGenExecutionTimeline, type NoteGenTimelineProps } from "./chat-timeline-replica"
import { NoteGenApprovalPanel, type NoteGenApprovalProps } from "./chat-interaction-replica"
import { NoteGenAgentMessageActions, NoteGenAssistantMessage, type NoteGenMessageActionsProps } from "./message-actions-replica"
export { NoteGenAgentMessageActions, NoteGenAssistantMessage } from "./message-actions-replica"
export type { NoteGenMessageActionsProps } from "./message-actions-replica"
import { NoteGenChatResponse, type NoteGenChatResponseProps } from "./chat-response-replica"

export { NoteGenAgentComposer } from "./chat-composer-replica"
export { NoteGenExecutionTimeline, NoteGenToolCall } from "./chat-timeline-replica"

export function NoteGenAgentHeader({ lang = "cn", title, onHistory }: { lang?: NoteGenReplicaLanguage; title?: string; count?: number; onHistory?: (trigger: HTMLElement) => void }) {
  const label = title ?? (lang === "en" ? "Conversation history" : "历史对话")
  return (
    <header className="flex h-12 w-full shrink-0 items-center justify-between gap-2 border-b px-2 text-sm">
      <button type="button" className="flex h-8 min-w-0 items-center gap-1.5 rounded-lg px-2 font-medium enabled:hover:bg-muted" disabled={!onHistory} onClick={e => onHistory?.(e.currentTarget)} title={label} aria-label={lang === "en" ? "Conversation history" : "历史对话"}>
        <History className="size-4 shrink-0 text-muted-foreground" />
        <span className="truncate">{label}</span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
      </button>
      <div className="flex shrink-0 items-center gap-1">
        <Button type="button" variant="ghost" size="icon" aria-label={lang === "en" ? "Temporary conversation" : "临时对话"}><MessageSquareDashed /></Button>
        <Button type="button" variant="ghost" size="icon" aria-label={lang === "en" ? "New conversation" : "新建对话"}><MessageSquarePlus /></Button>
      </div>
    </header>
  )
}

export function NoteGenAgentMessage({ role, children, time = "10:28" }: { role: "user" | "assistant"; children: ReactNode; time?: string }) {
  if (role === "user") {
    return (
      <div className="flex w-full min-w-0 justify-end">
        <div className="group/user-message flex min-w-0 max-w-[85%] flex-col items-end gap-1">
          <div tabIndex={0} className="min-w-0 max-w-full rounded-2xl bg-foreground px-4 py-3 text-sm leading-6 wrap-break-word text-background">
            {children}
          </div>
          <div className="flex min-h-6 flex-wrap items-center justify-end gap-0.5 text-xs text-muted-foreground opacity-0 transition-opacity group-hover/user-message:opacity-100 group-focus-within/user-message:opacity-100 motion-reduce:transition-none">
            <span className="px-1">{time}</span>
            {[Copy, Volume2, X].map((Icon, index) => <span key={index} className="grid size-6 place-items-center"><Icon className="size-3.5" /></span>)}
          </div>
        </div>
      </div>
    )
  }
  return <div className="group/assistant-message flex min-w-0 flex-col gap-1"><div className="w-full min-w-0 text-sm leading-6">{children}</div><span className="text-xs text-muted-foreground">{time}</span></div>
}

export function NoteGenThinkingBlock({ lang = "cn" }: { lang?: NoteGenReplicaLanguage }) {
  return <NoteGenExecutionTimeline lang={lang} defaultOpen expandedEvents={{ thinking: true }} events={[{ id: "thinking", kind: "thought", title: lang === "en" ? "Thinking" : "思考过程", status: "done", output: lang === "en" ? "Compare the notes, find repeated ideas, and keep the references." : "对比选中的笔记，识别重复观点，并保留原始引用。" }]} />
}

export function NoteGenAgentApproval({ lang = "cn", ...props }: NoteGenApprovalProps) {
  return <NoteGenApprovalPanel lang={lang} summary="notes/product/design.md" fields={[{ label: lang === "en" ? "File path" : "文件路径", value: "notes/product/design.md" }]} {...props} />
}

/** Retained compatibility export; model selection now lives in the shared tools panel. */
export function NoteGenAgentModelControl({ lang = "cn" }: { lang?: NoteGenReplicaLanguage }) {
  return <span className="flex size-8 items-center justify-center text-muted-foreground" role="img" aria-label={lang === "en" ? "Tools" : "工具"}><ToolCase className="size-4" /></span>
}

export function NoteGenContextTray({ lang = "cn" }: { lang?: NoteGenReplicaLanguage }) {
  return <div className="flex items-center gap-1.5 p-1 text-xs text-muted-foreground"><FileText className="size-3.5" /><span>design.md</span><span>· {lang === "en" ? "Product notes" : "产品笔记"}</span></div>
}

export type NoteGenAgentPanelProps = {
  lang?: NoteGenReplicaLanguage
  className?: string
  title?: string
  count?: number
  question?: ReactNode
  emptyState?: ReactNode
  messageOverlay?: ReactNode
  /** Let a demo expose the response controls without activating the surrounding chat. */
  answerOnlyInteractive?: boolean
  answer?: ReactNode
  messageActions?: NoteGenMessageActionsProps
  response?: NoteGenChatResponseProps
  timeline?: NoteGenTimelineProps | false
  composer?: NoteGenComposerProps
}
export function NoteGenAgentPanel({ lang = "cn", className, title, count = 1, question, emptyState, messageOverlay, answerOnlyInteractive, answer, response, timeline, composer, messageActions }: NoteGenAgentPanelProps) {
  const [historyRoot, setHistoryRoot] = useState<HTMLElement | null>(null)
  const [conversations, setConversations] = useState(() => conversationExamples(lang === "en"))
  const [selectedId, setSelected] = useState<string>()
  const selected = conversations.find(item => item.id === selectedId)
  const chrome = (node: ReactNode) => answerOnlyInteractive ? <section inert className="contents">{node}</section> : node
  return <aside data-notegen-chat-boundary className={cn("relative flex h-full min-h-0 min-w-0 flex-col bg-background text-sm", className)}>
    {chrome(<NoteGenAgentHeader lang={lang} title={selected?.title ?? title} count={count}
      onHistory={trigger => setHistoryRoot(trigger.closest<HTMLElement>('[data-notegen-replica="frame"]') ?? trigger.closest("aside"))} />)}
    {historyRoot && createPortal(
      <div className="absolute inset-0 z-40 grid place-items-center bg-black/20 p-3 [grid-template-rows:minmax(0,1fr)]"
        onKeyDown={e => { if (e.key === "Escape" && !e.defaultPrevented) setHistoryRoot(null) }}
        onClick={e => { if (e.target === e.currentTarget) setHistoryRoot(null) }}>
        <NoteGenConversationHistory lang={lang} onClose={() => setHistoryRoot(null)}
          conversations={conversations} initialId={selected?.id} onChange={setConversations}
          onOpen={item => { setSelected(item.id); setHistoryRoot(null) }} />
      </div>, historyRoot)}
    {selected ? <div className="min-h-0 flex-1 overflow-auto p-4">
      <NoteGenAgentMessage role="user">{selected.title}</NoteGenAgentMessage>
      <p className="mt-4 leading-6">{selected.preview}</p>
      <Button variant="ghost" size="sm" className="mt-4" onClick={() => setSelected(undefined)}>{lang === "en" ? "Back to current chat" : "返回当前对话"}</Button>
    </div> : (
    <div className="relative flex min-h-0 flex-1 flex-col gap-3 overflow-x-hidden overflow-y-auto p-4">
      {messageOverlay && <div className="absolute inset-0 z-10 bg-background p-4">{messageOverlay}</div>}
      {question === null && answer === null && emptyState}
      {question !== null && chrome(<NoteGenAgentMessage role="user">{question ?? (lang === "en" ? "Turn these fragments into a short design note." : "把这些碎片整理成一篇简短的设计说明。")}</NoteGenAgentMessage>)}
      {answer !== null && <NoteGenAssistantMessage platform={messageActions?.platform}>
        {timeline !== false && <NoteGenExecutionTimeline lang={lang} hasFinalResponse={response ? response.state !== "preview" && !response.streaming : undefined} {...timeline} />}
        <div className="mt-3 leading-6">{response ? <NoteGenChatResponse lang={lang} {...response} /> : answer ?? (lang === "en" ? "The notes share three principles: low interruption, progressive structure, and visible context." : "这些笔记包含三个共同原则：低打扰、渐进式结构和始终可见的上下文。")}</div>
        {!answerOnlyInteractive && !composer?.running && (response ? response.state !== "preview" && !response.streaming : answer !== "") && <NoteGenAgentMessageActions lang={lang} extra="record" content={typeof answer === "string" ? answer : undefined} {...messageActions} />}
      </NoteGenAssistantMessage>}
    </div>)}
    {chrome(<NoteGenAgentComposer lang={lang} {...composer} />)}
  </aside>
}
