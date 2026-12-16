"use client"

import { useEffect, useState } from "react"
import { Check, Cloud, Database, FolderSync, GitBranch, Server } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import appIcon from "@/public/notegen-app-icon.png"
import { SectionHeading } from "./section-heading"
import { SyncDesktop } from "./sync-desktop"
import { NoteGenMobileDock, NoteGenMobileFrame, NoteGenMobileStatusBar, NoteGenMobileWriting } from "@/components/notegen/mobile-replica"

type Language = "cn" | "en"

function example(lang: Language) {
  const t = (cn: string, en: string) => lang === "en" ? en : cn
  const files = [
    {
      title: t("搜索改版需求", "Search redesign"),
      heading: t("返回搜索结果", "Back to results"),
      body: t("从笔记返回时，保留搜索词、筛选条件和列表位置，让用户接着看下一篇。", "Keep the query, filters and scroll position so readers can pick up where they left off."),
      tasks: [t("保留「工作」目录筛选", "Keep the Work filter"), t("确认第 9 条结果仍然可见", "Check that result 9 is visible")],
      columns: [t("操作", "Action"), t("交互规则", "Expected result")],
      rows: [
        [t("返回", "Go back"), t("从离开的位置继续浏览", "Restore scroll position")],
        [t("换词", "New query"), t("保留筛选，回到首条", "Keep filters, start at top")],
        [t("清空", "Clear"), t("重置结果和位置", "Reset results and position")],
      ],
      conclusion: t("评审结论：搜索词和位置一起恢复。", "Decision: restore both query and position."),
    },
    {
      title: t("用户访谈", "User interviews"),
      heading: t("林晓 · 对照周报", "Alex · Weekly reports"),
      body: t("“我刚读到第八条，一返回就得从头找。能不能记住我刚才看到哪儿了？”", "“I was on result eight and had to start over. Can it remember where I was?”"),
      tasks: [t("整理访谈录音", "Review the recording"), t("邀请林晓试用新流程", "Invite Alex to try the new flow")],
      columns: [t("环节", "Step"), t("访谈观察", "Observation")],
      rows: [
        [t("查找", "Find"), t("多篇笔记都叫周报", "Identical titles")],
        [t("阅读", "Read"), t("对照两周的工作进度", "Compare two reports")],
        [t("返回", "Return"), t("重新确认上次读到的日期", "Find the date again")],
      ],
      conclusion: t("只保留搜索词，仍然要从头找一遍。", "Keeping the query alone is not enough."),
    },
    {
      title: t("评审纪要", "Review notes"),
      heading: t("共享设备", "Shared devices"),
      body: t("个人电脑可以保留上次搜索。在共享电脑上，退出时是否应该清空搜索记录？", "Personal devices can keep the last query. Should shared computers clear it on exit?"),
      tasks: [t("确认个人电脑上的行为", "Confirm the personal device flow"), t("补充共享电脑的退出流程", "Design sign-out for shared PCs")],
      columns: [t("负责人", "Owner"), t("评审后续", "Follow-up")],
      rows: [
        [t("林晓", "Alex"), t("补充退出流程图", "Map the sign-out flow")],
        [t("陈默", "Sam"), t("验证返回后的滚动位置", "Check scroll position")],
        [t("设计组", "Design"), t("复核两种设备的默认值", "Review device defaults")],
      ],
      conclusion: t("本次先解决返回定位，搜索历史下次评审。", "Review search history separately."),
    },
  ]
  const providers = [
    { Icon: null, name: t("官方同步", "NoteGen Sync") },
    { Icon: Server, name: t("自建服务器", "Self-hosted") },
    { Icon: GitBranch, name: t("Git 仓库", "Git repos") },
    { Icon: FolderSync, name: t("云盘文件夹", "Cloud folders") },
    { Icon: Database, name: t("S3 对象存储", "S3 storage") },
    { Icon: Cloud, name: "WebDAV" },
  ]
  return { files, providers }
}

const examples = { cn: example("cn"), en: example("en") }
type Note = ReturnType<typeof example>["files"][number]
const initial = { file: 0, provider: 0, checks: examples.cn.files.map(() => [true, false]) }

function markdown(note: Note, checks: boolean[]) {
  return [`# ${note.title}`, `## ${note.heading}`, note.body,
    note.tasks.map((task, i) => `- [${checks[i] ? "x" : " "}] ${task}`).join("\n"),
    [note.columns, ["---", "---"], ...note.rows].map(row => `| ${row.join(" | ")} |`).join("\n"),
    `> ${note.conclusion}`,
  ].join("\n\n")
}

