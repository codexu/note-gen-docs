import { Check, FileText, ListPlus, MessageSquarePlus, Sparkles, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { NoteGenReplicaLanguage } from "./types"

type SummaryProps = {
  lang: NoteGenReplicaLanguage
  phase: "idle" | "command" | "generating" | "review" | "accepted"
  text: string
  highlightCommand?: boolean
  highlightAccept?: boolean
}

// Desktop slash-command search and the generated-range suggestion in Tiptap.
export function NoteGenEditorSummary({ lang, phase, text, highlightCommand, highlightAccept }: SummaryProps) {
  const en = lang === "en"
  const reviewing = phase === "review"
  const commands = [
    { id: "continue", icon: Sparkles, label: en ? "Continue" : "续写", detail: en ? "AI continue writing content" : "AI 续写内容" },
    { id: "section", icon: ListPlus, label: en ? "Generate Section" : "生成章节", detail: en ? "Generate a new section from the current note" : "根据当前笔记生成一个新章节" },
    { id: "summary", icon: FileText, label: en ? "Summarize" : "总结", detail: en ? "Summarize the current note" : "总结当前笔记内容" },
    { id: "custom", icon: MessageSquarePlus, label: en ? "Custom Instruction" : "自定义指令", detail: en ? "Enter your own instruction for AI" : "输入自己的指令并让 AI 执行" },
  ]
  return (
    <div className="relative mt-3" data-notegen-replica="editor-summary">
      <p>
        <span data-workflow-target="summary-input" className="inline-block h-4 w-px align-middle" />
        <span className={cn(reviewing && "rounded-[2px] bg-primary/12 inset-shadow-[0_-2px_0] inset-shadow-primary/45 dark:bg-primary/18 dark:inset-shadow-primary/55")}>
          {text}
        </span>
        {phase === "command" && <span className="border-l-2 border-primary" />}
      </p>
      {phase === "command" && text.length > 1 && (
        <div className="absolute top-full left-0 z-20 mt-1 w-[26rem] max-w-full rounded-lg border bg-background/95 p-1 shadow-lg backdrop-blur">
          {commands.map(({ id, icon: Icon, label, detail }) => (
            <div key={id} data-workflow-target={id === "summary" ? "summarize" : undefined}
              className={cn("flex items-center gap-2 rounded-md px-2 py-1.5 text-sm", id === (highlightCommand ? "summary" : "continue") && "bg-primary/10 text-primary")}>
              <Icon className="size-4 shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">{label}<span className="text-[10px] text-muted-foreground">AI</span></div>
                <div className="truncate text-xs text-muted-foreground">{detail}</div>
              </div>
            </div>
          ))}
        </div>
      )}
      {reviewing && (
        <div className="absolute top-full right-0 z-20 mt-2 flex w-80 max-w-full items-center gap-2 rounded-xl border border-border/60 bg-background/95 px-3 py-2.5 text-sm shadow-2xl backdrop-blur-sm">
          <Sparkles className="size-4 text-primary" />
          <span className="flex-1 font-medium">{en ? "Summarize" : "总结"}</span>
          <span data-workflow-target="accept-summary" title={en ? "Accept" : "接受"} className={cn("rounded-md p-1", highlightAccept && "bg-muted")}>
            <Check className="size-4" />
          </span>
          <X className="size-4 m-1" />
        </div>
      )}
    </div>
  )
}
