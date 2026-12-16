"use client"

import { NoteGenReplicaDialog } from "@/components/notegen/replica-dialog"
import { Button } from "@/components/notegen/model-settings/ui/button"
import { NoteGenWikiWorkspace } from "@/components/notegen/wiki-replica"
import { cues, typedText, useWorkflowTime, voiceDraft } from "./workflow-playback"
import { NoteGenAudioWaveform, NoteGenRecordItem, recordBadgeTone } from "@/components/notegen/record-replica"
import { NoteGenCanvasToolbar, NoteGenCanvasSidebar } from "@/components/notegen/canvas-replica"
import { NoteGenEditorTabs, type NoteGenEditorTabsProps } from "@/components/notegen/editor-tabs-replica"

import { memo, type ComponentProps, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import {
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  CircleX,
  Cloud,
  Clock3,
  Download,
  Database,
  EllipsisVertical,
  FilePlus,
  FilePlus2,
  FileText,
  Files,
  Filter,
  Folder,
  FolderOpen,
  FolderPlus,
  Languages,
  Link,
  MessageSquareDashed,
  MessageSquarePlus,
  Mic,
  Palette,
  LoaderCircle,
  Plus,
  Redo2,
  RefreshCw,
  ScanText,
  Search,
  Send,
  ShieldQuestion,
  Sparkles,
  Tag,
  Tags,
  ToolCase,
  Trash2,
  Type,
  Undo2,
  Wrench,
  X,
} from "lucide-react"

import { NoteGenChatEmpty } from "@/components/notegen/chat-empty-replica"
import { NoteGenAgentPanel } from "@/components/notegen/agent-replica"
import type { NoteGenComposerProps } from "@/components/notegen/chat-composer-replica"
import type { NoteGenTimelineProps, NoteGenTraceEvent } from "@/components/notegen/chat-timeline-replica"
import type { NoteGenMessageActionsProps } from "@/components/notegen/message-actions-replica"
import type { NoteGenChatResponseProps } from "@/components/notegen/chat-response-replica"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { SearchFeedbackPost, SearchFlow, SearchFlowThumbnail, SearchRequirements, useSearchDemo } from "./search-redesign-demo"
import { NoteGenMainStatusBar, type NoteGenMainStatusBarProps, type NoteGenReplicaPlatform } from "@/components/notegen/app-shell-replica"
import { NoteGenReplicaFrame, NoteGenReplicaIconButton } from "@/components/notegen/replica-primitives"
import { createNoteGenTagFixture, NoteGenTagManagementReplica } from "@/components/notegen/tag-management-replica"
import { NoteGenTagPlusIcon } from "@/components/notegen/tag-plus-icon"
import { NoteGenSettingsReplica } from "@/components/notegen/settings-replica"
import { NoteGenContextUsageIndicator, type NoteGenContextUsageProps } from "@/components/notegen/context-usage-replica"
import type { NoteGenReplicaView } from "@/components/notegen/types"
import { NoteGenWindowTitleBar, type NoteGenReplicaPanelVisibility, type NoteGenTitleBarMode } from "@/components/notegen/window-title-bar"
import { NoteGenWorkspaceSidebar, type NoteGenWorkspace } from "@/components/notegen/workspace-switcher"
import { cn } from "@/lib/utils"
import { NoteGenOutlinePanel, noteGenOutlineFixture, defaultNoteGenOutlinePreferences, type NoteGenOutlinePreferences } from "@/components/notegen/outline-replica"

export type NoteGenReplicaRecord = {
  kind: "audio" | "link" | "text" | "image"
  type: string
  title: string
  content: string
  time: string
  imageCount?: number
  tagPaths?: string[]
}

const records: NoteGenReplicaRecord[] = [
  {
    kind: "audio",
    type: "录音",
    title: "西湖边想走慢一点",
    content: "西湖边想走慢一点：曲院风荷、北山街和孤山",
    time: "刚刚",
  },
  {
    kind: "link",
    type: "链接",
    title: "法喜寺预约与开放时间",
    content: "法喜寺预约、开放时间与出行说明",
    time: "12 分钟前",
  },
  {
    kind: "text",
    type: "文本",
    title: "晚餐想吃杭帮菜",
    content: "晚餐想吃杭帮菜，记得提前订座",
    time: "09:40",
  },
  {
    kind: "image",
    type: "图片",
    title: "天目里建筑与店铺地图",
    content: "天目里建筑与店铺地图",
    time: "昨天",
  },
]

const recordsEn: NoteGenReplicaRecord[] = [
  {
    kind: "audio",
    type: "Audio",
    title: "Take it slow along the Seine",
    content: "A slow walk from Île Saint-Louis past the Louvre to the Tuileries",
    time: "Just now",
  },
  {
    kind: "link",
    type: "Link",
    title: "Musée d’Orsay reservations and hours",
    content: "Reservation, opening hours, and travel information",
    time: "12 min ago",
  },
  {
    kind: "text",
    type: "Text",
    title: "A Paris bistro for dinner",
    content: "Remember to book a table in advance",
    time: "09:40",
  },
  {
    kind: "image",
    type: "Image",
    title: "Le Marais galleries and shops map",
    content: "Le Marais galleries and shops map",
    time: "Yesterday",
  },
]

function IconButton({
  icon: Icon,
  active = false,
  className,
}: {
  icon: typeof Search
  active?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground",
        active && "bg-accent text-foreground",
        className
      )}
    >
      <Icon className="size-4" strokeWidth={1.7} />
    </span>
  )
}

const MemoizedEditor = memo(Editor)
const MemoizedEnglishEditor = memo(EnglishEditor)
const MemoizedAgentPanel = memo(AgentPanel)

const workspaceCycle: Workspace[] = ["writing", "records", "canvas"]

type ReplicaPanelLayout = "three" | "two" | "left" | "center" | "right"

function panelsForLayout(layout: ReplicaPanelLayout): NoteGenReplicaPanelVisibility {
  return {
    left: layout === "three" || layout === "two" || layout === "left",
    center: layout === "three" || layout === "two" || layout === "center",
    right: layout === "three" || layout === "right",
  }
}

function captureIndex(time: number) {
  if (time < cues.record.textSaved) return 4
  if (time < cues.record.linkOpen + 180) return 2
  return time < cues.record.open ? 1 : 0
}

