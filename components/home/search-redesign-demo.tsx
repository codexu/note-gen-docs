"use client"

import { createContext, useContext } from "react"
import { cn } from "@/lib/utils"
import { NoteGenEditorSummary } from "@/components/notegen/editor-summary-replica"
import { cues, typedText, useWorkflowTime } from "./workflow-playback"
import { ArrowRight, Bot, Check, ChevronRight, Clock3, Diamond, Ellipsis, ExternalLink, FileText, Link, LoaderCircle, RectangleHorizontal, Search, Undo2 } from "lucide-react"
import type { NoteGenOutlineItem } from "@/components/notegen/outline-replica"
import type { NoteGenReplicaRecord } from "./notegen-desktop-replica"

function searchExample(lang: "cn" | "en") {
  const text = (cn: string, en: string) => lang === "en" ? en : cn
  const project = text("搜索改版", "Search redesign")
  const title = text("搜索改版需求", "Search requirements")
  const file = title + ".md"
  const sources = [text("评审纪要.md", "Review notes.md"), text("用户访谈.md", "Interviews.md")]
  const quote = text(
    "“我搜了‘周报’，翻到第八条才找到想看的笔记。退回来想看下一条，怎么又得重新搜？”",
    "“I searched for ‘weekly’ and opened the eighth result. When I went back to check the next one, I had to search all over again.”"
  )
  const transcript = [
    [text("林晓", "Alex"), quote],
    [text("访谈员", "Interviewer"), text("你当时想找哪一篇？", "Which note were you looking for?")],
    [text("林晓", "Alex"), text(
      "我在写月报，想对一下两周的进度。第八条里写着说好要改的地方，下一条里才有最后的结果。我得来回看。",
      "I was comparing two weeks for my monthly report. The eighth note had the plan. The next one had what we actually shipped. I needed both."
    )],
    [text("访谈员", "Interviewer"), text("如果返回后搜索词还在，够用吗？", "Would keeping the search term be enough?")],
    [text("林晓", "Alex"), text(
      "还得停在我刚才看的地方。这些笔记标题都叫周报，就差个日期。回到第一条，我又得挨个认一遍。",
      "I need my place in the list too. They’re all called Weekly Update, just with different dates. At the top I have to work out which one I opened."
    )],
  ]
  const records: NoteGenReplicaRecord[] = [
    {
      kind: "audio", type: text("录音", "Recording"), time: "10:42",
      title: text("访谈 · 返回后得重新搜", "Interview · Lost results"),
      content: quote,
    },
    {
      kind: "link", type: text("链接", "Link"), time: "10:16",
      title: text("看完一篇周报，能回到刚才的位置吗？", "Can I go back to where I left off?"),
      content: text("我在「工作」里搜周报，点开第 8 条看完，返回就跳到第一条。想接着读 6 月 7 日那篇，又得往下翻。", "I opened result 8 while looking up weekly reports in Work. Back took me to the top. To read June 7 next, I had to scroll all over again."),
    },
    {
      kind: "text", type: text("文本", "Text"), time: "09:40",
      title: text("评审会速记", "Review decisions"),
      content: text("返回时保留关键词、筛选和位置。换词保留筛选，清空时重置列表。", "Restore query, filters and position. Keep filters on a new query. Reset on clear."),
    },
    {
      kind: "image", type: text("图片", "Image"), time: text("昨天", "Yesterday"),
      title: text("搜索页截图", "Search screenshot"),
      content: text("从笔记返回，搜索框已清空", "Empty search box after going back"),
    },
    {
      kind: "text", type: text("文本", "Text"), time: text("昨天", "Yesterday"),
      title: text("复现步骤 · 连续查看两篇笔记", "Reproduction · Compare two notes"),
      content: text("打开第 8 条，返回后再找第 9 条，记录需要重复的操作。", "Open result 8, go back and find result 9. Note the repeated steps."),
    },
    {
      kind: "audio", type: text("录音", "Recording"), time: text("昨天", "Yesterday"),
      title: text("设计走查 · 换词搜索", "Design review · New queries"),
      content: text("换关键词时从头显示，否则会错过最相关的结果。", "Start a fresh query at the top so the best matches are visible."),
    },
  ]
  const canvases = [
    text("新版搜索流程", "New search flow"), text("原搜索流程", "Old search flow"),
    text("反馈分类", "Feedback map"), text("评审待办", "Review tasks"),
  ]
  const flow = {
    prompt: text("根据评审纪要，画出打开第 8 条笔记，再返回搜索结果的流程。", "Use the review notes to map opening result 8 and returning to search."),
    generating: text("Agent 正在生成流程图", "Agent is creating the flowchart"),
    generated: text("已生成搜索流程。返回时保留搜索词和列表位置，接着浏览第 9 条。", "The flowchart is ready. Returning keeps the query and position so the reader can continue with result 9."),
    tool: text("创建完整画布图表", "Create canvas diagram"),
    shapeTitle: text("选择连接图形", "Choose connected shape"),
    shapeHint: text("创建图形并自动连接到当前节点。", "Create a shape and connect it to the current node."),
    shapes: [text("处理步骤", "Process"), text("判断条件", "Decision")],
    query: text("周报", "Weekly"),
    nextQuery: text("会议", "Meeting"),
    results: [text("周报 · 06.21", "Weekly · Jun 21"), text("周报 · 06.14", "Weekly · Jun 14"), text("周报 · 06.07", "Weekly · Jun 7")],
    open: text("打开第 8 条", "Open result 8"),
    snippet: text("本周进展", "This week"),
    task: text("完成搜索页初稿", "Draft search UI"),
    decision: text("返回搜索页", "Back to search"),
    branches: [
      [text("继续浏览", "Same query"), text("保留关键词和位置", "Keep query and position"), text("第 8 条", "Result 8")],
      [text("改搜其他词", "New query"), text("从首条结果开始", "Start at the top"), text("第 1 条", "Result 1")],
    ],
  }
  const post = {
    url: new URL("https://community.example.com/t/search-back/128"),
    author: text("小满 · 用户反馈 #128", "Maya · Feedback #128"),
    before: text("打开笔记前", "Before opening a note"),
    after: text("返回列表后", "After going back"),
    top: [text("周报 · 08.02", "Weekly · Aug 2"), text("周报 · 07.26", "Weekly · Jul 26"), text("周报 · 07.19", "Weekly · Jul 19")],
    byline: text("阿辰 回复", "Chris replied"),
    reply: text("我也想接着看。不过换了关键词，还是希望最相关的结果排在眼前。", "I’d like that too. But if I change the search term, I want to see the top match first."),
    followUp: text("访谈追问：只保留搜索词，够用吗？", "Ask in the interview: Is keeping the search term enough?"),
  }
  const summary = text(
    "为方便用户连续核对多篇周报，返回列表时保留搜索词、筛选条件和阅读位置。换词后保留筛选，从首条开始。清空搜索则重置列表。",
    "To help readers compare reports, restore the query, filters and position on return. A new query keeps filters but starts at the top. Clearing search resets the list."
  )
  const rules = [
    [text("操作", "Action"), text("预期结果", "Expected result")],
    [text("从笔记返回", "Go back"), text("保留搜索词、筛选条件和列表位置", "Keep the query, filters and scroll position")],
    [text("更换关键词", "New query"), text("保留筛选条件，从第一条开始显示", "Keep filters and start at the first match")],
    [text("清空搜索框", "Clear search"), text("清除本次结果和滚动位置", "Discard the result list and scroll position")],
  ]
  const sections = [
    { kind: "quote", heading: text("用户反馈", "User feedback"), lines: [quote] },
    { kind: "table", heading: text("交互规则", "Interaction rules"), lines: rules.flat() },
    {
      kind: "checklist", heading: text("验收清单", "Acceptance checklist"),
      lines: [
        text("在“工作”目录搜“周报”，打开第 8 条后返回，第 9 条仍在下方可见。", "Search for “weekly” in Work. Open result 8 and go back. Result 9 is still visible below it."),
        text("改搜“会议”，确认首条结果来自“工作”目录。", "Search for “meeting”. Check that the first result is from Work."),
        text("清空后再搜“周报”，列表从顶部开始。", "Clear the search and enter “weekly” again. The list starts at the top."),
      ],
    },
    {
      kind: "question", heading: text("下次评审", "Next review"),
      lines: [
        text("重启应用后是否恢复上次搜索？先请设计同事补一版共享设备上的使用流程，再决定是否保存搜索词。", "Should a search survive a restart? Review the shared-device flow with design before deciding whether to store queries."),
      ],
    },
  ]
  const outline: NoteGenOutlineItem[] = [
    { id: "0", title, level: 1 },
    ...sections.map(({ heading }, index) => ({ id: String(index + 1), title: heading, level: 2 as const })),
  ]
  const spoken = text("对照访谈和评审纪要，整理搜索改版需求。", "Draft the search brief from the interviews and review notes.")
  const addition = text("把没定的事单独列出来。", " Flag open questions.")
  const prompt = spoken + addition
  const events = [
    text("读取访谈录音和反馈链接", "Read the interview and feedback"),
    text("查看原搜索流程", "Check the old search flow"),
    text("对照评审纪要", "Check review decisions"),
    text("写入", "Write ") + file,
  ]
  const answer = [
    text("两条反馈指向同一个场景。用户想对照两篇周报，返回后却找不到刚才看到的地方。", "Both reports concern comparing weekly notes. Going back loses the reader’s place."),
    text("按评审结论，返回时恢复搜索词、筛选条件和位置。换词保留筛选，从头显示。清空搜索框则重置列表。", "Going back restores the query, filters and position. A new query keeps filters and starts at the top. Clearing the query resets the list."),
    text("重启后是否恢复搜索仍待确认。已把这项问题和 3 条验收用例写入《搜索改版需求》。", "Restoring a search after restart is undecided. I saved that question and three acceptance checks in the brief."),
  ]
  const answerHeadings = [text("用户遇到的问题", "What went wrong"), text("评审结论", "Agreed changes"), text("待确认", "Open question")]
  return { lang, project, title, file, sources, transcript, records, canvases, flow, post, summary, sections, outline, spoken, addition, prompt, events, answer, answerHeadings }
}