function NoteContent({ note, checks, onToggle }: { note: Note; checks: boolean[]; onToggle?: (i: number) => void }) {
  return (
    <>
      <h4 className="text-[1.7em] leading-tight font-bold tracking-tight">{note.title}</h4>
      <p className="mt-5 text-[1.18em] font-semibold">{note.heading}</p>
      <p className="mt-2">{note.body}</p>
      <ul className="mt-4 space-y-1">
        {note.tasks.map((task, i) => {
          const checked = checks[i]
          const content = <>
            <span className={`mt-[.34em] grid size-4 shrink-0 place-items-center rounded-[5px] border ${checked ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/60"}`}>
              {checked && <Check className="size-3" />}
            </span>
            <span className={checked ? "text-muted-foreground line-through" : undefined}>{task}</span>
          </>
          return <li key={task}>{onToggle ? (
            <label className="flex cursor-pointer items-start gap-2 rounded-sm has-focus-visible:ring-2">
              <input type="checkbox" className="sr-only" checked={checked} onChange={() => onToggle(i)} />{content}
            </label>
          ) : <div className="flex items-start gap-2">{content}</div>}</li>
        })}
      </ul>
      <table className="mt-6 w-full border-collapse text-left text-sm leading-5">
        <thead className="bg-muted"><tr>{note.columns.map(label => <th key={label} className="border px-3 py-2">{label}</th>)}</tr></thead>
        <tbody>{note.rows.map(row => (
          <tr key={row[0]}>{row.map(cell => <td key={cell} className="border px-3 py-2">{cell}</td>)}</tr>
        ))}</tbody>
      </table>
      <blockquote className="mt-5 border-l-2 pl-3 text-muted-foreground">{note.conclusion}</blockquote>
    </>
  )
}

// The ends of each path line up with the centers of the six provider rows.
function Routes({ active, count, reverse = false }: { active: number; count: number; reverse?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 600" preserveAspectRatio="none" className={`sync-routes ${reverse ? "-scale-x-100" : "hidden lg:block"}`}>
      {Array.from({ length: count }, (_, i) => {
        const y = (i + 0.5) * 600 / count
        return <path key={i} d={`M0 300 H10 C65 300 35 ${y} 90 ${y} H100`} data-active={active === i} vectorEffect="non-scaling-stroke" />
      })}
    </svg>
  )
}

export function LocalSync({ lang }: { lang: Language }) {
  const t = (cn: string, en: string) => lang === "en" ? en : cn
  const { files, providers } = examples[lang]
  const [local, setLocal] = useState(initial)
  const [phone, setPhone] = useState(initial)
  const syncing = local !== phone
  const note = files[local.file]
  const checks = local.checks[local.file]
  const remote = files[phone.file]
  const syncedChecks = phone.checks[phone.file]
  const active = local.provider

  function toggleTask(index: number) {
    const next = local.checks.slice()
    next[local.file] = checks.map((checked, i) => i === index ? !checked : checked)
    setLocal({ ...local, checks: next })
  }

  useEffect(() => {
    if (!syncing) return
    const timer = window.setTimeout(() => setPhone(local), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 750)
    return () => window.clearTimeout(timer)
  }, [local, syncing])

  return (
    <>
      <SectionHeading
        title={lang === "en" ? "Local first. Sync your way." : <>本地优先，<wbr /><span className="inline-block">支持多种同步方式</span></>}
        description={t("笔记以 Markdown 文件保存在本机，无需注册，断网也能读写。", "Your notes are local Markdown files. Read and write offline without an account.")}
      />
      <div className="home-rule home-columns">
        <div className="sync-stage home-pad" data-syncing={syncing}>
          <SyncDesktop lang={lang} active={local.file} onSelect={file => setLocal({ ...local, file })}
            syncing={syncing} provider={providers[active].name} characterCount={markdown(note, checks).length}>
            <NoteContent note={note} checks={checks} onToggle={toggleTask} />
          </SyncDesktop>
          <Routes active={active} count={providers.length} />
          <div className="sync-options relative z-10 grid grid-rows-6" role="group" aria-label={t("选择同步方式", "Choose how to sync")}>
            {providers.map(({ Icon, name }, i) => (
              <Button
                key={name}
                type="button"
                variant={active === i ? "default" : "outline"}
                aria-pressed={active === i}
                onClick={() => setLocal({ ...local, provider: i })}
                className="my-auto h-12 cursor-pointer justify-start gap-2.5 px-3 text-left whitespace-normal"
              >
                {Icon ? <Icon data-icon="inline-start" /> : <Image alt="" src={appIcon} unoptimized width={20} height={20} className="rounded-md bg-background" />}
                {name}
                {i === active && <Check data-icon="inline-end" className="ml-auto" />}
              </Button>
            ))}
          </div>
          <Routes active={active} count={providers.length} reverse />
          <div className="sync-phone relative z-10" aria-hidden="true" inert>
            <NoteGenMobileFrame followTheme className="origin-top-left">
              <div className="relative flex h-full flex-col bg-background">
                <NoteGenMobileStatusBar />
                <NoteGenMobileWriting lang={lang} characterCount={markdown(remote, syncedChecks).length}>
                  <div key={phone.file} className="text-[19px] leading-8 motion-safe:animate-in motion-safe:fade-in">
                    <NoteContent note={remote} checks={syncedChecks} />
                  </div>
                </NoteGenMobileWriting>
                <NoteGenMobileDock screen="writing" lang={lang} />
              </div>
            </NoteGenMobileFrame>
          </div>
        </div>
      </div>
    </>
  )
}