function WorkflowCaptureDialog({ lang }: { lang: "cn" | "en" }) {
  const time = useWorkflowTime("record")
  const demo = useSearchDemo()
  if (time === null || !demo) return null
  const { text, textSave, textSaved, link, paste, linkSave, linkSaved } = cues.record
  const isLink = time >= link + 180 && time < linkSaved
  if (!isLink && (time < text + 180 || time >= textSaved)) return null
  const t = (cn: string, en: string) => lang === "en" ? en : cn
  const value = isLink ? (time >= paste + 180 ? demo.post.url.href : "") : typedText(demo.records[2].content, time, text + 850, textSave - 650)
  const loading = isLink && time >= linkSave + 150
  return (
    <NoteGenReplicaDialog open onClose={() => {}} closeLabel={t("关闭", "Close")}
      title={isLink ? t("链接记录", "Capture link") : t("记录文本", "Capture text")}
      description={isLink ? t("输入网页链接，系统将自动爬取页面内容并保存", "Enter a link to fetch and save the page.") : t("记录一段文本，笔记整理时将插入到合适的位置。", "Capture text to include when organizing your notes.")}
      footer={<>
        <span className="mr-auto flex items-center gap-2"><span className="size-4 rounded-sm border border-input" />
          {isLink ? t("自动读取剪贴板链接", "Read clipboard link") : t("自动读取剪贴板文本", "Read clipboard text")}
        </span>
        <span className="self-center text-muted-foreground">{isLink ? (loading && t("正在爬取页面内容…", "Fetching page…")) : value.length + t(" 字符", " characters")}</span>
        <Button data-workflow-target={isLink ? "save-link" : "save-text"} disabled={!value || loading}>
          {loading ? t("处理中…", "Saving…") : isLink ? t("保存", "Save") : t("记录", "Capture")}
        </Button>
      </>}>
      <div className="grid gap-1.5">
        <span className="font-medium">{t("保存到", "Save to")}</span>
        <div className="flex items-center gap-2">
          <div className="flex h-8 flex-1 items-center justify-between rounded-lg border px-2.5">
            {demo.project} / {demo.records[isLink ? 1 : 2].type}<ChevronDown className="size-4 text-muted-foreground" />
          </div>
          <Button variant="outline">{t("新建标签", "New tag")}</Button>
        </div>
      </div>
      <div data-workflow-target={isLink ? "link-field" : undefined} className={cn(
        "relative rounded-lg border bg-background px-3 py-2 leading-5",
        isLink ? "pr-10" : "min-h-52", loading && "opacity-50",
        (!isLink || time >= paste) && !loading && "border-ring ring-3 ring-ring/30"
      )}>
        {isLink && !value ? <span className="text-muted-foreground">https://example.com</span> : value}
        {!loading && (!isLink || time >= paste) && <span className="border-l border-foreground" />}
        {isLink && value && !loading && <CircleX className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />}
      </div>
    </NoteGenReplicaDialog>
  )
}

function DesktopTitleBar(props: ComponentProps<typeof NoteGenWindowTitleBar>) {
  const time = useWorkflowTime("record")
  const { start, stop } = cues.record
  const recording = time !== null && time >= start + 300 && time < stop + 300
  const seconds = recording ? Math.floor(42 * (time - start - 300) / (stop - start)) : 0
  const label = props.lang === "en" ? "Recording" : "正在录音"
  return <NoteGenWindowTitleBar {...props} recordingLabel={recording ? `${label} 00:${String(seconds).padStart(2, "0")}` : undefined} />
}

export function NoteGenDesktopReplica({
  lang = "cn",
  initialWorkspace = "records",
  initialView = "workspace",
  autoCycle = true,
  panelLayout = "three",
  titleBarMode = "full",
  fill = false,
  simplified = false,
  recordItems,
  recordGroupLabel,
  platform = "mac",
  hasUpdate = false,
  statusBarProps,
  chatExample,
  editorExample,
  writingUpdate,
  contextUsage,
  maximized = false,
  version,
  initialSettingsSection,
  outlinePreferences: controlledOutline,
  initialOutlinePreferences = defaultNoteGenOutlinePreferences,
  onOutlinePreferencesChange,
  initialOutlineActive = false,
}: {
  lang?: "cn" | "en"
  initialWorkspace?: Workspace
  initialView?: NoteGenReplicaView
  autoCycle?: boolean
  panelLayout?: ReplicaPanelLayout
  titleBarMode?: NoteGenTitleBarMode | "none"
  fill?: boolean
  simplified?: boolean
  recordItems?: NoteGenReplicaRecord[]
  recordGroupLabel?: string
  platform?: NoteGenReplicaPlatform
  hasUpdate?: boolean
  maximized?: boolean
  version?: string
  initialSettingsSection?: import("@/components/notegen/settings-data").NoteGenSettingSectionId
  outlinePreferences?: NoteGenOutlinePreferences
  initialOutlinePreferences?: NoteGenOutlinePreferences
  onOutlinePreferencesChange?: (value: NoteGenOutlinePreferences) => void
  initialOutlineActive?: boolean
  statusBarProps?: Omit<NoteGenMainStatusBarProps, "lang" | "workspace">
  chatExample?: NoteGenChatExample
  editorExample?: { tabs?: NoteGenEditorTabsProps; content: ReactNode }
  writingUpdate?: ReactNode
  contextUsage?: Omit<NoteGenContextUsageProps, "lang">
}) {
  const demo = useSearchDemo()
  const [workspace, setWorkspace] = useState<Workspace>(initialWorkspace)
  const [view, setView] = useState<NoteGenReplicaView>(initialView)
  const [settingsSection, setSettingsSection] = useState(initialSettingsSection)
  const sceneRoot = useRef<HTMLDivElement>(null)
  const [localOutline, setLocalOutline] = useState(initialOutlinePreferences)
  const outlinePreferences = controlledOutline ?? localOutline
  const [outlineActive, setOutlineActive] = useState(initialOutlineActive)
  useEffect(() => {
    if (outlinePreferences.placement !== "sidebar") setOutlineActive(false)
  }, [outlinePreferences.placement])
  const [activeHeading, setActiveHeading] = useState("0")
  const updateOutline = (next: NoteGenOutlinePreferences) => {
    if (!controlledOutline) setLocalOutline(next)
    if (next.placement !== "sidebar") setOutlineActive(false)
    onOutlinePreferencesChange?.(next)
  }
  const selectHeading = (id: string) => {
    setActiveHeading(id)
    const article = sceneRoot.current?.querySelector<HTMLElement>("[data-notegen-writing] article")
    const heading = article?.querySelector<HTMLElement>(`[data-note-heading="${id}"]`)
    if (article && heading) article.scrollTo({ top: article.scrollTop + heading.getBoundingClientRect().top - article.getBoundingClientRect().top })
  }
  const outlineProps = { preferences: outlinePreferences, activeHeading, onSelectHeading: selectHeading }
  const [wiki, setWiki] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [panels, setPanels] = useState<NoteGenReplicaPanelVisibility>(() => panelsForLayout(panelLayout))
  useEffect(() => { setPanels(panelsForLayout(panelLayout)) }, [panelLayout])
  const visiblePanelCount = Number(panels.left) + Number(panels.center) + Number(panels.right)
  const togglePanel = (panel: keyof NoteGenReplicaPanelVisibility) => {
    setPanels((current) => {
      const next = { ...current, [panel]: !current[panel] }
      // Match the product: keep a content panel, never close the last panel.
      if (!next.center && !next.right) return current
      return next
    })
  }

  useEffect(() => {
    if (!autoCycle || wiki) return

    const timer = window.setTimeout(() => {
      setWorkspace((current) => {
        const currentIndex = workspaceCycle.indexOf(current)
        return workspaceCycle[(currentIndex + 1) % workspaceCycle.length]
      })
    }, 3000)

    return () => window.clearTimeout(timer)
  }, [autoCycle, workspace, wiki])

  return (
    <NoteGenReplicaFrame
      data-testid="notegen-desktop-replica"
      data-notegen-desktop=""
      fill={fill}
      className="flex flex-col"
    >
      {titleBarMode !== "none" ? (
        <DesktopTitleBar
          lang={lang}
          mode={titleBarMode}
          view={view}
          onViewChange={setView}
          onOpenWiki={() => {
            setView("workspace")
            setPanels(prev => ({ ...prev, center: true }))
            setWiki(true)
          }}
          platform={platform}
          maximized={maximized}
          panels={panels}
          onPanelToggle={togglePanel}
          pinned={pinned}
          onPinnedChange={setPinned}
          hasUpdate={hasUpdate}
          className="shrink-0"
        />
      ) : null}
      <div ref={sceneRoot} className="min-h-0 flex-1 overflow-hidden">
        {view === "settings" ? (
          <NoteGenSettingsReplica lang={lang} initialSection={settingsSection} version={version} outlinePreferences={outlinePreferences} onOutlinePreferencesChange={updateOutline} onClose={() => setView("workspace")} />
        ) : <div
          className={cn(
            "grid min-w-0 origin-top-left",
            visiblePanelCount === 3
              ? "h-full w-full grid-cols-[clamp(20%,320px,36%)_minmax(0,1fr)_clamp(30%,280px,32%)]"
              : visiblePanelCount === 2
                ? cn("h-full w-full", panels.left && panels.center
                  ? (simplified ? "grid-cols-[clamp(170px,36%,320px)_minmax(0,1fr)]" : "grid-cols-[30%_70%]")
                  : panels.left ? "grid-cols-2" : "grid-cols-[60%_40%]")
                : "h-[117.647%] w-[117.647%] scale-[0.85] grid-cols-1"
          )}
        >
          {panels.left ? (
            <WorkspaceSidebar
              lang={lang}
              workspace={workspace}
              writingTabs={demo ? editorExample?.tabs : undefined}
              onWorkspaceChange={next => { setWiki(false); setOutlineActive(false); setWorkspace(next) }}
              showOutline={outlinePreferences.placement === "sidebar"}
              outlineActive={outlineActive}
              onOutlineSelect={() => setOutlineActive(true)}
              outlineContent={<NoteGenOutlinePanel lang={lang} documentAvailable={workspace === "writing" && panels.center} items={demo?.outline ?? noteGenOutlineFixture(lang)} activeId={activeHeading} onSelect={selectHeading} />}
              simplified={simplified}
              recordItems={recordItems}
              recordGroupLabel={recordGroupLabel}
            />
          ) : null}
          {panels.center ? (
            <>
              {wiki ? <NoteGenWikiWorkspace lang={lang} onClose={() => setWiki(false)} /> : editorExample ? <section className="flex h-full min-h-0 min-w-0 flex-col bg-background"><NoteGenEditorTabs lang={lang} {...editorExample.tabs} /><div className="min-h-0 flex-1 overflow-hidden">{editorExample.content}</div></section> : <>
              {workspace === "records" ? <RecordDetailReplica lang={lang} simplified={simplified} /> : null}
              {workspace === "writing" && (demo ? (
                <WritingLayout lang={lang} simplified={simplified} {...outlineProps}>
                  <div className="px-10 py-6">
                    <SearchRequirements demo={demo} />
                  </div>
                </WritingLayout>
              ) : lang === "en" ? <MemoizedEnglishEditor simplified={simplified} writingUpdate={writingUpdate} {...outlineProps} /> : <MemoizedEditor simplified={simplified} writingUpdate={writingUpdate} {...outlineProps} />)}
              {workspace === "canvas" ? <CanvasEditorReplica lang={lang} simplified={simplified} /> : null}
              </>}
            </>
          ) : null}
          {panels.right ? <MemoizedAgentPanel lang={lang} example={chatExample} contextUsage={contextUsage} onManageSkills={() => { setSettingsSection("skills"); setView("settings") }} /> : null}
        </div>}
      </div>
      {!simplified ? <NoteGenMainStatusBar lang={lang} workspace={workspace} showOutlineToggle={outlinePreferences.placement === "editor" && panels.center} outlineOpen={outlinePreferences.enabled} onToggleOutline={() => updateOutline({ ...outlinePreferences, enabled: !outlinePreferences.enabled })} onConfigureSync={() => { setSettingsSection("sync"); setView("settings") }} {...statusBarProps} /> : null}
      <WorkflowCaptureDialog lang={lang} />
    </NoteGenReplicaFrame>
  )
}

type Workspace = NoteGenWorkspace

function WorkspaceSidebar({
  lang,
  workspace,
  writingTabs,
  onWorkspaceChange,
  simplified = false,
  recordItems,
  recordGroupLabel,
  showOutline, outlineActive, onOutlineSelect, outlineContent,
}: {
  showOutline?: boolean
  outlineActive?: boolean
  onOutlineSelect?: () => void
  outlineContent?: ReactNode
  lang: "cn" | "en"
  writingTabs?: NoteGenEditorTabsProps
  workspace: Workspace
  onWorkspaceChange: (workspace: Workspace) => void
  simplified?: boolean
  recordItems?: NoteGenReplicaRecord[]
  recordGroupLabel?: string
}) {
  const [tagCreateRequest, setTagCreateRequest] = useState(0)
  return (
    <NoteGenWorkspaceSidebar lang={lang} value={workspace} onValueChange={onWorkspaceChange} showOutline={showOutline} outlineActive={outlineActive} onOutlineSelect={onOutlineSelect} compact={simplified} actions={!simplified ? <WorkspaceActions workspace={workspace} lang={lang} onCreateTag={() => setTagCreateRequest(current => current + 1)} /> : undefined}>
        {showOutline && outlineActive ? outlineContent : <div className="absolute inset-0">
        <div inert={workspace !== "writing"} className={cn("absolute inset-0 transition-opacity duration-150", workspace === "writing" ? "opacity-100" : "pointer-events-none opacity-0")}>
          <WritingSidebarContent lang={lang} writingTabs={writingTabs} />
        </div>
        <div inert={workspace !== "records"} className={cn("absolute inset-0 transition-opacity duration-150", workspace === "records" ? "opacity-100" : "pointer-events-none opacity-0")}>
          <RecordsSidebarContent
            lang={lang}
            recordItems={recordItems}
            recordGroupLabel={recordGroupLabel}
            createRequest={tagCreateRequest}
            simplified={simplified}
          />
        </div>
        <div inert={workspace !== "canvas"} className={cn("absolute inset-0 transition-opacity duration-150", workspace === "canvas" ? "opacity-100" : "pointer-events-none opacity-0")}>
          <CanvasSidebarContent lang={lang} />
        </div>
        </div>}
    </NoteGenWorkspaceSidebar>
  )
}

function WorkspaceActions({ workspace, lang, onCreateTag }: { workspace: Workspace; lang: "cn" | "en"; onCreateTag: () => void }) {
  const actions = workspace === "writing"
    ? [FilePlus, FolderPlus, RefreshCw, EllipsisVertical]
    : workspace === "canvas"
      ? [FilePlus2, EllipsisVertical]
      : [Filter, Sparkles, EllipsisVertical]

  return (
    <div className="flex shrink-0 items-center gap-1 [&_svg]:stroke-2 [&>*]:text-foreground">
      {workspace === "records" ? (
        <NoteGenReplicaIconButton icon={NoteGenTagPlusIcon} label={lang === "en" ? "New tag" : "新建标签"} onClick={onCreateTag} />
      ) : null}
      {actions.map((Icon, index) => (
        <IconButton key={`${workspace}-${index}`} icon={Icon} />
      ))}
    </div>
  )
}

function RecordsSidebarContent({
  lang,
  recordItems,
  recordGroupLabel,
  createRequest,
  simplified = false,
}: {
  lang: "cn" | "en"
  recordItems?: NoteGenReplicaRecord[]
  recordGroupLabel?: string
  createRequest: number
  simplified?: boolean
}) {
  const demo = useSearchDemo()
  const time = useWorkflowTime("record")
  const first = time === null || !demo ? 0 : time < cues.record.textSaved ? 3 : time < cues.record.linkSaved ? 2 : time < cues.record.stop + 300 ? 1 : 0
  const visibleRecords = useMemo(() => demo ? demo.records.slice(first) : recordItems ?? (lang === "en" ? recordsEn : records), [demo, first, recordItems, lang])
  const fixture = useMemo(() => {
    if (demo) {
      const groupPath = demo.project
      const paths = visibleRecords.map(record => groupPath + "/" + record.type)
      const tags = [groupPath, ...new Set(paths)]
      return {
        groupPath,
        tags: tags.map(path => ({ path })),
        memberships: paths.map((path, id) => ({ id, tagPaths: [path] })),
      }
    }
    const base = createNoteGenTagFixture(lang, visibleRecords.map((_, index) => index), recordGroupLabel)
    const memberships = base.memberships.map((membership, index) => ({ ...membership, tagPaths: visibleRecords[index].tagPaths?.length ? visibleRecords[index].tagPaths! : membership.tagPaths }))
    const paths = new Set(base.tags.map(tag => tag.path))
    const tags = [...base.tags, ...memberships.flatMap(record => record.tagPaths).filter(path => {
      if (paths.has(path)) return false
      paths.add(path); return true
    }).map(path => ({ path }))]
    return { ...base, tags, memberships }
  }, [demo, lang, visibleRecords, recordGroupLabel])

  return (
    <NoteGenTagManagementReplica key={lang + JSON.stringify(fixture)} lang={lang} initialTags={fixture.tags} initialRecords={fixture.memberships} initialSelectedPath={recordItems?.[0]?.tagPaths?.[0] ?? fixture.groupPath} initialCollapsed={simplified} createRequest={createRequest}>
      {(filtered) => filtered.map(({ id }, index) => {
        const record = visibleRecords[id]
        if (time !== null && first === 0 && index === 0 && time < cues.record.saved) {
          return (
            <div key={id} className="flex items-center gap-2 border-b p-3 text-sm text-muted-foreground">
              <LoaderCircle className="size-4 motion-safe:animate-spin" />
              {lang === "en" ? "Transcribing recording…" : "正在识别录音…"}
            </div>
          )
        }
        return (
          <NoteGenRecordItem
            key={id} lang={lang} type={record.kind} active={index + first === (time === null ? 0 : captureIndex(time))}
            title={record.title} excerpt={record.content} time={record.time}
            duration="00:42" imageCount={record.imageCount}
          />
        )
      })}
    </NoteGenTagManagementReplica>
  )
}

function WritingSidebarContent({ lang, writingTabs }: { lang: "cn" | "en"; writingTabs?: NoteGenEditorTabsProps }) {
  const demo = useSearchDemo()
  const files = demo ? [
    { label: "00 Inbox", depth: 0, folder: true, open: true },
    { label: demo.sources[1], depth: 1, folder: false },
    { label: "01 Projects", depth: 0, folder: true, open: true },
    { label: demo.project, depth: 1, folder: true, open: true },
    { label: demo.file, depth: 2, folder: false, active: true },
    { label: demo.sources[0], depth: 2, folder: false },
    { label: lang === "en" ? "Feedback log.md" : "反馈汇总.md", depth: 2, folder: false },
    { label: lang === "en" ? "Usability tests" : "可用性测试", depth: 2, folder: true, open: true },
    { label: lang === "en" ? "Interview guide.md" : "访谈提纲.md", depth: 3, folder: false },
    { label: lang === "en" ? "Test cases.md" : "回归用例.md", depth: 3, folder: false },
    { label: lang === "en" ? "Weekly updates" : "项目周报", depth: 1, folder: true },
    { label: "02 Areas", depth: 0, folder: true },
    { label: "03 Resources", depth: 0, folder: true },
  ] : lang === "en" ? [
    { label: "00 Inbox", depth: 0, folder: true, open: true },
    { label: "Places to Visit.md", depth: 1, folder: false },
    { label: "01 Projects", depth: 0, folder: true, open: true },
    { label: "Paris Trip", depth: 1, folder: true, open: true },
    { label: "Weekend Itinerary.md", depth: 2, folder: false, active: true },
    { label: "Saved Restaurants.md", depth: 2, folder: false },
    { label: "02 Areas", depth: 0, folder: true },
    { label: "03 Resources", depth: 0, folder: true },
  ] : [
    { label: "00 Inbox", depth: 0, folder: true, open: true },
    { label: "杭州想去的地方.md", depth: 1, folder: false },
    { label: "01 Projects", depth: 0, folder: true, open: true },
    { label: "杭州旅行", depth: 1, folder: true, open: true },
    { label: "周末杭州行程.md", depth: 2, folder: false, active: true },
    { label: "餐厅收藏.md", depth: 2, folder: false },
    { label: "02 Areas", depth: 0, folder: true },
    { label: "03 Resources", depth: 0, folder: true },
  ]

  return (
    <div className="h-full min-h-0 overflow-y-auto overscroll-contain text-sm">
      <div className="sticky top-0 z-10 bg-background/95 p-2">
        <div className="flex h-7 items-center gap-2 rounded-md border bg-background/55 px-2 text-xs text-muted-foreground">
          <Search className="size-3.5" />
          <span>{lang === "en" ? "Search files" : "搜索文件"}</span>
        </div>
      </div>
      <div className="flex flex-col px-2">
        {files.map((file) => {
          const tab = writingTabs?.tabs?.find(item => item.label === file.label)
          const active = writingTabs ? tab?.id === writingTabs.activeId : file.active
          const Row = tab ? "button" : "div"
          return <Row
            type={tab ? "button" : undefined}
            aria-pressed={tab ? active : undefined}
            onClick={tab ? () => writingTabs?.onTabChange?.(tab.id) : undefined}
            key={file.label}
            className={cn(
              "relative flex h-7 min-w-0 items-center gap-1.5 rounded-md pr-2 transition-colors hover:bg-accent/60",
              tab && "cursor-pointer",
              active && "bg-accent font-medium before:absolute before:inset-y-1.5 before:start-0 before:w-0.5 before:rounded-full before:bg-primary"
            )}
            style={{ paddingInlineStart: 4 + file.depth * 16 }}
          >
            <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground/70">
              {file.folder ? (
                file.open ? <ChevronDown className="size-3" /> : <ChevronRight className="size-3" />
              ) : null}
            </span>
            {file.folder ? (
              file.open ? <FolderOpen className="size-3.5 shrink-0" /> : <Folder className="size-3.5 shrink-0" />
            ) : (
              <FileText className="size-3.5 shrink-0" />
            )}
            <span className="truncate">{file.label}</span>
          </Row>
        })}
      </div>
    </div>
  )
}

function CanvasSidebarContent({ lang }: { lang: "cn" | "en" }) {
  const demo = useSearchDemo()
  const canvases = demo?.canvases ?? (lang === "en"
    ? ["Weekend Paris Route", "Seine Walk", "Restaurants and Coffee", "Rainy-day Alternative"]
    : ["杭州周末路线", "西湖散步", "餐厅与咖啡", "雨天备选"])

  return <NoteGenCanvasSidebar lang={lang} projects={canvases} activeThumbnail={demo ? <SearchFlowThumbnail /> : undefined} />
}

function SharedEditorTabs({
  lang,
  workspace,
  simplified = false,
}: {
  lang: "cn" | "en"
  workspace: Workspace
  simplified?: boolean
}) {
  const demo = useSearchDemo()
  const isEnglish = lang === "en"
  const tabs = [
    {
      id: "writing",
      kind: "file" as const,
      label: demo?.file ?? (isEnglish ? "Weekend Itinerary.md" : "周末杭州行程.md"),
      active: workspace === "writing",
    },
    {
      id: "records",
      kind: "record" as const,
      label: demo?.records[0].title ?? (isEnglish ? "Seine walk" : "西湖边想走慢一点"),
      active: workspace === "records",
    },
    {
      id: "canvas",
      kind: "canvas" as const,
      label: demo?.canvases[0] ?? (isEnglish ? "Paris Route" : "杭州周末路线"),
      active: workspace === "canvas",
    },
  ]

  return <NoteGenEditorTabs lang={lang} tabs={tabs.map(tab => ({ id: tab.id, label: tab.label, kind: tab.kind, recordType: isEnglish ? "Audio" : "录音" }))} activeId={workspace} showUndoRedo={!simplified} canUndo />

}

function RecordDetailReplica({ lang, simplified = false }: { lang: "cn" | "en"; simplified?: boolean }) {
  const demo = useSearchDemo()
  const isEnglish = lang === "en"

  const time = useWorkflowTime("record")
  if (demo && time !== null && time < cues.record.open) {
    const feedback = demo.records[captureIndex(time)]
    return (
      <section className="flex min-h-0 min-w-0 flex-col border-r">
        <NoteGenEditorTabs lang={lang} tabs={[{ id: "feedback", kind: "record", recordType: feedback.type, label: feedback.title }]} activeId="feedback" />
        {feedback.kind === "link" ? (
          <SearchFeedbackPost demo={demo} time={time} />
        ) : (
          <article className="space-y-4 px-5 py-4 text-sm leading-6">
            <span className="text-xs text-muted-foreground">{demo.project} · {feedback.time}</span>
            <h2 className="text-lg font-semibold">{feedback.title}</h2>
            <p>{feedback.content}</p>
          </article>
        )}
      </section>
    )
  }
  const playing = time !== null && time >= cues.record.play && time < cues.record.pause
  const position = time === null ? 18 : time < cues.record.seek ? 0
    : 16 + Math.max(0, (Math.min(time, cues.record.pause) - cues.record.play) / 1000)
  const note = isEnglish ? "Follow up: keep filters and the last result in view." : "回访时确认，返回后能否接着看第 9 条。"

  if (demo) {
    return (
      <section className="flex min-h-0 min-w-0 flex-col border-r">
        <SharedEditorTabs lang={lang} workspace="records" simplified={simplified} />
        <header className="flex min-h-12 shrink-0 items-center gap-2 border-b bg-muted/25 px-3 text-xs text-muted-foreground">
          <Mic className="size-4 shrink-0 text-rose-500" />
          <span className="truncate">{demo.project}</span>
          <ChevronRight className="size-3 shrink-0" />
          <span className="truncate">{isEnglish ? "Interviews" : "用户访谈"}</span>
          <Clock3 className="ml-auto size-3.5 shrink-0" />
          {demo.records[0].time}
        </header>
        <article className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 text-sm leading-6 [scrollbar-width:none]">
          <h2 className="text-lg font-semibold">{demo.records[0].title}</h2>
          {demo.transcript.map(([speaker, line]) => (
            <p key={line}>
              <strong className="mr-2 font-medium text-muted-foreground">{speaker}</strong>
              {line}
            </p>
          ))}
          <p className="min-h-6">
            <span data-workflow-target="annotation" className="inline-block h-4 w-px align-middle" />
            {time === null ? note : typedText(note, time, cues.record.edit + 200, cues.record.typed)}
            {time !== null && time >= cues.record.edit && time < cues.record.typed + 500 && <span className="border-l-2 border-primary" />}
          </p>
        </article>
        <footer className="shrink-0 border-t bg-background px-3">
          <NoteGenAudioWaveform duration="00:42" position={position} playing={playing} />
        </footer>
      </section>
    )
  }

  return (
    <section className="flex min-h-0 min-w-0 flex-col border-r">
      <SharedEditorTabs lang={lang} workspace="records" simplified={simplified} />

      <div className="shrink-0 border-b bg-background/95 px-5 py-3">
        <div className="flex min-w-0 items-center gap-5">
          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md">
            <Mic className="size-11 text-rose-500/20" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex min-w-0 items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className={cn(
                  "shrink-0 rounded border px-2 py-0.5 text-[9px] font-medium",
                  recordBadgeTone.audio
                )}>
                  {isEnglish ? "Audio" : "录音"}
                </span>
                <span className="truncate text-[9px] text-muted-foreground">
                  2026-07-31 09:40:12
                </span>
              </div>
              {!simplified ? <div className="flex shrink-0 items-center gap-0.5">
                <IconButton icon={Tag} className="size-7" />
                <IconButton icon={FolderOpen} className="size-7" />
                <IconButton icon={Sparkles} className="size-7" />
                <IconButton icon={Trash2} className="size-7 text-destructive/70" />
              </div> : null}
            </div>
            <p className="truncate text-[10px] text-muted-foreground">
              {isEnglish ? "Take it slow along the Seine" : "西湖边想走慢一点"}
            </p>
          </div>
        </div>
      </div>

      <article className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <section className="px-5 py-4">
          <h2 className="text-[10px] font-medium text-muted-foreground">
            {isEnglish ? "Content" : "内容"}
          </h2>
          <div className="mt-4 leading-6">
            <p>
              {isEnglish
                ? "I want to take it slow along the Seine. Start on Île Saint-Louis, walk past the Louvre, and reach the Tuileries before lunch."
                : "西湖边想走慢一点。从曲院风荷出发，沿北山街走到孤山，中午之前结束这段路线。"}
            </p>
            <p className="mt-3 text-muted-foreground">
              {isEnglish
                ? "Leave enough time for unplanned stops and do not schedule fixed check-in times."
                : "给散步和临时停留留出时间，不安排固定的打卡节点。"}
            </p>
          </div>
          <div className="mt-6 flex items-center gap-1.5 text-[9px] text-muted-foreground">
            <span>{isEnglish ? "61 characters · 2 lines" : "42 字 · 2 行"}</span>
          </div>
        </section>
      </article>
      <footer className="shrink-0 border-t bg-background px-3">
        <NoteGenAudioWaveform duration="00:42" />
      </footer>
    </section>
  )
}

function CanvasEditorReplica({ lang, simplified = false }: { lang: "cn" | "en"; simplified?: boolean }) {
  const demo = useSearchDemo()
  const isEnglish = lang === "en"


  return (
    <section className="flex min-h-0 min-w-0 flex-col border-r">
      <SharedEditorTabs lang={lang} workspace="canvas" simplified={simplified} />
      <div className="@container relative min-h-0 flex-1 overflow-hidden bg-[radial-gradient(circle,var(--muted-foreground)_0.65px,transparent_1px)] [background-size:20px_20px]">
        <NoteGenCanvasToolbar />
        {demo ? <SearchFlow demo={demo} /> : (
          <>
            <svg
              className="pointer-events-none absolute inset-0 size-full text-muted-foreground/50"
              viewBox="0 0 500 400"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M 185 105 C 250 105, 245 190, 305 190" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <path d="M 305 215 C 260 270, 230 285, 190 305" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="185" cy="105" r="2.5" fill="currentColor" />
              <circle cx="305" cy="190" r="2.5" fill="currentColor" />
              <circle cx="190" cy="305" r="2.5" fill="currentColor" />
            </svg>
            <div className="absolute left-[17%] top-[15%] w-[36%] rounded-md border bg-background shadow-sm">
              <div className="flex items-center gap-1.5 border-b px-3 py-2 text-[9px] text-muted-foreground">
                <FileText className="size-3" />
                {isEnglish ? "Note" : "笔记"}
              </div>
              <div className="p-3">
                <p className="font-medium">{isEnglish ? "Seine walking route" : "西湖步行路线"}</p>
                <p className="mt-1.5 text-[9px] leading-4 text-muted-foreground">
                  {isEnglish ? "Île Saint-Louis → Louvre → Tuileries" : "曲院风荷 → 北山街 → 孤山"}
                </p>
              </div>
            </div>
            <div className="absolute right-[7%] top-[40%] w-[36%] rounded-md border-2 border-primary/70 bg-background shadow-md">
              <div className="flex items-center gap-1.5 border-b px-3 py-2 text-[9px] text-muted-foreground">
                <Mic className="size-3 text-rose-500" />
                {isEnglish ? "Record" : "记录"}
              </div>
              <div className="p-3">
                <p className="font-medium">{isEnglish ? "Take it slow along the Seine" : "西湖边想走慢一点"}</p>
                <p className="mt-1.5 line-clamp-2 text-[9px] leading-4 text-muted-foreground">
                  {isEnglish ? "Keep Saturday morning open for walking and unplanned stops." : "周六上午留给散步和临时停留，不安排固定打卡时间。"}
                </p>
              </div>
            </div>
            <div className="absolute bottom-[9%] left-[20%] w-[36%] rounded-md border bg-background shadow-sm">
              <div className="flex items-center gap-1.5 border-b px-3 py-2 text-[9px] text-muted-foreground">
                <Link className="size-3 text-blue-500" />
                {isEnglish ? "Link" : "链接"}
              </div>
              <div className="p-3">
                <p className="font-medium">{isEnglish ? "Musée d’Orsay reservation" : "法喜寺预约说明"}</p>
                <p className="mt-1.5 truncate text-[9px] text-muted-foreground">
                  {isEnglish ? "example.com/paris-orsay" : "example.com/hangzhou-faxi"}
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

type WritingLayoutProps = {
  simplified?: boolean
  preferences?: NoteGenOutlinePreferences
  activeHeading?: string
  onSelectHeading?: (id: string) => void
}

function WritingLayout({ lang, simplified, preferences = defaultNoteGenOutlinePreferences, activeHeading, onSelectHeading, children }: WritingLayoutProps & { lang: "cn" | "en"; children: ReactNode }) {
  const demo = useSearchDemo()
  const outline = preferences.placement === "editor" && preferences.enabled
    ? <aside className={cn("w-64 max-w-[45%] shrink-0", preferences.position === "left" ? "border-r" : "border-l")}><NoteGenOutlinePanel lang={lang} items={demo?.outline ?? noteGenOutlineFixture(lang)} activeId={activeHeading} onSelect={onSelectHeading} /></aside> : null
  return <section data-notegen-writing className="flex min-h-0 min-w-0 flex-col border-r">
    <SharedEditorTabs lang={lang} workspace="writing" simplified={simplified} />
    <div className="flex min-h-0 flex-1">
      {preferences.position === "left" ? outline : null}
      <article className="min-h-0 min-w-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{children}</article>
      {preferences.position === "right" ? outline : null}
    </div>
  </section>
}

function EnglishEditor({ simplified = false, writingUpdate, ...outline }: WritingLayoutProps & { writingUpdate?: ReactNode }) {
  return (
    <WritingLayout lang="en" simplified={simplified} {...outline}>
        <div className="mx-auto max-w-[590px] px-[8%] py-[7%]">
          <h1 data-note-heading="0" className="text-[clamp(20px,2.1vw,30px)] font-bold tracking-tight">Weekend in Paris</h1>
          {writingUpdate}
          <p className="mt-4 leading-6 text-muted-foreground">
            Focus the two days on <strong className="font-semibold text-foreground">the Seine, Le Marais, and Montmartre</strong>,
            leaving more time for walks, meals, and spontaneous stops.
          </p>
          <blockquote className="my-5 border-l-2 pl-4 italic leading-5 text-muted-foreground">
            Choose one main route each day. If a place feels right, stay a little longer.
          </blockquote>
          <h2 data-note-heading="1" className="mt-6 text-sm font-semibold">Itinerary overview</h2>
          <ul className="mt-2 list-disc pl-5 leading-6 text-muted-foreground">
            <li>Saturday: the Seine, the Louvre courtyard, Le Marais, and a Paris bistro</li>
            <li>Sunday: Montmartre, Musée d’Orsay, and gifts before departure</li>
          </ul>
          <div className="mt-5 overflow-hidden rounded-lg border">
            <table className="w-full border-collapse text-left text-[10px]">
              <thead className="bg-muted/60 text-foreground">
                <tr>
                  <th className="border-b px-3 py-2 font-medium">Day</th>
                  <th className="border-b px-3 py-2 font-medium">Main route</th>
                  <th className="border-b px-3 py-2 font-medium">Walking</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                <tr>
                  <td className="border-b px-3 py-2">Sat</td>
                  <td className="border-b px-3 py-2">Île Saint-Louis → Le Marais</td>
                  <td className="border-b px-3 py-2">About 8 km</td>
                </tr>
                <tr>
                  <td className="px-3 py-2">Sun</td>
                  <td className="px-3 py-2">Montmartre → Musée d’Orsay</td>
                  <td className="px-3 py-2">About 7 km</td>
                </tr>
              </tbody>
            </table>
          </div>
          <h2 data-note-heading="2" className="mt-6 text-sm font-semibold">Saturday · The Seine and Le Marais</h2>
          <h3 data-note-heading="3" className="mt-3 font-medium">09:00—12:00　Seine walk</h3>
          <p className="mt-1 leading-6 text-muted-foreground">
            Start on Île Saint-Louis and walk past the Louvre courtyard to the Tuileries, leaving time for unplanned stops.
          </p>
          <h3 data-note-heading="4" className="mt-4 font-medium">12:15—13:30　Lunch</h3>
          <p className="mt-1 leading-6 text-muted-foreground">
            Have a simple lunch near the Palais Royal and save the classic Paris bistro for dinner.
          </p>
          <h3 data-note-heading="5" className="mt-4 font-medium">15:00—17:30　Le Marais</h3>
          <p className="mt-1 leading-6 text-muted-foreground">
            Explore the architecture and public spaces, with time for coffee before leaving.
          </p>
          <h2 data-note-heading="6" className="mt-6 text-sm font-semibold">Before departure</h2>
          <div className="mt-3 flex flex-col gap-2 text-muted-foreground">
            {(["Book Saturday dinner", "Confirm Musée d’Orsay hours", "Download the offline route", "Pack rain gear"] as const).map((item, index) => (
              <div key={item} className="flex items-center gap-2">
                <span className={cn("flex size-4 shrink-0 items-center justify-center rounded border", index < 2 && "bg-primary text-primary-foreground")}>
                  {index < 2 ? <Check className="size-3" /> : null}
                </span>
                <span className={cn(index < 2 && "line-through opacity-60")}>{item}</span>
              </div>
            ))}
          </div>
        </div>
    </WritingLayout>
  )
}

function Editor({ simplified = false, writingUpdate, ...outline }: WritingLayoutProps & { writingUpdate?: ReactNode }) {
  return (
    <WritingLayout lang="cn" simplified={simplified} {...outline}>
        <div className="mx-auto max-w-[590px] px-[8%] py-[7%]">
          <h1 data-note-heading="0" className="text-[clamp(20px,2.1vw,30px)] font-bold tracking-tight">
            周末杭州行程
          </h1>
          {writingUpdate}
          <p className="mt-4 leading-6 text-muted-foreground">
            两天以 <strong className="font-semibold text-foreground">西湖、象山和城西</strong>
            为主，减少跨区往返，把时间留给散步、吃饭和临时停留。完整地址都放在
            <span className="font-medium text-foreground underline underline-offset-2">路线备忘</span>里。
          </p>

          <blockquote className="my-5 border-l-2 pl-4 italic leading-5 text-muted-foreground">
            不赶景点，只确定每天的一条主线；如果遇到喜欢的地方，就多停一会儿。
          </blockquote>

          <h2 data-note-heading="1" className="mt-6 text-sm font-semibold">行程概览</h2>
          <ul className="mt-2 list-disc pl-5 leading-6 text-muted-foreground">
            <li>周六：西湖慢走、中国美院象山校区、杭帮菜</li>
            <li>周日：法喜寺、天目里、返程前购买伴手礼</li>
          </ul>

          <div className="mt-5 overflow-hidden rounded-lg border">
            <table className="w-full border-collapse text-left text-[10px]">
              <thead className="bg-muted/60 text-foreground">
                <tr>
                  <th className="border-b px-3 py-2 font-medium">日期</th>
                  <th className="border-b px-3 py-2 font-medium">主路线</th>
                  <th className="border-b px-3 py-2 font-medium">步行</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                <tr>
                  <td className="border-b px-3 py-2">周六</td>
                  <td className="border-b px-3 py-2">北山街 → 象山</td>
                  <td className="border-b px-3 py-2">约 9 km</td>
                </tr>
                <tr>
                  <td className="px-3 py-2">周日</td>
                  <td className="px-3 py-2">法喜寺 → 天目里</td>
                  <td className="px-3 py-2">约 6 km</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2 data-note-heading="2" className="mt-6 text-sm font-semibold">周六 · 西湖与象山</h2>
          <h3 data-note-heading="3" className="mt-3 font-medium">09:00—12:00　西湖慢走</h3>
          <p className="mt-1 leading-6 text-muted-foreground">
            从<mark className="rounded bg-muted px-1 text-foreground">曲院风荷</mark>
            出发，沿北山街走到孤山。途中经过荷区、秋水山庄和西泠桥，不安排固定打卡时间。
          </p>
          <h3 data-note-heading="4" className="mt-4 font-medium">12:15—13:30　午餐</h3>
          <p className="mt-1 leading-6 text-muted-foreground">
            在孤山附近简单吃面，避开热门餐厅排队，把正式的杭帮菜留到晚上。
          </p>
          <h3 data-note-heading="5" className="mt-4 font-medium">15:00—17:30　中国美院象山校区</h3>
          <p className="mt-1 leading-6 text-muted-foreground">
            从西湖打车前往象山，重点看建筑与公共空间；离开前预留半小时在附近喝咖啡。
          </p>
          <h3 data-note-heading="6" className="mt-4 font-medium">19:00　杭帮菜晚餐</h3>
          <p className="mt-1 leading-6 text-muted-foreground">
            选择收藏里的餐厅，提前预约靠窗座位。想吃龙井虾仁、东坡肉和时令蔬菜。
          </p>

          <Separator className="my-6" />

          <h2 data-note-heading="7" className="text-sm font-semibold">周日 · 法喜寺与天目里</h2>
          <h3 data-note-heading="8" className="mt-3 font-medium">08:30—11:00　法喜寺</h3>
          <p className="mt-1 leading-6 text-muted-foreground">
            早一点出发避开人流，按收藏的预约说明提前准备证件。寺内慢慢走，不再叠加灵隐寺行程。
          </p>
          <h3 data-note-heading="9" className="mt-4 font-medium">13:30—16:30　天目里</h3>
          <p className="mt-1 leading-6 text-muted-foreground">
            按画布中的路线逛建筑、书店和小店，中间留出一小时坐下来休息。
          </p>
          <h3 data-note-heading="10" className="mt-4 font-medium">17:00　返程</h3>
          <p className="mt-1 leading-6 text-muted-foreground">
            前往车站前购买茶叶和糕点，至少提前四十五分钟到达。
          </p>

          <h2 data-note-heading="11" className="mt-6 text-sm font-semibold">出发前确认</h2>
          <div className="mt-3 flex flex-col gap-2 text-muted-foreground">
            {([
              ["预约周六晚餐", true],
              ["确认法喜寺开放时间", true],
              ["下载西湖与城西离线路线", false],
              ["携带雨具和舒适的步行鞋", false],
            ] as const).map(([item, checked]) => (
              <div key={item} className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded border",
                    checked && "bg-primary text-primary-foreground"
                  )}
                >
                  {checked ? <Check className="size-3" /> : null}
                </span>
                <span className={cn(checked && "line-through opacity-60")}>{item}</span>
              </div>
            ))}
          </div>

          <h2 data-note-heading="12" className="mt-6 text-sm font-semibold">雨天备选</h2>
          <p className="mt-2 leading-6 text-muted-foreground">
            如果天气显示{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-foreground">
              rain &gt; 70%
            </code>
            ，将西湖步行替换为浙江省博物馆孤山馆区；象山校区不变，出发时间顺延一小时。
          </p>

          <pre className="mt-4 overflow-x-auto rounded-lg bg-muted p-4 font-mono text-[10px] leading-5 text-foreground">
            <code>{`雨天路线
博物馆孤山馆区 → 午餐
→ 象山校区 → 杭帮菜`}</code>
          </pre>

          <p className="mt-5 text-[9px] text-muted-foreground">
            最后更新：周五 22:30 · <em>天气和开放时间以出发前查询为准</em>
          </p>
        </div>
    </WritingLayout>
  )
}

export interface NoteGenChatExample {
  question: ReactNode
  answer: ReactNode
  title?: string
  input?: string
  conversationCount?: number
  composer?: NoteGenComposerProps
  timeline?: NoteGenTimelineProps | false
  messageActions?: NoteGenMessageActionsProps
  response?: NoteGenChatResponseProps
}

function AgentPanel({ lang, example, contextUsage, onManageSkills }: { lang: "cn" | "en"; example?: NoteGenChatExample; contextUsage?: Omit<NoteGenContextUsageProps, "lang">; onManageSkills?: () => void }) {
  const demo = useSearchDemo()
  const time = useWorkflowTime("chat")
  const recording = useWorkflowTime("record")
  const canvasTime = useWorkflowTime("canvas")
  if (demo && !example && canvasTime !== null) {
    const running = canvasTime < cues.canvas.generated
    example = {
      title: demo.project,
      question: demo.flow.prompt,
      answer: running ? (
        <div className="flex items-center gap-2 text-sm">
          <Bot className="size-4 shrink-0" />
          {demo.flow.generating}
        </div>
      ) : demo.flow.generated,
      composer: { running },
      timeline: {
        label: demo.flow.tool,
        open: !running,
        events: [{
          id: "canvas_create_diagram", kind: "tool", tool: "canvas",
          title: demo.canvases[0], status: running ? "running" : "done",
          output: demo.flow.generated,
        }],
      },
    }
  }
  if (demo && !example) {
    const { focus, send, answer, done } = cues.chat
    const drafting = recording !== null || (time !== null && time < send)
    const processing = time !== null && time >= send && time < answer
    const typing = time !== null && time >= focus && time < send
    const complete = time === null || time >= done
    const draft = voiceDraft(time ?? 0, demo.spoken, demo.addition)
    const output = typedText(demo.answer.join(""), time ?? done, answer, done)
    let offset = 0
    example = {
      title: demo.project,
      composer: time === null ? undefined : {
        inputTarget: "prompt", sendTarget: "send", running: !drafting && !complete,
        voicePlayback: draft,
        value: typing && time < send - 650 ? draft.text + "▏" : draft.text,
      },
      question: drafting ? null : demo.prompt,
      answer: drafting ? null : processing ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <LoaderCircle className="size-4 motion-safe:animate-spin" />
          {demo.events[Math.floor((time - send) * demo.events.length / (answer - send))]}
        </div>
      ) : (
        <div className="space-y-3">
          {demo.answer.map((line, i) => {
            const part = output.slice(offset, offset + line.length)
            offset += line.length
            return part && (
              <div key={line}>
                <p className="font-semibold">{demo.answerHeadings[i]}</p>
                <p>{part}</p>
              </div>
            )
          })}
          {complete && <div className="flex flex-wrap gap-1">
            {demo.sources.map(source => <Badge key={source} variant="secondary"><FileText className="size-3" />{source}</Badge>)}
          </div>}
        </div>
      ),
      timeline: drafting || processing ? false : {
        label: lang === "en" ? "Processed in 3.7s" : "已处理 3.7 秒",
        events: demo.events.map((title, i): NoteGenTraceEvent => ({
          id: String(i), kind: "tool", tool: "file", title, status: "done",
          output: lang === "en" ? "Completed" : "已完成",
        })),
      },
    }
  }
  const en = lang === "en"
  return <NoteGenAgentPanel lang={lang}
    emptyState={demo && <NoteGenChatEmpty lang={lang} recentConversations={[
      { title: demo.records[4].title, time: demo.records[4].time, preview: demo.records[4].content },
      { title: demo.records[5].title, time: demo.records[5].time, preview: demo.records[5].content },
    ]} />}
    response={example?.response}
    messageActions={example?.messageActions}
    title={example?.title ?? (example ? (en ? "Model setup verification" : "模型配置验证") : (en ? "Weekend in Paris" : "杭州周末行程"))}
    count={example?.conversationCount ?? (example ? 1 : 3)}
    question={example ? example.question : (en ? "Use this material to organize and save a weekend Paris itinerary." : "结合这些内容，整理周末杭州行程并保存。")}
    answer={example ? example.answer : <><p>{en ? "I read 3 related travel records, 1 route canvas, and 2 previous notes." : "已读取关联的 3 条旅行记录、1 个路线画布和 2 篇历史笔记。"}</p><p className="mt-2">{en ? "The two-day itinerary is saved, including meal bookings and a rainy-day alternative." : "两天行程已保存，补充了餐厅预约、雨天备选和返程提醒。"}</p></>}
    timeline={example ? (example.timeline ?? false) : { label: en ? "Processed 3.7s" : "已处理 3.7 秒", events: (en ? ["Read 3 travel records", "Read route canvas", "Search past travel notes", "Write Weekend Itinerary.md"] : ["读取 3 条旅行记录", "读取路线画布", "检索旅行历史笔记", "写入周末杭州行程.md"]).map((title, i): NoteGenTraceEvent => ({ id: String(i), kind: "tool", tool: "file", title, status: "done", output: en ? "Completed" : "已完成" })) }}
    composer={{ onManageSkills, value: typeof example?.input === "string" ? example.input : undefined, contextUsage: contextUsage ? <NoteGenContextUsageIndicator lang={lang} {...contextUsage} /> : undefined, ...example?.composer }} />
}

export function NoteGenChatExampleReplica({ lang = "cn", contextUsage, height = 360, ...example }: NoteGenChatExample & { lang?: "cn" | "en"; contextUsage?: Omit<NoteGenContextUsageProps, "lang">; height?: number }) {
  return <div style={{ height }} className="overflow-hidden rounded-xl border bg-background text-sm"><AgentPanel lang={lang} example={example} contextUsage={contextUsage} /></div>
}
