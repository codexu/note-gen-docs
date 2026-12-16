"use client"

import { CalendarClock, ChartNoAxesColumn, Search, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { NoteGenConversationSchedule } from "@/components/notegen/conversation-schedule-replica"
import { NoteGenKnowledgeSources } from "@/components/notegen/knowledge-replica"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { SearchReport } from "./search-report"

function AgentExample({ icon: Icon, label, children }: {
  icon: LucideIcon
  label: string
  children: ReactNode
}) {
  return (
    <article className="home-agent flex min-w-0">
      <Card data-notegen-desktop="" className="min-w-0 flex-1 gap-0 py-0">
        <CardHeader className="gap-0 px-4 py-4">
          <CardTitle>
            <h3 className="flex items-center gap-2">
              <Icon className="size-4 text-muted-foreground" aria-hidden />
              {label}
            </h3>
          </CardTitle>
        </CardHeader>
        <Separator />
        <CardContent className="home-agent-result min-w-0 p-4 text-sm leading-6">
          {children}
        </CardContent>
      </Card>
    </article>
  )
}

export function AgentExamples({ lang }: { lang: "cn" | "en" }) {
  const t = (cn: string, en: string) => lang === "en" ? en : cn
  return (
    <div className="home-rule home-columns home-grid-panel grid lg:grid-cols-3">
      <AgentExample icon={Search} label={t("查找资料", "Find sources")}>
        <div className="flex flex-col gap-3">
          <h4 className="font-semibold">{t("返回搜索结果时，用户希望保留什么？", "What should the search page remember?")}</h4>
          <p>{t("林晓在对照两篇周报。看完第 8 条返回时，列表跳回顶部，她得重新找第 9 条。", "Alex was comparing two reports. After reading result 8, she had to scroll down from the top to find result 9.")}</p>
          <blockquote className="border-l-2 pl-3 text-muted-foreground">
            {t("“这些笔记标题都叫周报，就差个日期。回到第一条，我又得挨个认一遍。”", "“They’re all called Weekly Update, just with different dates. At the top I have to work out which one I opened.”")}
          </blockquote>
          <p>{t("评审决定，返回时恢复搜索词、筛选条件和列表位置。换关键词时才从头显示。", "The team agreed to restore the query, filters and scroll position. A new query starts at the top.")}</p>
          <div inert className="border-t pt-2">
            <NoteGenKnowledgeSources lang={lang} expanded sources={[
              { type: "record", title: t("访谈 · 返回后得重新搜", "Interview · Lost results"), content: "" },
              { type: "record", title: t("社区反馈 #128 · 列表跳回顶部", "Feedback #128 · Lost position"), content: "" },
              { type: "article", title: t("评审纪要.md", "Review notes.md"), content: "" },
            ]} />
          </div>
        </div>
      </AgentExample>

      <AgentExample icon={ChartNoAxesColumn} label={t("数据看板", "Visual reports")}>
        <SearchReport lang={lang} />
      </AgentExample>

      <AgentExample icon={CalendarClock} label={t("定时任务", "Scheduled tasks")}>
        <NoteGenConversationSchedule lang={lang} initialState="scheduled-result" />
      </AgentExample>
    </div>
  )
}