type SearchExample = ReturnType<typeof searchExample>
export const searchExamples = { cn: searchExample("cn"), en: searchExample("en") }
export const SearchDemoContext = createContext<SearchExample | null>(null)
export const useSearchDemo = () => useContext(SearchDemoContext)

export function SearchFeedbackPost({ demo, time }: { demo: SearchExample; time: number }) {
  const { post, flow, project } = demo
  const link = demo.records[1]
  const { linkEdit, linkTyped } = cues.record
  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-2 border-b bg-muted/25 px-3 text-xs text-muted-foreground">
        <Link className="size-4 text-blue-500" />{project}<ChevronRight className="size-3" />{link.type}
        <Clock3 className="ml-auto size-3.5" />{link.time}
        <ExternalLink className="ml-2 size-4" /><Ellipsis className="ml-2 size-4" />
      </header>
      <article className="min-h-0 flex-1 space-y-3 overflow-hidden px-5 py-4 text-sm leading-6">
        <div className="flex items-center gap-3 rounded-lg bg-muted/60 px-3 py-2">
          <Link className="size-4 shrink-0 text-muted-foreground" />
          <div className="min-w-0">
            <p className="font-medium">{post.url.host}</p>
            <p className="truncate text-xs text-muted-foreground">{post.url.href}</p>
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold">{link.title}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{post.author}</p>
        </div>
        <p>{link.content}</p>
        <figure className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl border bg-muted/40 p-3">
          {[flow.results, post.top].map((list, i) => (
            <div key={i} className={cn("min-w-0", i === 1 && "col-start-3 row-start-1")}>
              <div className="mb-1 text-xs font-medium text-muted-foreground">{i ? post.after : post.before}</div>
              <div className="overflow-hidden rounded-lg border bg-background text-xs shadow-sm">
                <div className="flex items-center gap-1.5 border-b px-2 py-1.5">
                  <Search className="size-3.5" />{flow.query}
                </div>
                {list.map((name, row) => (
                  <div key={name} className={cn("flex items-center gap-2 px-2 py-1 tabular-nums",
                    !i && row === 1 && "bg-blue-500/15 text-blue-700 dark:text-blue-300",
                    i === 1 && !row && "bg-amber-500/15 text-amber-800 dark:text-amber-300")}>
                    <span>{(i ? 1 : 7) + row}.</span>{name}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <ArrowRight className="col-start-2 row-start-1 mt-5 size-4 text-muted-foreground" />
        </figure>
        <blockquote className="border-l-2 pl-3">
          <strong className="mr-2 font-medium text-muted-foreground">{post.byline}</strong>{post.reply}
        </blockquote>
        <p className="min-h-6 border-t pt-3">
          <span data-workflow-target="link-note" className="inline-block h-4 w-px align-middle" />
          {typedText(post.followUp, time, linkEdit + 180, linkTyped)}
          {time >= linkEdit && time < linkTyped + 600 && <span className="border-l-2 border-current" />}
        </p>
      </article>
    </>
  )
}

export function SearchRequirements({ demo, elapsed = 5800 }: { demo: SearchExample; elapsed?: number }) {
  return <WorkflowDocument demo={demo} progress={elapsed / 5800} />
}

function WritingSummary({ lang, summary, elapsed }: { lang: "cn" | "en"; summary: string; elapsed: number }) {
  const { focus, command, summarize, stream, generated, accept } = cues.writing
  const phase = elapsed < focus ? "idle" : elapsed < summarize + 180 ? "command"
    : elapsed < generated ? "generating" : elapsed < accept + 180 ? "review" : "accepted"
  const text = phase === "idle" ? "" : phase === "command" ? typedText("/ai", elapsed, focus + 100, command)
    : elapsed < stream ? "···" : typedText(summary, elapsed, stream, generated)

  return <NoteGenEditorSummary lang={lang} text={text} phase={phase}
    highlightCommand={elapsed >= summarize - 300} highlightAccept={elapsed >= accept - 300} />
}

export function WorkflowDocument({ demo, progress = 1 }: {
  demo: Pick<SearchExample, "lang" | "title" | "summary" | "sections" | "sources">
  progress?: number
}) {
  const writing = useWorkflowTime("writing")
  const { edit, typed, check } = cues.writing
  const lines = [demo.title, demo.summary, ...demo.sections.flatMap(({ heading, lines }) => [heading, ...lines])]
  const total = lines.reduce((sum, line) => sum + line.length, 0)
  let remaining = Math.floor(total * progress)
  const visible = (line: string) => {
    const value = line.slice(0, Math.max(0, remaining))
    remaining -= line.length
    return value
  }

  return (
    <div className="text-base leading-[1.7]">
      <h1 data-note-heading="0" className="mb-[0.5em] text-[2em] leading-tight font-bold">{visible(demo.title)}</h1>
      {writing !== null ? <WritingSummary lang={demo.lang} summary={demo.summary} elapsed={writing} />
        : demo.summary && <p className="mt-3">{visible(demo.summary)}</p>}
      {demo.sections.map(({ kind, heading, lines }, index) => {
        const label = visible(heading)
        if (!label) return null
        const content = lines.map(visible)
        return (
          <section key={heading} className="mt-5">
            <h2 data-note-heading={index + 1} className="mb-[0.5em] text-[1.5em] leading-snug font-semibold">{label}</h2>
            {kind === "table" ? (
              <table className="mt-2 w-full table-fixed border-collapse text-left text-sm leading-6">
                <thead className="bg-muted/60">
                  <tr>
                    <th className="w-1/3 border px-2 py-1.5">{content[0]}</th>
                    <th className="border px-2 py-1.5">{content[1]}</th>
                  </tr>
                </thead>
                <tbody>
                  {content.map((line, i) => i > 0 && i % 2 === 0 && line ? (
                    <tr key={i}>
                      <td className="border px-2 py-1.5 align-top">{line}</td>
                      <td className="border px-2 py-1.5">{content[i + 1]}</td>
                    </tr>
                  ) : null)}
                </tbody>
              </table>
            ) : content.map((line, i) => {
              if (!line) return null
              if (kind === "quote") return <blockquote key={i} className="my-4 border-l-4 pl-4 text-muted-foreground italic">{line}</blockquote>
              if (kind === "checklist") {
                const editing = i === 1 && writing !== null
                const checked = i === 0 && writing !== null && writing >= check
                return (
                  <p key={i} className="mt-2 flex items-start gap-2">
                    <span data-workflow-target={i === 0 ? "check" : undefined}
                      className={cn("mt-1.5 grid size-3.5 shrink-0 place-items-center rounded-sm border border-muted-foreground/60",
                        checked && "border-primary bg-primary text-primary-foreground")}>
                      {checked && <Check className="size-3" />}
                    </span>
                    {editing ? (
                      <span className="grid flex-1">
                        <span className="invisible col-start-1 row-start-1" aria-hidden="true">{line}</span>
                        <span className="col-start-1 row-start-1">
                          <span data-workflow-target="edit" className="inline-block w-px" />
                          {typedText(line, writing, edit + 200, typed)}
                          {writing >= edit && writing < typed + 500 && <span className="border-l-2 border-primary" />}
                        </span>
                      </span>
                    ) : <span className={checked ? "text-muted-foreground line-through" : undefined}>{line}</span>}
                  </p>
                )
              }
              return <p key={i} className="mt-2">{line}</p>
            })}
          </section>
        )
      })}
      {progress >= 1 && <p className="mt-5 border-t pt-3 text-xs text-muted-foreground">{demo.sources.join(" · ")}</p>}
    </div>
  )
}

export function SearchFlowThumbnail() {
  const time = useWorkflowTime("canvas")
  if (time !== null && time < cues.canvas.preview) return null
  const complete = time === null || time >= cues.canvas.shape
  return (
    <svg aria-hidden="true" viewBox="0 0 120 90" className="size-full text-muted-foreground/50">
      <path d={complete ? "M48 24H72M92 37V46H60V57M26 66V57H94V66" : "M48 24H72M92 37V46H60V57H26V66"} stroke="currentColor" fill="none" />
      <g fill="currentColor">
        <rect x="6" y="11" width="42" height="26" rx="2" />
        <rect x="72" y="11" width="42" height="26" rx="2" />
        <rect x="46" y="42" width="28" height="8" rx="4" />
        <rect x="6" y="66" width="42" height="18" rx="2" />
        {complete && <rect x="72" y="66" width="42" height="18" rx="2" />}
      </g>
    </svg>
  )
}

export function SearchFlow({ demo, mobile = false }: { demo: SearchExample; mobile?: boolean }) {
  const { flow } = demo
  const time = useWorkflowTime("canvas")
  const { preview, generated, drag, drop, shape, edit, typed } = cues.canvas
  const visible = (at: number) => time === null || time >= at
  const generating = !visible(generated)
  const choosing = visible(drop) && !visible(shape)
  const dragging = visible(drag) && !visible(drop)
  const progress = time === null ? 1 : Math.max(0, Math.min(1, (time - drag) / (drop - drag)))
  const fraction = progress * progress * (3 - 2 * progress)
  const x = 50 + 27 * fraction
  const y = 62 * fraction
  const reveal = (at: number) => cn("transition-opacity duration-300 motion-reduce:transition-none", !visible(at) && "opacity-0")
  const previewNode = generating && "ring-2 ring-primary/40 border-primary"
  const previewLine = generating ? "stroke-primary stroke-2 [stroke-dasharray:6_4]" : "stroke-current"
  return (
    <div className={`absolute inset-0 grid place-items-center pr-3 ${mobile ? "pl-3" : "pl-[72px]"}`}>
      {time !== null && (
        <div className={cn("absolute top-8 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm font-medium whitespace-nowrap shadow-sm transition-opacity",
          !generating && "opacity-0")}>
          <Bot className="size-4" />
          {flow.generating}
          <LoaderCircle className="size-3.5" style={{ transform: `rotate(${time * 0.4}deg)` }} />
        </div>
      )}
      <div className={cn(mobile ? "w-full text-[10px] leading-4" : "w-full max-w-[480px] text-xs leading-5", reveal(preview))}>
        <div className="grid grid-cols-[minmax(0,1fr)_8%_minmax(0,1fr)] items-center">
          <div className={cn("overflow-hidden rounded-lg border bg-background shadow-sm", previewNode)}>
            <div className="flex items-center gap-1.5 border-b bg-muted/50 px-2 py-1 font-medium">
              <Search className="size-3" />{flow.query}
            </div>
            {flow.results.map((name, i) => (
              <div key={name} className={`flex gap-1 px-2 py-1 ${i === 1 ? "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200" : "text-muted-foreground"}`}>
                <span>{i + 7}.</span><span className="truncate">{name}</span>
              </div>
            ))}
          </div>
          <ArrowRight className="mx-auto size-4 text-muted-foreground" />
          <div className={cn("rounded-lg border bg-background shadow-sm", previewNode)}>
            <div className="flex items-center gap-1 border-b px-2 py-1 text-muted-foreground">
              <FileText className="size-3 shrink-0" />{flow.open}
            </div>
            <div className="space-y-1 p-2">
              <p className="font-semibold">{flow.results[1]}</p>
              <p>{flow.snippet}</p>
              <p className="flex items-center gap-1 text-muted-foreground"><Check className="size-3 shrink-0" />{flow.task}</p>
            </div>
          </div>
        </div>
        <svg aria-hidden="true" className={cn("h-5 w-full text-muted-foreground", previewLine)} viewBox="0 0 100 20" preserveAspectRatio="none">
          <path d="M77 0V8H50V20" fill="none" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className={cn("mx-auto flex w-fit items-center gap-1 rounded-full border bg-background px-3 py-1 font-medium shadow-sm", previewNode)}>
          <Undo2 className="size-3" />{flow.decision}
        </div>
        <div className="relative h-5">
          <svg aria-hidden="true" className={cn("size-full text-muted-foreground", previewLine)} viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d={visible(shape) ? "M50 0V9H23V20M50 9H77V20" : "M50 0V9H23V20"} fill="none" vectorEffect="non-scaling-stroke" />
          </svg>
          {(dragging || choosing) && (
            <svg aria-hidden="true" viewBox="0 0 100 62" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[62px] w-full overflow-visible">
              <path d={`M50 0 Q50 ${y} ${x} ${y}`} stroke="currentColor" strokeWidth="1.5" fill="none" vectorEffect="non-scaling-stroke" />
            </svg>
          )}
          {time !== null && visible(generated) && !visible(shape) && (
            <span data-workflow-target="connector" className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary ring-1 ring-primary"
              style={{ left: `${x}%`, top: y }} />
          )}
          {choosing && (
            <div className="absolute right-0 bottom-0 z-10 w-72 max-w-full rounded-xl border bg-background p-4 text-sm text-foreground shadow-lg">
              <p className="font-medium">{flow.shapeTitle}</p>
              <p className="mt-1 text-xs text-muted-foreground">{flow.shapeHint}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {[RectangleHorizontal, Diamond].map((Icon, i) => (
                  <div key={i} data-workflow-target={i === 0 ? "shape" : undefined} className="flex h-16 flex-col items-center justify-center gap-1 rounded-md border">
                    <Icon className="size-4" />{flow.shapes[i]}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-[8%]">
          {flow.branches.map(([title, detail, position], index) => {
            const manual = time !== null && index === 1
            const editing = manual && time >= edit && time < typed + 250
            return (
              <div key={title} data-workflow-target={manual ? "new-branch" : undefined}
                className={cn("rounded-lg border px-2 py-1.5 shadow-sm",
                  index === 0 ? "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100"
                    : "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100",
                  manual ? reveal(shape) : previewNode,
                  manual && time < typed && "ring-1 ring-primary")}>
                <p className="font-semibold">{title}</p>
                <p className="my-1 min-h-[1lh]">
                  {manual ? typedText(detail, time, edit + 120, typed) : detail}
                  {editing && <span className="border-l-2 border-current" />}
                </p>
                <p className={cn("flex items-center gap-1", manual && reveal(typed))}>
                  <Search className="size-3 shrink-0" />{index === 0 ? flow.query : flow.nextQuery} · {position}
                </p>
              </div>
            )
          })}
        </div>
      </div>
      {!mobile && visible(generated) && (
        <div className="absolute right-4 bottom-4 aspect-[4/3] h-[min(18%,150px)] border bg-background p-2 shadow-sm">
          <SearchFlowThumbnail />
        </div>
      )}
    </div>
  )
}
