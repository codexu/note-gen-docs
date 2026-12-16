"use client"

import { useState } from "react"
import { CalendarClock, ChevronDown, CirclePause, Clock3, FileText, FlaskConical, FolderOpen, Info, Pencil, Play, ShieldCheck, SkipForward, SlidersHorizontal, Trash2 } from "lucide-react"
import { Button } from "./model-settings/ui/button"
import { Switch } from "./model-settings/ui/switch"
import { NoteGenReplicaActionMenu } from "./replica-action-menu"
import { NoteGenReplicaDialog } from "./replica-dialog"
import type { NoteGenReplicaLanguage } from "./types"

const field = "h-9 min-w-0 w-full rounded-lg border bg-background px-2 text-sm text-foreground"
const label = "grid min-w-0 gap-1.5 text-xs text-muted-foreground"
const section = "flex cursor-pointer items-center gap-2 py-3 font-medium [&>svg]:size-4 [&>svg]:text-muted-foreground"
const summary = "ml-auto min-w-0 truncate text-xs font-normal text-muted-foreground"
const tokens = ["{date}", "{title}", "{YYYY}", "{MM}", "{DD}", "{HH}", "{mm}"]

function initialPlan(en: boolean) {
  return {
    frequency: "weekdays", time: "09:00", date: "2026-12-16", days: [1], hours: 6, day: 1,
    prompt: en ? "Summarize new user feedback. Group issues by feature and link to the original notes." : "汇总新增的用户反馈，按功能归类，附上原始笔记链接。",
    web: false, workspace: true, save: true, folder: en ? "Reviews" : "产品评审", fileName: "{date} {title}.md",
    template: "", model: "", notify: "new", missed: "once", stop: "", end: "",
  }
}

type Plan = ReturnType<typeof initialPlan>

function outputFile(plan: Plan, name: string, day: string, time: string) {
  const values = [day, name, day.slice(0, 4), day.slice(5, 7), day.slice(8), time.slice(0, 2), time.slice(3)]
  const file = tokens.reduce((s, token, i) => s.replaceAll(token, values[i]), plan.fileName.trim() || "{date} {title}.md")
  const path = [plan.folder.trim(), file.endsWith(".md") ? file : file + ".md"].filter(Boolean).join("/")
  return { file, path }
}

// Fixed calendar for reproducible gallery examples, independent of the browser's time zone.
const start = Date.UTC(2026, 11, 15, 8)
function nextRun(plan: Plan, skip: number) {
  if (plan.frequency === "interval") {
    if (!Number.isInteger(plan.hours) || plan.hours < 1 || plan.hours > 24) return
    return new Date(start + plan.hours * (skip + 1) * 3600000)
  }
  if (!plan.time) return
  const [hour, minute] = plan.time.split(":").map(Number)
  if (plan.frequency === "once") {
    const date = new Date(plan.date + "T" + plan.time + "Z")
    return date.getTime() > start ? date : undefined
  }
  for (let i = 0; i < 370; i++) {
    const date = new Date(start + 86400000 * i)
    date.setUTCHours(hour, minute)
    if (date.getTime() <= start) continue
    const day = date.getUTCDay()
    if (plan.frequency === "weekdays" && (day === 0 || day === 6)) continue
    if (plan.frequency === "weekly" && !plan.days.includes(day)) continue
    if (plan.frequency === "monthly" && (plan.day === -1 ? new Date(date.getTime() + 86400000).getUTCDate() !== 1 : date.getUTCDate() !== plan.day)) continue
    if (skip-- === 0) return date
  }
}

export function NoteGenConversationSchedule({ lang = "cn", initialState = "create", title, defaultSaveOpen = true }: {
  lang?: NoteGenReplicaLanguage
  defaultSaveOpen?: boolean
  initialState?: "create" | "enabled" | "paused" | "result" | "scheduled-result"
  title?: string
}) {
  const en = lang === "en"
  const t = (cn: string, english: string) => en ? english : cn
  const name = title ?? t("用户反馈汇总", "Feedback digest")
  const [plan, setPlan] = useState(() => initialPlan(en))
  const [draft, setDraft] = useState(plan)
  const [editing, setEditing] = useState(initialState === "create")
  const [exists, setExists] = useState(initialState !== "create")
  const [paused, setPaused] = useState(initialState === "paused")
  const [skip, setSkip] = useState(0)
  const [remove, setRemove] = useState(false)
  const [run, setRun] = useState<"preview" | "manual" | "scheduled" | null>(
    initialState === "scheduled-result" ? "scheduled" : initialState === "result" ? "manual" : null
  )
  const change = (changes: Partial<Plan>) => setDraft(prev => ({ ...prev, ...changes }))
  const active = editing ? draft : plan
  const date = nextRun(active, editing ? 0 : skip)?.toISOString()
  const day = date?.slice(0, 10) ?? ""
  const time = date?.slice(11, 16) ?? ""
  const valid = date && (active.frequency === "once" || !active.end || day <= active.end)
  const { file, path } = outputFile(active, name, day, time)
  const scheduled = run === "scheduled"
  const runDate = new Date(scheduled ? start - 86400000 : start).toISOString()
  const runPath = outputFile(plan, name, runDate.slice(0, 10), scheduled ? plan.time : runDate.slice(11, 16)).path
  const invalidPath = active.save && (/[/\\:*?"<>|]/.test(file) || /(^\/|(^|\/)\.\.(\/|$)|[\\:*?"<>|])/.test(active.folder))
  const frequencies = {
    once: t("仅一次", "Once"), interval: t("按小时间隔", "Hourly interval"), daily: t("每天", "Daily"),
    weekdays: t("周一至周五", "Weekdays"), weekly: t("每周", "Weekly"), monthly: t("每月", "Monthly"),
  }
  const access = [draft.web && t("联网搜索", "Web search"), draft.workspace && t("读取工作区", "Read workspace")].filter(Boolean).join(" · ")
  const next = valid ? t("下次执行 ", "Next run ") + day + " " + time : t("请设置未来的执行时间", "Choose a future time")
  function edit() { setDraft(plan); setEditing(true) }
  return <section data-notegen-replica="frame" className="relative mx-auto flex min-h-[26rem] w-full max-w-xl flex-col gap-3 rounded-xl border bg-card p-4 text-sm text-card-foreground">
    {editing ? <>
      <h3 className="flex items-center gap-2 font-medium"><CalendarClock className="size-4 text-muted-foreground" />{exists ? t("编辑任务", "Edit task") : t("创建任务", "Create task")}</h3>
      <div className="grid grid-cols-2 gap-3">
        <label className={label}>{t("执行周期", "Repeat")}<select className={field} value={draft.frequency} onChange={e => change({ frequency: e.target.value })}>
          {Object.entries(frequencies).map(([id, text]) => <option key={id} value={id}>{text}</option>)}
        </select></label>
        {draft.frequency === "interval" ? <label className={label}>{t("间隔小时数", "Hours")}<input className={field} type="number" min={1} max={24} value={draft.hours} onChange={e => change({ hours: Number(e.target.value) })} /></label>
          : <label className={label}>{t("本地时间", "Local time")}<input className={field} type="time" value={draft.time} onChange={e => change({ time: e.target.value })} /></label>}
      </div>
      {draft.frequency === "once" && <label className={label}>{t("执行日期", "Date")}<input type="date" className={field} value={draft.date} onChange={e => change({ date: e.target.value })} /></label>}
      {draft.frequency === "weekly" && <div className="grid grid-cols-7 gap-1">{[1, 2, 3, 4, 5, 6, 0].map(i => <button key={i} type="button" className="h-8 rounded-md border text-xs aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        aria-pressed={draft.days.includes(i)} onClick={() => change({ days: draft.days.includes(i) ? draft.days.filter(n => n !== i) : [...draft.days, i] })}>
        {en ? ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][i] : "周" + "日一二三四五六"[i]}</button>)}</div>}
      {draft.frequency === "monthly" && <label className={label}>{t("每月执行日", "Day of month")}<select className={field} value={draft.day} onChange={e => change({ day: Number(e.target.value) })}>
        {Array.from({ length: 31 }, (_, i) => <option key={i}>{i + 1}</option>)}<option value="-1">{t("每月最后一天", "Last day")}</option>
      </select></label>}
      <textarea aria-label={t("每次执行的指令", "Task instructions")} maxLength={32000} className="min-h-20 resize-none rounded-lg border bg-background p-3 leading-relaxed" value={draft.prompt} onChange={e => change({ prompt: e.target.value })} />
      <div className="divide-y">
        <details><summary className={section}><ShieldCheck />{t("访问权限", "Access")}<span className={summary}>{access || t("未开启", "None")}</span><ChevronDown /></summary>
          {(["web", "workspace"] as const).map(key => <div key={key} className="grid gap-1 pb-3">
            <label className="flex items-center justify-between">{key === "web" ? t("联网搜索", "Web search") : t("读取工作区", "Read workspace")}<Switch checked={draft[key]} onCheckedChange={value => change({ [key]: value })} /></label>
            {draft[key] && <p className="text-xs text-muted-foreground">{key === "web" ? t("查询会发送给搜索服务。搜索失败时不生成笔记。", "Queries go to the search service. Failed searches do not produce notes.") : t("允许只读检索笔记和记录，相关内容会发送给所选模型。", "Relevant notes and records are shared with the selected model for read-only retrieval.")}</p>}
          </div>)}
        </details>
        <details open={defaultSaveOpen}><summary className={section}><FolderOpen />{t("保存位置", "Save to")}<span className={summary}>{draft.save ? t("笔记 · ", "Note · ") + (draft.folder || t("根目录", "Root")) : t("仅在对话中", "Chat only")}</span><ChevronDown /></summary>
          <div className="grid gap-3 pb-3">
            <label className="flex items-center justify-between">{t("保存为 Markdown 笔记", "Save as a Markdown note")}<Switch checked={draft.save} onCheckedChange={save => change({ save })} /></label>
            {draft.save && <>
              <div className="grid grid-cols-2 gap-3">
                <label className={label}>{t("工作区文件夹", "Workspace folder")}<input className={field} value={draft.folder} onChange={e => change({ folder: e.target.value })} /></label>
                <label className={label}>{t("文件名", "File name")}<input className={field} value={draft.fileName} onChange={e => change({ fileName: e.target.value })} /></label>
              </div>
              <div className="flex flex-wrap gap-1">{tokens.map(token => <Button key={token} size="xs" variant="outline" className="font-mono font-normal" onClick={() => change({ fileName: draft.fileName.replace(/\.md$/, "") + token + ".md" })}>{token}</Button>)}</div>
              <p className="text-xs break-all text-muted-foreground">{invalidPath ? t("路径无效", "Invalid path") : valid && t("预计保存为 ", "Expected path ") + path + t("，同名时自动编号。", ". Duplicates are numbered.")}</p>
              <label className={label}>{t("笔记模板", "Note template")}
                <select className={field} value={draft.template} onChange={e => change({ template: e.target.value })}>
                  <option value="">{t("不使用模板", "No template")}</option>
                  <option>{t("模板/用户反馈.md", "Templates/Feedback.md")}</option>
                  <option>{t("模板/产品周报.md", "Templates/Weekly report.md")}</option>
                </select>
              </label>
              {draft.template && <p className="text-xs text-muted-foreground">{t("执行时会将模板发给所选模型，供排版参考。", "The selected model receives the template as a formatting reference.")}</p>}
            </>}
          </div>
        </details>
        <details><summary className={section}><SlidersHorizontal />{t("更多设置", "More options")}<span className={summary}>{t("模型、通知与补跑", "Model, notifications and catch-up")}</span><ChevronDown /></summary>
          <div className="grid grid-cols-2 gap-3 pb-2">
            <label className={label}>{t("对话模型", "Model")}<select className={field} value={draft.model} onChange={e => change({ model: e.target.value })}><option value="">{t("跟随主模型", "Use primary model")}</option><option>NoteGen AI</option></select></label>
            <label className={label}>{t("通知", "Notifications")}<select className={field} value={draft.notify} onChange={e => change({ notify: e.target.value })}>
              <option value="new">{t("有新内容或失败时", "New content or errors")}</option><option value="always">{t("每次执行后", "Always")}</option><option value="errors">{t("仅失败时", "Errors only")}</option><option value="silent">{t("不通知", "Off")}</option>
            </select></label>
            <label className={label}>{t("错过执行时", "Missed runs")}<select className={field} value={draft.missed} onChange={e => change({ missed: e.target.value })}>
              <option value="once">{t("补跑一次", "Catch up once")}</option><option value="skip">{t("超过 5 分钟跳过", "Skip after 5 minutes")}</option><option value="merge">{t("合并错过的时段", "Merge missed runs")}</option>
            </select></label>
            {draft.frequency !== "once" && <>
              <label className={label}>{t("结束日期", "End date")}<input className={field} type="date" value={draft.end} onChange={e => change({ end: e.target.value })} /></label>
              <label className={label}>{t("停止条件", "Stop when")}<input className={field} value={draft.stop} onChange={e => change({ stop: e.target.value })} /></label>
            </>}
          </div>
        </details>
      </div>
      <footer className="-mx-4 -mb-4 mt-auto flex flex-wrap items-center justify-between gap-2 rounded-b-xl border-t bg-muted/25 px-4 py-3">
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums" title={t("任务在本机执行，请保持 NoteGen 打开。", "Keep NoteGen open for local runs.")}>{next}<Info className="size-3.5" /></span>
        <div className="ml-auto flex gap-2"><Button size="sm" variant="ghost" onClick={() => setEditing(false)}>{t("取消", "Cancel")}</Button>
          <Button size="sm" disabled={!draft.prompt.trim() || !valid || invalidPath} onClick={() => { setPlan(draft); setExists(true); setEditing(false); setPaused(false); setRun(null); setSkip(0) }}>{t("确认启用", "Confirm and enable")}</Button>
        </div>
      </footer>
    </> : <>
      <header className="flex items-center justify-between gap-2 border-b pb-3">
        <h3 className="truncate font-medium">{name}</h3>
        {scheduled ? (
          <span className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs">
            <Clock3 className="size-3.5" />{frequencies.weekdays} {plan.time}
          </span>
        ) : exists ? <NoteGenReplicaActionMenu side="bottom" title={t("管理任务", "Manage task")} trigger={<span className="flex items-center gap-1 rounded-md border px-2 py-1 text-xs"><Clock3 className="size-3.5" />{paused ? t("已暂停", "Paused") : next}<ChevronDown className="size-3" /></span>} items={[
          { id: "edit", label: t("编辑任务", "Edit task"), icon: <Pencil />, onSelect: edit },
          { id: "run", label: t("立即执行", "Run now"), icon: <Play />, onSelect: () => setRun("manual") },
          { id: "preview", label: t("试运行", "Test run"), icon: <FlaskConical />, onSelect: () => setRun("preview") },
          { id: "pause", label: paused ? t("恢复任务", "Resume task") : t("暂停任务", "Pause task"), icon: paused ? <Play /> : <CirclePause />, onSelect: () => setPaused(!paused) },
          { id: "skip", label: t("跳过下次", "Skip next run"), icon: <SkipForward />, disabled: paused || plan.frequency === "once" || !valid, onSelect: () => setSkip(skip + 1) },
          { id: "remove", label: t("移除任务", "Remove task"), icon: <Trash2 />, onSelect: () => setRemove(true) },
        ]} /> : <Button variant="outline" size="sm" onClick={edit}><CalendarClock />{t("创建任务", "Create task")}</Button>}
      </header>
      {!scheduled && <p className="ml-auto max-w-[82%] whitespace-pre-wrap rounded-xl bg-muted px-3 py-2">{plan.prompt}</p>}
      {run && <details open>
        <summary className={section} inert={scheduled}>
          <Clock3 />
          <span className="text-xs text-muted-foreground">
            {scheduled ? t("昨天 ", "Yesterday ") + plan.time : t("今天 08:00", "Today 08:00")} · {scheduled ? t("定时执行", "Scheduled") : run === "preview" ? t("试运行", "Test run") : t("手动执行", "Manual run")}
          </span>
          <span className={summary}>{t("已完成", "Completed")}</span>
          {!scheduled && <ChevronDown />}
        </summary>
        {scheduled ? (
          <div className="space-y-3 leading-6">
            <p className="font-semibold">{t("搜索体验 · 2 条新反馈", "Search · 2 new reports")}</p>
            <div>
              <p>{t("换关键词时从头显示。阿辰希望每次发起新搜索时，先看到最相关的结果。", "Start at the top for a new query. Chris wants to see the most relevant match first.")}</p>
              <span className="text-xs text-muted-foreground">{t("来自社区反馈 #128 的回复", "Reply to community feedback #128")}</span>
            </div>
            <div>
              <p>{t("记住上次浏览的位置。读完第 8 条周报返回时，第 9 条应该还在屏幕上。", "Remember the scroll position. After reading report 8, the reader expects to see report 9 on return.")}</p>
              <span className="text-xs text-muted-foreground">{t("来自访谈记录 · 林晓", "Interview with Alex")}</span>
            </div>
          </div>
        ) : (
          <p className="leading-6">{t("搜索体验有两条新反馈。用户希望返回时保留筛选条件，并回到上次浏览的位置。", "Two new requests about search. People want to keep filters and return to the same position in the results.")}</p>
        )}
        {plan.save && run !== "preview" && <span className={`mt-3 flex items-center gap-2 break-all text-xs text-muted-foreground ${scheduled ? "border-t pt-3" : ""}`}><FileText className="size-4 shrink-0" />{runPath}</span>}
      </details>}
      <NoteGenReplicaDialog open={remove} onClose={() => setRemove(false)} title={t("移除任务", "Remove task")} footer={<><Button variant="outline" onClick={() => setRemove(false)}>{t("取消", "Cancel")}</Button><Button variant="destructive" onClick={() => { setExists(false); setRemove(false) }}>{t("移除任务", "Remove task")}</Button></>}>
        <p>{t("移除后将停止定时执行，保留已有对话和笔记。", "Scheduled runs will stop. Existing messages and notes will stay.")}</p>
      </NoteGenReplicaDialog>
    </>}
  </section>
}
