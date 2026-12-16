"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  CalendarDays,
  ChevronDown,
  Cloud,
  Code2,
  FilePlus,
  FolderPlus,
  Languages,
  Moon,
  Palette,
  PanelLeft,
  PanelRight,
  Search,
  Settings,
  Sun,
  SunMoon,
} from "lucide-react"

import {
  NoteGenDesktopReplica,
  NoteGenAgentPanel,
  NoteGenAudioSettings,
  NoteGenWikiWorkspace,
  NoteGenConversationHistory,
  NoteGenConversationSchedule,
  NoteGenDiskReload,
  NoteGenMcpHost,
  NoteGenAgentComposer,
  NoteGenChatFeatureScene,
  NoteGenChatResponseScene,
  type NoteGenChatResponseScene as ResponseScene,
  noteGenResponseFixture,
  NoteGenApprovalPanel,
  NoteGenQuestionPanel,
  noteGenQuestionFixture,
  type NoteGenChatScene,
  NoteGenChatEmpty,
  NoteGenChatExampleReplica,
  NoteGenSkillsSettingsDialog,
  NoteGenPluginSettingsScene,
  type NoteGenPluginSettingsScene as PluginScene,
  NoteGenEditorFeatureScene,
  type NoteGenEditorFeatureScene as EditorScene,
  NoteGenBrowserPanel,
  noteGenEditorTabsFixture,
  NoteGenSkillsSettingsScene,
  type NoteGenSkillsSettingsScene as SkillsScene,
  NoteGenMessageActionsScene,
  type NoteGenMessageActionsScene as MessageScene,
  NoteGenMcpSettingsDialog,
  NoteGenMemoriesSettingsDialog,
  NoteGenModelSettingsReplica,
  NoteGenModelSetupScene,
  NoteGenKnowledgeSettingsDialog,
  NoteGenKnowledgeSources,
  NoteGenMcpRecordWorkspace,
  NoteGenSkillInstallApproval,
  NoteGenSkillCandidateChoice,
  NoteGenActivityHeatmap,
  NoteGenAppShell,
  NoteGenMainStatusBar,
  NoteGenUnifiedSyncIndicator,
  NoteGenCanvasWorkspace,
  NoteGenChartWorkspace,
  NoteGenConfirmationDialog,
  NoteGenDialogBackdrop,
  NoteGenEditorWorkspace,
  NoteGenEditorReleaseReplica,
  NoteGenScreenshotReplica,
  NoteGenChatFolderReplica,
  NoteGenSyncSwitchReplica,
  NoteGenWorkspaceRepoReplica,
  NoteGenDocumentSyncReplica,
  NoteGenPluginCodeBlockReplica,
  NoteGenRecordCaptureReplica,
  NoteGenSponsoredQuotaReplica,
  NoteGenFileTreeReleaseReplica,
  NoteGenEditorReviewReleaseReplica,
  NoteGenGlobalSearch,
  NoteGenImageViewer,
  NoteGenMobileReplica,
  noteGenComposerOptions,
  type NoteGenMobileChatSheet,
  NoteGenRecordingOverlay,
  NoteGenRecordWorkspace,
  NoteGenReplicaFrame,
  NoteGenReplicaIconButton,
  NoteGenReplicaMenuGroup,
  NoteGenReplicaPanel,
  NoteGenReplicaToolbar,
  NoteGenSettingRow,
  NoteGenSettingSegmentedControl,
  NoteGenSettingSelect,
  NoteGenSettingsPage,
  NoteGenSettingsDialogReplica,
  NoteGenSettingsSection,
  NoteGenSettingSwitch,
  NoteGenSyncStatus,
  NoteGenUpdatePrompt,
  NoteGenWindowTitleBar,
  NoteGenWorkspaceSwitcher,
  NoteGenOutlinePanel,
  NoteGenOutlineSettings,
  noteGenOutlineFixture,
  type NoteGenReplicaLanguage,
  type NoteGenSyncIndicatorState,
  type NoteGenWorkspace,
} from "@/components/notegen"
import { AiHubMixLink } from "@/components/notegen/aihubmix-link"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

const titleBarModes = [
  ["record-tools", "记录工具", "Capture tools"],
  ["writing-tools", "写作工具", "Writing tools"],
  ["agent-tools", "Agent 工具", "Agent tools"],
  ["canvas-tools", "画布工具", "Canvas tools"],
] as const

const syncIndicatorStates: NoteGenSyncIndicatorState[] = ["local", "not-configured", "unavailable", "checking", "ready", "syncing", "failed", "synced"]

export function NoteGenComponentGallery({ lang }: { lang: NoteGenReplicaLanguage }) {
  const [workspace, setWorkspace] = useState<NoteGenWorkspace>("records")
  const [enabled, setEnabled] = useState(true)
  const [theme, setTheme] = useState("system")
  const text = (cn: string, en: string) => lang === "en" ? en : cn
  const chartRows = [3200, 4100, 3600, 4800, 3900, 4500].map((value, index) => ({
    month: lang === "en" ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun"][index] : `${index + 1}月`, value,
  }))
  const chartNote = {
    title: text("半年支出记录.md", "Half-year expenses.md"),
    path: text("生活/半年支出记录.md", "Personal/Half-year expenses.md"), rows: chartRows,
  }

  const navigation = [
    ["desktop", text("完整应用", "Desktop app")],
    ["recent", text("近期更新", "Recent updates")],
    ["chrome", text("窗口与工具栏", "Chrome and toolbars")],
    ["workspaces", text("核心工作区", "Core workspaces")],
    ["release-details", text("编辑与截图细节", "Editor and screenshot details")],
    ["mobile", text("移动端", "Mobile")],
    ["overlays", text("弹窗与状态", "Overlays and states")],
    ["settings-primitives", text("设置组件", "Settings primitives")],
    ["settings", text("完整设置页", "Settings page")],
  ]

  return (
    <main className="min-h-screen bg-muted/20 text-foreground">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
            {text("NoteGen 组件画廊", "NoteGen component gallery")}
          </h1>

          <nav className="flex flex-wrap gap-2" aria-label={text("页面目录", "Page sections")}>
            {navigation.map(([href, label]) => (
              <Button key={href} variant="outline" size="sm" asChild>
                <a href={`#${href}`}>{label}</a>
              </Button>
            ))}
          </nav>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <GallerySection
          id="desktop"
          eyebrow="01 · NoteGenDesktopReplica"
          title={text("完整桌面应用", "Complete desktop app")}
        >
          <div className="mx-auto w-full max-w-6xl">
            <DesktopScaledPreview baseWidth={1152}>
              <NoteGenDesktopReplica lang={lang} autoCycle={false} />
            </DesktopScaledPreview>
          </div>
        </GallerySection>

        <GallerySection id="recent" eyebrow="NoteGen 0.41.0" title={text("近期更新", "Recent updates")}>
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <ComponentCard title={text("历史对话与归档", "Chat history and archive")}>
              <NoteGenConversationHistory lang={lang} />
            </ComponentCard>
            <ComponentCard title={text("定时任务", "Scheduled tasks")}>
              <NoteGenConversationSchedule lang={lang} />
            </ComponentCard>
            <ComponentCard title={text("语音输入与自动关联", "Voice input and linked content")}>
              <VoiceExample lang={lang} />
            </ComponentCard>
            <ComponentCard title={text("任务管理与执行结果", "Manage tasks and review results")}>
              <NoteGenConversationSchedule lang={lang} initialState="result" />
            </ComponentCard>
            <ComponentCard desktopWidth={720} title={text("文件路径与外部更改", "File paths and external edits")}>
              <NoteGenDiskReload lang={lang} />
            </ComponentCard>
            <ComponentCard title={text("MCP 监听范围", "MCP listen address")}>
              <div className="relative min-h-72" data-notegen-settings-boundary><NoteGenMcpHost lang={lang} /></div>
            </ComponentCard>
          </div>
          <div className="mt-5 grid gap-5">
            <ComponentCard title={text("语音设置", "Audio settings")} desktopWidth={868}>
              <div className="rounded-xl border bg-background"><NoteGenAudioSettings lang={lang} /></div>
            </ComponentCard>
            <ComponentCard title={text("Wiki 知识图谱与维护队列", "Wiki graph and maintenance queue")}>
              <div className="h-[590px] overflow-hidden rounded-xl border"><NoteGenWikiWorkspace lang={lang} initialState="issues" /></div>
            </ComponentCard>
          </div>
        </GallerySection>

        <GallerySection
          id="chrome"
          eyebrow="02 · App chrome"
          title={text("窗口、菜单与工具栏", "Window chrome, menus, and toolbars")}
          description={text(
            "应用外壳被拆成更小的结构组件，可以只展示标题栏、工具条或某一个工作区入口。",
            "The app shell is split into smaller structural components, so a scene can show only a title bar, toolbar, or workspace switcher."
          )}
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <ComponentCard desktopWidth={560} title="NoteGenWindowTitleBar" description={text("完整窗口标题栏", "Full window title bar")}>
              <div className="overflow-hidden rounded-lg border bg-background">
                <NoteGenWindowTitleBar lang={lang} />
                <div className="flex h-24 items-center justify-center text-xs text-muted-foreground">
                  {text("内容区域", "Content area")}
                </div>
              </div>
            </ComponentCard>

            <ComponentCard desktopWidth={560} title="NoteGenWorkspaceSwitcher" description={text("可交互的工作区入口", "Interactive workspace navigation")}>
              <div className="flex min-h-32 items-center justify-center rounded-lg border bg-background">
                <NoteGenWorkspaceSwitcher lang={lang} value={workspace} onValueChange={setWorkspace} />
              </div>
            </ComponentCard>

            {(["windows", "linux"] as const).map((platform) => (
              <ComponentCard key={platform} desktopWidth={760} title={`NoteGenWindowTitleBar · ${platform}`} description={text("系统窗口控制在右侧", "Window controls on the right")}>
                <div className="overflow-hidden rounded-lg border bg-background">
                  <NoteGenWindowTitleBar lang={lang} platform={platform} />
                  <div className="flex h-10 items-center px-4 text-xs text-muted-foreground">{text("普通窗口 / 下方为最大化后的还原图标", "Normal window / maximized restore icon below")}</div>
                  <NoteGenWindowTitleBar lang={lang} platform={platform} maximized />
                </div>
              </ComponentCard>
            ))}

            <ComponentCard desktopWidth={900} title="NoteGenMainStatusBar" description={text("统一同步、工作区、编辑器、插件槽位和模型入口", "Unified sync, workspace, editor, plugin slot, and model display")}>
              <div className="flex h-[390px] flex-col justify-end overflow-hidden rounded-lg border bg-background">
                <NoteGenMainStatusBar lang={lang} syncState="synced" syncPopoverOpen currentDocument={{ path: text("旅行/周末杭州行程.md", "Travel/Weekend in Paris.md"), provider: "GitHub", phase: "idle" }} showSyncHistory recentSyncActivity={text("最近同步成功：Markdown 文件 · 2026/10/27 09:40", "Last successful sync: Markdown files · 2026/10/27 09:40")} pluginSlot={<span className="px-1.5">{text("示例插件", "Example plugin")}</span>} />
              </div>
            </ComponentCard>

            <ComponentCard desktopWidth={560} title="NoteGenOutlinePanel" description={text("共享大纲：标题搜索、二三级折叠和无活动文档空态", "Shared outline: heading search, folding, and no-document state")}>
              <div className="grid h-[360px] grid-cols-2 overflow-hidden rounded-lg border"><NoteGenOutlinePanel lang={lang} items={noteGenOutlineFixture(lang)} activeId="2" className="border-r" /><NoteGenOutlinePanel lang={lang} documentAvailable={false} /></div>
            </ComponentCard>
            <ComponentCard desktopWidth={760} title="NoteGenOutlineSettings" description={text("编辑器内或左侧栏；默认启用和左右位置遵循条件展示", "Editor or sidebar placement with conditional enable and position controls")}>
              <div className="rounded-lg border bg-background p-4"><NoteGenOutlineSettings lang={lang} /></div>
            </ComponentCard>
            <ComponentCard desktopWidth={1152} title="NoteGenDesktopReplica · sidebar outline" description={text("完整场景的大纲标签与正文标题定位", "Sidebar outline and heading navigation in the full scene")}>
              <div className="h-[650px]"><NoteGenDesktopReplica lang={lang} initialWorkspace="writing" autoCycle={false} fill initialOutlineActive initialOutlinePreferences={{ placement: "sidebar", position: "right", enabled: false }} /></div>
            </ComponentCard>
            {(["left", "right"] as const).map(position => <ComponentCard key={position} desktopWidth={1152} title={`NoteGenDesktopReplica · editor outline ${position}`} description={text("编辑器内大纲固定状态；底部大纲入口可控制显隐", "Fixed editor outline placement with the status bar toggle")}>
              <div className="h-[650px]"><NoteGenDesktopReplica lang={lang} initialWorkspace="writing" autoCycle={false} fill panelLayout="two" initialOutlinePreferences={{ placement: "editor", position, enabled: true }} /></div>
            </ComponentCard>)}

            <ComponentCard title="NoteGenUnifiedSyncIndicator" description={text("固定状态样例；状态文字、小灯与展开箭头", "Fixed status labels, indicator lights, and expand arrows")}>
              <div className="flex flex-col gap-2 rounded-lg border bg-background p-3">
                {syncIndicatorStates.map((state) => (
                  <div key={state} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <NoteGenUnifiedSyncIndicator lang={lang} state={state} />
                    <span>{state}</span>
                  </div>
                ))}
              </div>
            </ComponentCard>

            {titleBarModes.map(([mode, cnLabel, enLabel]) => (
              <ComponentCard desktopWidth={560} key={mode} title={`NoteGenWindowTitleBar · ${mode}`} description={lang === "en" ? enLabel : cnLabel}>
                <div className="overflow-hidden rounded-lg border bg-background">
                  <NoteGenWindowTitleBar lang={lang} mode={mode} />
                  <div className="h-12" />
                </div>
              </ComponentCard>
            ))}

            <ComponentCard desktopWidth={560} title="NoteGenReplicaToolbar" description={text("任意组合的工具按钮", "Freely composable tool buttons")}>
              <div className="overflow-hidden rounded-lg border bg-background">
                <NoteGenReplicaToolbar label={text("示例工具栏", "Example toolbar")}>
                  <NoteGenReplicaIconButton icon={FilePlus} label={text("新建文件", "New file")} />
                  <NoteGenReplicaIconButton icon={FolderPlus} label={text("新建文件夹", "New folder")} />
                  <NoteGenReplicaIconButton icon={Search} label={text("搜索", "Search")} active />
                  <Separator orientation="vertical" className="mx-1 h-4" />
                  <NoteGenReplicaIconButton icon={PanelLeft} label={text("左侧栏", "Left sidebar")} />
                  <NoteGenReplicaIconButton icon={PanelRight} label={text("右侧栏", "Right sidebar")} />
                  <NoteGenReplicaIconButton icon={Cloud} label={text("同步", "Sync")} />
                </NoteGenReplicaToolbar>
                <div className="h-16" />
              </div>
            </ComponentCard>

            <ComponentCard desktopWidth={560} title="Frame · Panel · MenuGroup" description={text("用于自定义文档场景的结构原语", "Structural primitives for custom documentation scenes")}>
              <NoteGenReplicaFrame fill className="h-28 shadow-none">
                <div className="grid h-full grid-cols-[38%_1fr]">
                  <NoteGenReplicaPanel className="border-r bg-sidebar p-2">
                    <NoteGenReplicaMenuGroup label={text("示例菜单", "EXAMPLE MENU")}>
                      <div className="flex h-7 items-center gap-2 rounded-md bg-sidebar-accent px-2 text-[10px] font-medium">
                        <CalendarDays className="size-3.5" />
                        {text("今日记录", "Today")}
                      </div>
                    </NoteGenReplicaMenuGroup>
                  </NoteGenReplicaPanel>
                  <NoteGenReplicaPanel className="items-center justify-center text-muted-foreground">
                    {text("自定义内容", "Custom content")}
                  </NoteGenReplicaPanel>
                </div>
              </NoteGenReplicaFrame>
            </ComponentCard>
          </div>
        </GallerySection>

        <GallerySection
          id="workspaces"
          eyebrow="03 · Workspace replicas"
          title={text("记录、写作、Agent 与画布", "Capture, writing, Agent, and canvas")}
          description={text("每个工作区都由更小的列表、工具栏、内容区和状态组件组合而成。", "Each workspace is composed from smaller lists, toolbars, content areas, and state components.")}
        >
          <div className="grid gap-6">
            <ComponentCard desktopWidth={1152} title="NoteGenRecordWorkspace · NoteGenTagManagementReplica" description={text("上方层级标签树，下方所选标签与子级的记录；可拖动分隔条、右键管理标签", "Hierarchical tags above matching records; drag the divider or right-click a tag to manage it")}><div className="h-[520px] overflow-hidden rounded-lg border"><NoteGenRecordWorkspace lang={lang} /></div></ComponentCard>
            <ComponentCard desktopWidth={1152} title="NoteGenEditorWorkspace" description={text("文件树、标签页与 Markdown 编辑器", "File tree, tabs, and Markdown editor")}><div className="h-[520px] overflow-hidden rounded-lg border"><NoteGenEditorWorkspace lang={lang} /></div></ComponentCard>
            <div className="grid gap-6 xl:grid-cols-2">
              <ComponentCard desktopWidth={552} title="NoteGenAgentPanel" description={text("共享消息、工具分组、上下文与输入框；展开已处理可查看轨迹", "Shared messages, grouped tools, context, and composer; expand Processed to inspect the trace")}><div className="h-[560px] overflow-hidden rounded-lg border"><NoteGenAgentPanel lang={lang} /></div></ComponentCard>
              <ComponentCard desktopWidth={760} title="NoteGenAgentComposer · interactive" description={text("可交互的添加、引用、技能、工具与权限菜单；只更新演示数据", "Interactive add, context, skills, tools, and permission menus using local fixture data")}><div className="h-[520px]"><NoteGenReplicaFrame fill><div className="flex h-full flex-col justify-end"><NoteGenAgentComposer lang={lang} defaultContexts={[{ id: "file:review", kind: "file", label: text("项目复盘.md", "Project review.md") }]} /></div></NoteGenReplicaFrame></div></ComponentCard>
              {(["add", "commands", "resources", "skills", "tools", "model", "mcp", "permission", "running", "approval", "questions", "history", "stopped", "error"] as NoteGenChatScene[]).map(scene => <ComponentCard key={scene} desktopWidth={760} title={`NoteGenChatFeatureScene · ${scene}`} description={text("固定状态，无自动轮播；菜单与事件参数由场景控制", "Fixed state without auto-cycling; the scene controls menus and trace inputs")}><NoteGenChatFeatureScene lang={lang} scene={scene} /></ComponentCard>)}
              {(["complete", "preview", "text", "text-streaming", "fallback", "media", "artifacts", "opening", "saving", "partial", "missing", "mobile", "action-error"] as ResponseScene[]).map(scene => <ComponentCard key={`response-${scene}`} desktopWidth={760} title={`NoteGenChatResponseScene · ${scene}`} description={text("结构化回复与生成文件固定状态；仅本地演示回调", "Fixed structured response and generated file states; local demo callbacks only")}><NoteGenChatResponseScene lang={lang} scene={scene} /></ComponentCard>)}
              <ComponentCard desktopWidth={1120} title="NoteGenDesktopReplica · structured response" description={text("完整桌面复用同一份结果组件", "The full desktop shares the response renderer")}><NoteGenDesktopReplica lang={lang} autoCycle={false} initialWorkspace="writing" chatExample={{ question: text("整理项目资料", "Review the project notes"), answer: "", response: { blocks: noteGenResponseFixture(lang) } }} /></ComponentCard>
              <ComponentCard desktopWidth={760} title="NoteGenApprovalPanel · warning" description={text("警告始终可见，参数可折叠；取消、单次确认与会话授权", "Warnings remain visible with collapsible parameters and approval scopes")}><NoteGenApprovalPanel lang={lang} embedded={false} title={text("确认安装第三方 Skill", "Confirm third-party Skill installation")} summary="example-skill · global" confirmLabel={text("继续安装", "Continue installation")} warnings={[{ message: text("此技能包含脚本，请检查来源与内容。", "This Skill contains scripts. Review its source and contents."), paths: ["scripts/prepare.py"] }]} fields={[{ label: text("来源", "Source"), value: "https://example.com/skill.zip" }]} canApproveForSession /></ComponentCard>
              <ComponentCard desktopWidth={552} title="NoteGenQuestionPanel · multiple" description={text("第二题多选；未选择时完成按钮禁用，选择后显式提交", "Second question with multiple choices; completion requires a selection")}><NoteGenQuestionPanel lang={lang} questions={noteGenQuestionFixture(lang)} defaultAnswers={{ format: [text("简短摘要", "Short summary")] }} questionIndex={1} /></ComponentCard>
              <ComponentCard desktopWidth={552} title="NoteGenQuestionPanel · cancelled" description={text("只读历史：取消、未作答与已选项展示", "Read-only recorded answers, cancellation, and unanswered options")}><NoteGenQuestionPanel lang={lang} questions={noteGenQuestionFixture(lang)} state="cancelled" answers={{ format: [text("简短摘要", "Short summary")] }} /></ComponentCard>
              {(["loading", "disabled", "empty", "no-model"] as const).map(state => <ComponentCard key={state} desktopWidth={760} title={`NoteGenAgentComposer · ${state}`} description={text("条件状态固定样例：加载、技能关闭、空列表或未配置模型", "Fixed conditional loading, disabled Skills, empty list, or missing-model state")}><div className="h-[450px]"><NoteGenReplicaFrame fill><div className="flex h-full flex-col justify-end"><NoteGenAgentComposer lang={lang} menu={state === "no-model" ? "tools" : "skill"} contextState={state === "loading" ? "loading" : state === "disabled" ? "disabled" : "ready"} options={state === "empty" ? [] : undefined} hasModel={state !== "no-model"} loadingRotation={state === "loading" ? 0 : undefined} /></div></NoteGenReplicaFrame></div></ComponentCard>)}
              <ComponentCard desktopWidth={440} title="NoteGenChatEmpty" description={text("空白对话：淡网格、快速开始与可选最近对话", "Empty conversation with a subtle grid, quick prompts and optional recent conversations")}><div style={{ height: 560 }}><NoteGenChatEmpty lang={lang} recentConversations={[{ title: lang === "en" ? "Help me write a note" : "帮我写一篇笔记", preview: text("提纲已整理，可以从用户反馈开始写。", "The outline starts with user feedback."), time: lang === "en" ? "1 hour ago" : "1 小时前" }]} /></div></ComponentCard>
              <ComponentCard desktopWidth={440} title="NoteGenChatExampleReplica · context usage" description={text("固定模拟数字：已确认模型容量、有历史消息，展示真实上下文占用圆环及其提示；点击仅触发演示回调", "Fixed simulated values with confirmed capacity and message history; the context ring exposes a display callback")}><div className="ng-model-settings"><NoteGenChatExampleReplica lang={lang} title={text("周末行程", "Weekend trip")} question={text("周六出发，预算两千，不吃海鲜。", "Leave Saturday, budget 2,000, no seafood.")} answer={text("好的，我会按这些条件安排行程。", "I'll plan the trip with those constraints.")} contextUsage={{ usedTokens: 104960, contextWindow: 128000, usedPercent: 82, tooltipOpen: true }} /></div></ComponentCard>
              <ComponentCard desktopWidth={1360} title="NoteGenKnowledgeSettingsDialog" description={text("知识库检索模型、索引状态和来源设置（固定模拟数据）", "Retrieval models, index status and source controls with fixed demo data")}><div className="ng-skill-workspace" style={{ position: "relative", width: 1360, height: 720 }}><NoteGenKnowledgeSettingsDialog lang={lang} /></div></ComponentCard>
              <ComponentCard desktopWidth={552} title="NoteGenKnowledgeSources" description={text("文章与记录参考来源、原文展开与入口", "Referenced articles and records with original content")}><div className="ng-skill-workspace" style={{ width: "100%", height: "auto", padding: 16 }}><NoteGenKnowledgeSources lang={lang} expanded sources={[{ type: "article", title: text("发布会议.md", "Release meeting.md"), content: text("原定 10 月 12 日发布。", "Originally scheduled for October 12."), expanded: true }, { type: "record", title: text("发布调整", "Release adjustment"), content: text("调整至 10 月 15 日。", "Moved to October 15.") }]} /></div></ComponentCard>
              <ComponentCard desktopWidth={1360} title="NoteGenSkillsSettingsDialog" description={text("设置-技能：工作区与全局技能、安装入口和启用状态", "Settings–Skills: workspace/global lists, installation entries and enable state")}><div className="ng-skill-workspace" style={{ position: "relative", width: 1360, height: 720 }}><NoteGenSkillsSettingsDialog lang={lang} skills={[{ name: "meeting-notes", description: lang === "en" ? "Summarize meeting notes, decisions and action items." : "将会议记录整理成讨论要点、决定与待办事项。", enabled: true }]} /></div></ComponentCard>
              {(["history", "mobile-hidden", "mobile-visible", "summary", "translation-menu", "translated", "translating", "copied", "read-loading", "reading", "recorded", "convert", "clipboard", "generating"] as MessageScene[]).map(scene => <ComponentCard key={`actions-${scene}`} desktopWidth={scene.startsWith("mobile") ? 390 : 760} title={`NoteGenMessageActionsScene · ${scene}`} description={text("消息操作栏固定状态；历史消息支持悬停、聚焦或移动端点按", "Fixed message actions; hover/focus desktop history or tap mobile messages")}><NoteGenMessageActionsScene lang={lang} scene={scene} /></ComponentCard>)}
              {(["global", "workspace", "empty", "discover", "discover-loading", "discover-error", "discover-empty", "install", "inspect-loading", "inspect-error", "installing", "environment", "environment-loading", "environment-missing", "environment-installing", "environment-error", "mobile"] as SkillsScene[]).map(scene => <ComponentCard key={`skills-${scene}`} desktopWidth={scene === "mobile" ? 390 : 980} title={`NoteGenSkillsSettingsScene · ${scene}`} description={text("全局、本地、发现与运行环境；安装和状态均使用固定演示数据", "Global, Local, Discover, and runtimes with fixed installation/status fixtures")}><NoteGenSkillsSettingsScene lang={lang} scene={scene} /></ComponentCard>)}
              {(["installed", "empty", "loading", "initialization-error", "market", "market-loading", "market-error", "stale", "incompatible", "permissions", "install-review", "enabling", "failure", "revoked", "updates", "developer", "mobile"] as PluginScene[]).map(scene => <ComponentCard key={`plugins-${scene}`} desktopWidth={980} title={`NoteGenPluginSettingsScene · ${scene}`} description={text("插件设置、权限与更新的固定状态；不加载插件代码", "Fixed plugin settings, permissions, and updates; no plugin code is loaded")}><NoteGenPluginSettingsScene lang={lang} scene={scene} /></ComponentCard>)}
              {(["tabs", "readonly", "browser-start", "browser-library-loading", "browser-loading", "browser-content", "browser-error", "browser-unavailable", "plugin", "plugin-loading", "plugin-error", "plugin-disabled", "plugin-missing", "terminal", "terminal-denied", "terminal-ended", "block", "text-color", "highlight", "format-result", "nonconvertible"] as EditorScene[]).map(scene => <ComponentCard key={`editor-${scene}`} desktopWidth={1120} title={`NoteGenEditorFeatureScene · ${scene}`} description={text("共享标签、浏览器、插件、终端与选区工具；内容均为本地固定示例", "Shared tabs, browser, plugin, terminal, and selection tools with prepared local content")}><NoteGenEditorFeatureScene lang={lang} scene={scene} /></ComponentCard>)}
              <ComponentCard desktopWidth={1120} title="NoteGenDesktopReplica · browser" description={text("完整桌面使用共享标签与浏览器面板", "Full desktop with shared tabs and browser panel")}><NoteGenDesktopReplica lang={lang} autoCycle={false} initialWorkspace="writing" editorExample={{ tabs: { tabs: noteGenEditorTabsFixture(lang), activeId: "browser" }, content: <NoteGenBrowserPanel lang={lang} /> }} /></ComponentCard>
              <ComponentCard desktopWidth={1360} title="NoteGenMcpRecordWorkspace" description={text("MCP 记录结果：固定示例数据，完整 PC 工作台", "MCP record result: fixed demo data, full desktop workspace")}><NoteGenMcpRecordWorkspace lang={lang} title={text("项目调研结论", "Project findings")} content={text("先完成模板，再检查文案，最后确定上线日期。", "Finish the template, review the copy, then confirm the launch date.")} tag={text("项目调研", "Research")} time="2026-10-02 14:00" /></ComponentCard>
              <ComponentCard desktopWidth={1360} title="NoteGenMemoriesSettingsDialog" description={text("记忆管理：自动生成、状态筛选、记忆表单和操作菜单（固定模拟数据）", "Memory management: generation, status filters, forms and actions with fixed demo data")}><div className="ng-skill-workspace" style={{ position: "relative", width: 1360, height: 720 }}><NoteGenMemoriesSettingsDialog lang={lang} memories={[{ id: "writing", content: lang === "en" ? "Give the conclusion first, then list the steps." : "回答先给结论，再列出操作步骤。", kind: "preference", scope: "global", status: "active", always: true }]} /></div></ComponentCard>
              <ComponentCard desktopWidth={1360} title="NoteGenMcpSettingsDialog" description={text("MCP：访问 NoteGen、本机服务和连接配置（展示状态）", "MCP: local access and connection config (display only)")}><div className="ng-skill-workspace" style={{ position: "relative", width: 1360, height: 720 }}><NoteGenMcpSettingsDialog lang={lang} state="running" /></div></ComponentCard>
              <ComponentCard desktopWidth={552} title="NoteGenSkillCandidateChoice" description={text("Agent 单选提问：多个技能候选与选中状态", "Agent single-choice panel with multiple Skill candidates")}><div className="ng-skill-workspace" style={{ width: "100%", height: "auto" }}><NoteGenSkillCandidateChoice lang={lang} selected="meeting-notes" candidates={[{ name: "meeting-notes", description: text("整理会议要点、决定和待办事项。", "Organize meeting topics, decisions and action items."), source: "Azure-Samples / agent-skills-dotnet-demo" }, { name: "summarize-meeting", description: text("将会议转录整理为结构化摘要。", "Produce a structured summary from a transcript."), source: "tomzx / agents" }, { name: "doc-coauthoring", description: text("协作编写文档与决策记录。", "Collaborate on documents and decision records."), source: "anthropics / skills" }]} /></div></ComponentCard>
              <ComponentCard desktopWidth={552} title="NoteGenSkillInstallApproval" description={text("第三方 Skill 安装来源、固定版本、范围与确认；展示状态不执行安装", "Source, revision, scope, and confirmation; display only")}><div className="ng-skill-workspace" style={{ width: "100%", height: "auto" }}><NoteGenSkillInstallApproval lang={lang} value={{ kind: "remote", name: "example-skill", source: "https://example.com/skill.zip", revision: "example-revision", scope: "global" }} /></div></ComponentCard>
              <ComponentCard desktopWidth={552} title="NoteGenCanvasWorkspace" description={text("画布项目、节点、连线和画布工具", "Canvas projects, nodes, edges, and canvas tools")}><div className="h-[560px] overflow-hidden rounded-lg border"><NoteGenCanvasWorkspace lang={lang} /></div></ComponentCard>
            </div>
            <ComponentCard desktopWidth={1152} title="NoteGenAppShell" description={text("当前桌面外壳：平台窗口控制、记录工具与全局统一状态栏", "Current desktop shell with platform controls, capture tools, and one unified status bar")}><NoteGenAppShell lang={lang}><div className="grid h-full grid-cols-[28%_42%_30%]"><div className="border-r"><NoteGenRecordWorkspace lang={lang} /></div><div className="border-r"><NoteGenEditorWorkspace lang={lang} /></div><NoteGenAgentPanel lang={lang} /></div></NoteGenAppShell></ComponentCard>
            {(["notes-open", "edit", "appearance", "export"] as const).map(phase => <ComponentCard key={`chart-${phase}`} desktopWidth={1360} title={`NoteGenChartWorkspace · ${phase}`} description={text("固定示例：引用半年支出笔记，编辑 JSON 数据，将六月改为 4200，选择折线和暖色，再查看画布导出菜单；无模型或文件调用。", "Fixed demo: select an expense note, edit JSON to change June to 4,200, use a warm line chart, and inspect canvas export options. No AI or file calls.")}><NoteGenChartWorkspace lang={lang} state={{ phase, selected: phase === "appearance", paletteMenuOpen: phase === "appearance" }} note={chartNote} chart={{ title: text("半年支出", "Half-year expenses"), type: phase === "appearance" || phase === "export" ? "line" : "bar", rows: phase === "appearance" || phase === "export" ? chartRows.map((row, index) => index === 5 ? { ...row, value: 4200 } : row) : chartRows, palette: phase === "appearance" || phase === "export" ? "warm" : "system" }} /></ComponentCard>)}
            {(["note-canvas-dragging", "note-canvas-embedded"] as const).map(phase => <ComponentCard key={phase} desktopWidth={1360} title={`NoteGenChartWorkspace · ${phase}`} description={text("从左侧画布卡片拖入所见即所得笔记，生成静态图片；原笔记六月仍为 4500，图表为 4200，插图不自动跟随画布变化。", "Drag a canvas card into the visual note editor to insert a static image. June remains 4,500 in the note and 4,200 in the chart; the image does not track later canvas edits.")}><NoteGenChartWorkspace lang={lang} state={{ phase, drag: phase === "note-canvas-dragging" ? { x: 530, y: 380, overEditor: true } : undefined, noteScroll: phase === "note-canvas-embedded" ? 320 : 0 }} note={chartNote} chart={{ title: text("半年支出", "Half-year expenses"), type: "line", rows: chartRows.map((row, index) => index === 5 ? { ...row, value: 4200 } : row), palette: "warm" }} /></ComponentCard>)}
          </div>
        </GallerySection>

        <GallerySection
          id="release-details"
          eyebrow="v0.39.0 · Fixed source states"
          title={text("编辑器、桌面截图与文件夹引用", "Editor, desktop screenshots, and folder references")}
          description={text("固定模拟资料：当前源码中的颜色菜单、标题转换、侧栏大纲、标题折叠、表格工具条、截图与贴图，以及引用文件夹。自然宽 900px；主正文按演示编辑器字号设置为 26px，菜单保持产品尺寸。", "Fixed simulated data showing color menus, heading conversion, outline, folding, table actions, screenshot annotation, pinned images, and folder references. Natural width: 900px. Demo document font: 26px; controls retain product dimensions.")}
        >
          <div className="grid gap-6 xl:grid-cols-2">
            {(["color-menu", "color-result", "heading-menu", "heading-result", "outline-open", "outline-folded", "outline-jump", "table-menu", "table-result"] as const).map(state => <ComponentCard key={state} desktopWidth={900} title={`NoteGenEditorReleaseReplica · ${state}`} description={text("纯展示固定状态，无文件或编辑器副作用；视频由外部时间轴控制。", "Display-only fixed state with no file or editor effects; the video timeline controls presentation.")}><NoteGenEditorReleaseReplica state={state} lang={lang} height={740} contentFontSize={26} /></ComponentCard>)}
            {(["annotate", "pin"] as const).map(state => <ComponentCard key={state} desktopWidth={900} title={`NoteGenScreenshotReplica · ${state}`} description={text("代码绘制的模拟屏幕；工具顺序与当前桌面截图源码一致。", "Code-rendered simulated screen; tool order follows the current desktop screenshot source.")}><NoteGenScreenshotReplica state={state} lang={lang} height={740} /></ComponentCard>)}
            {(["folder-select", "folder-context", "folder-answer"] as const).map(state => <ComponentCard key={state} desktopWidth={900} title={`NoteGenChatFolderReplica · ${state}`} description={text("固定的项目复盘文件夹与模拟回答；不读取文件，不发送请求。", "A fixed project-review folder and simulated reply; no files are read and no requests are sent.")}><NoteGenChatFolderReplica state={state} lang={lang} height={740} /></ComponentCard>)}
            {(["review", "confirm", "progress", "recovery", "completed"] as const).map(state => <ComponentCard key={`sync-${state}`} desktopWidth={900} title={`NoteGenSyncSwitchReplica · ${state}`} description={text("平台切换、差异、冲突选择、进度与中断重试；固定示例，不实际同步。", "Provider switching, differences, conflict choices, progress, and interrupted retry. Fixed examples; no sync occurs.")}><NoteGenSyncSwitchReplica state={state} lang={lang} /></ComponentCard>)}
            {(["confirm", "bound"] as const).map(state => <ComponentCard key={`repo-${state}`} desktopWidth={900} title={`NoteGenWorkspaceRepoReplica · ${state}`} description={text("非默认工作区与仓库绑定，仅同步该工作区文件。", "Repository binding for a non-default workspace; only that workspace's files are included.")}><NoteGenWorkspaceRepoReplica state={state} lang={lang} /></ComponentCard>)}
            <ComponentCard desktopWidth={900} title="NoteGenDocumentSyncReplica · menu" description={text("底部同步入口、当前文档与上传/获取远端版本菜单。", "Bottom sync entry, current document, and upload/download actions.")}><NoteGenDocumentSyncReplica state="menu" lang={lang} /></ComponentCard>
            {(["source", "preview", "export-menu", "exported"] as const).map(state => <ComponentCard key={`code-${state}`} desktopWidth={900} title={`NoteGenPluginCodeBlockReplica · ${state}`} description={text("已启用 Graphviz 的固定模拟状态；DOT 源码与 SVG 预览，SVG 来源才允许 SVG 导出。", "Fixed simulation of an enabled Graphviz renderer with DOT source and SVG preview. SVG export requires SVG output.")}><NoteGenPluginCodeBlockReplica state={state} lang={lang} svgAvailable /></ComponentCard>)}
            {(["tag-create", "tag-selected", "quick-capture", "saved"] as const).map(state => <ComponentCard key={`capture-${state}`} desktopWidth={900} title={`NoteGenRecordCaptureReplica · ${state}`} description={text("创建记录时新建标签、选中新标签与快捷窗口使用同一标签。", "Create a tag while capturing, select it, and use the same tag in quick capture.")}><NoteGenRecordCaptureReplica state={state} lang={lang} /></ComponentCard>)}
            <ComponentCard desktopWidth={900} title="NoteGenSponsoredQuotaReplica · available" description={text("固定示例剩余 72%；不读取真实余额，不承诺具体额度。", "Fixed 72% example, without reading real usage or promising an allowance.")}><NoteGenSponsoredQuotaReplica lang={lang} remainingPercent={72} /></ComponentCard>
            {(["folder-menu", "expanded", "root-menu", "collapsed", "deleting", "delete-partial", "deleted"] as const).map(state => <ComponentCard key={`tree-${state}`} desktopWidth={900} title={`NoteGenFileTreeReleaseReplica · ${state}`} description={text("目录右键展开/折叠、删除进度与部分失败保留；固定示例，无文件操作。", "Folder expansion/collapse, deletion progress, and retained failures. Fixed examples; no file actions.")}><NoteGenFileTreeReleaseReplica state={state} lang={lang} /></ComponentCard>)}
            {(["long-document", "ai-preview", "document-switched"] as const).map(state => <ComponentCard key={`review-${state}`} desktopWidth={900} title={`NoteGenEditorReviewReleaseReplica · ${state}`} description={text("长文档滚动与 AI 修改预览的格式、公式状态；文档切换仅为模拟状态。", "Long-document scrolling and formatted AI edit previews, including formulas; document switching is simulated.")}><NoteGenEditorReviewReleaseReplica state={state} lang={lang} /></ComponentCard>)}
          </div>
        </GallerySection>

        <GallerySection
          id="mobile"
          eyebrow="04 · Mobile replicas"
          title={text("移动端核心页面", "Core mobile screens")}
          description={text("移动端使用独立的手机框架、状态栏、页面标题和底部导航，可按 screen 属性直接切换展示。", "Mobile uses a dedicated device frame, status bar, headers, and dock. Select a screen through a single prop.")}
        >
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {(["capture", "chat", "writing", "canvas", "me", "settings", "settings-general"] as const).map((screen) => <ComponentCard key={screen} title={`Mobile · ${screen}`} description={text("代码实时渲染", "Rendered live from code")}><NoteGenMobileReplica lang={lang} screen={screen} /></ComponentCard>)}
            {(["tools", "model", "prompt", "mcp", "add", "resource", "skill", "command", "permission"] as NonNullable<NoteGenMobileChatSheet>[]).map(state => <ComponentCard key={`mobile-chat-${state}`} title={`Mobile chat · ${state}`} description={text("手机画面内的固定抽屉与候选列表", "Fixed drawer and picker states inside the phone")}><NoteGenMobileReplica lang={lang} screen="chat" chatState={state} /></ComponentCard>)}
            <ComponentCard title="Mobile chat · no model" description={text("未配置模型时禁用添加入口并隐藏推理滑块", "Without a model, Add is disabled and reasoning is hidden")}><NoteGenMobileReplica lang={lang} screen="chat" chatState="tools" chatProps={{ hasModel: false, models: [] }} /></ComponentCard>
            <ComponentCard title="Mobile chat · unsupported reasoning" description={text("模型不支持推理等级时不显示滑块", "Hide the slider when reasoning is unsupported")}><NoteGenMobileReplica lang={lang} screen="chat" chatState="tools" chatProps={{ reasoningSupported: false }} /></ComponentCard>
            <ComponentCard title="Mobile chat · model next turn" description={text("运行中切换模型显示当前与下一轮模型", "While running, show the current and next-turn model")}><NoteGenMobileReplica lang={lang} screen="chat" chatState="tools" chatProps={{ running: true, activeModel: "model-a", model: "model-b" }} /></ComponentCard>
            <ComponentCard title="Mobile chat · MCP empty" description={text("没有启用的 MCP 服务器", "No enabled MCP servers")}><NoteGenMobileReplica lang={lang} screen="chat" chatState="mcp" chatProps={{ servers: [] }} /></ComponentCard>
            <ComponentCard title="Mobile chat · MCP connecting" description={text("连接中与已选择状态", "Connecting and selected states")}><NoteGenMobileReplica lang={lang} screen="chat" chatState="mcp" chatProps={{ servers: [{ id: "search", label: "Search", type: "sse", status: "connecting" }], selectedServerIds: ["search"] }} /></ComponentCard>
            <ComponentCard title="Mobile chat · skills disabled" description={text("技能关闭后的候选空态", "Skill picker when Skills are disabled")}><NoteGenMobileReplica lang={lang} screen="chat" chatState="skill" chatProps={{ contextState: "disabled" }} /></ComponentCard>
            <ComponentCard title="Mobile chat · loading" description={text("候选列表加载中", "Loading context choices")}><NoteGenMobileReplica lang={lang} screen="chat" chatState="resource" chatProps={{ contextState: "loading", options: [], loadingRotation: 0 }} /></ComponentCard>
            <ComponentCard title="Mobile chat · all added" description={text("已添加所有可用资源", "All available resources already added")}><NoteGenMobileReplica lang={lang} screen="chat" chatState="resource" chatProps={{ defaultContexts: noteGenComposerOptions(lang) }} /></ComponentCard>
          </div>
        </GallerySection>

        <GallerySection
          id="overlays"
          eyebrow="05 · Dialogs and states"
          title={text("全局弹窗、录音与同步状态", "Global dialogs, recording, and sync states")}
          description={text("用于文档说明搜索、录音、同步、冲突、图片预览和关闭确认等瞬时界面。", "Transient UI for documenting search, recording, sync, conflicts, image viewing, and close confirmation.")}
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <ComponentCard desktopWidth={552} title="NoteGenGlobalSearch" description={text("全局搜索面板", "Global search palette")}><NoteGenDialogBackdrop><NoteGenGlobalSearch lang={lang} /></NoteGenDialogBackdrop></ComponentCard>
            <ComponentCard desktopWidth={552} title="NoteGenRecordingOverlay" description={text("录音对话框", "Recording dialog")}><NoteGenDialogBackdrop><NoteGenRecordingOverlay lang={lang} /></NoteGenDialogBackdrop></ComponentCard>
            <ComponentCard desktopWidth={552} title="NoteGenSyncStatus" description={text("同步完成与冲突状态", "Sync and conflict states")}><div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border bg-muted/25 p-4"><NoteGenSyncStatus lang={lang} /><NoteGenSyncStatus lang={lang} state="conflict" /></div></ComponentCard>
            <ComponentCard desktopWidth={552} title="ImageViewer · Confirmation" description={text("图片预览与关闭确认", "Image viewer and close confirmation")}><NoteGenDialogBackdrop className="min-h-72"><NoteGenImageViewer lang={lang} /><div className="absolute bottom-4 right-4 z-20 w-64"><NoteGenConfirmationDialog lang={lang} /></div></NoteGenDialogBackdrop></ComponentCard>
            <ComponentCard desktopWidth={552} title="Update · Activity" description={text("更新提示与写作活动", "Update prompt and writing activity")}><div className="grid min-h-72 grid-cols-2 gap-3 rounded-xl border bg-muted/25 p-4"><NoteGenUpdatePrompt lang={lang} /><NoteGenActivityHeatmap lang={lang} /></div></ComponentCard>
          </div>
        </GallerySection>

        <GallerySection
          id="settings-primitives"
          eyebrow="06 · Settings primitives"
          title={text("从一个控件到完整设置分组", "From one control to a complete settings section")}
          description={text(
            "设置页的页面标题、分组、设置项和操作控件都可以单独导入，用真实组件还原任意设置文档。",
            "Page headers, sections, setting rows, and controls are all independently importable for accurate settings documentation."
          )}
        >
          <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
            <ComponentCard desktopWidth={448} title={text("独立控件", "Individual controls")} description="Switch · Select · SegmentedControl">
              <div className="flex min-h-56 flex-col items-start justify-center gap-6 rounded-lg border bg-background p-6">
                <div className="flex w-full items-center justify-between gap-4">
                  <span className="text-sm text-muted-foreground">NoteGenSettingSwitch</span>
                  <NoteGenSettingSwitch checked={enabled} onCheckedChange={setEnabled} label={text("启用", "Enabled")} />
                </div>
                <Separator />
                <div className="flex w-full items-center justify-between gap-4">
                  <span className="text-sm text-muted-foreground">NoteGenSettingSelect</span>
                  <NoteGenSettingSelect label={text("语言", "Language")} value={lang === "en" ? "English" : "中文"} />
                </div>
                <Separator />
                <div className="flex w-full flex-col gap-3">
                  <span className="text-sm text-muted-foreground">NoteGenSettingSegmentedControl</span>
                  <NoteGenSettingSegmentedControl
                    label={text("主题", "Theme")}
                    value={theme}
                    onValueChange={setTheme}
                    options={[
                      { value: "light", label: text("亮色", "Light"), icon: Sun },
                      { value: "dark", label: text("暗色", "Dark"), icon: Moon },
                      { value: "system", label: text("系统", "System"), icon: SunMoon },
                    ]}
                  />
                </div>
              </div>
            </ComponentCard>

            <ComponentCard desktopWidth={680} title="SettingsPage · SettingsSection · SettingRow" description={text("可嵌入文档的完整设置片段", "A complete settings fragment for documentation")}>
              <div className="h-[420px] overflow-hidden rounded-lg border bg-background text-[11px]">
                <NoteGenSettingsPage
                  icon={Settings}
                  title={text("常规设置", "General")}
                  description={text("配置应用的基本设置，包括界面主题、语言等选项。", "Configure app behavior, appearance, language, and display preferences.")}
                >
                  <NoteGenSettingsSection title={text("外观与语言", "Appearance and language")} description={text("调整主题、语言和全局字体", "Adjust theme, language, and app font")}>
                    <NoteGenSettingRow
                      icon={Palette}
                      title={text("主题", "Theme")}
                      description={text("选择应用的外观主题", "Choose the app appearance")}
                      action={<NoteGenSettingSegmentedControl label={text("主题", "Theme")} value={theme} onValueChange={setTheme} options={[{ value: "light", label: text("亮色", "Light"), icon: Sun }, { value: "dark", label: text("暗色", "Dark"), icon: Moon }, { value: "system", label: text("系统", "System"), icon: SunMoon }]} />}
                    />
                    <NoteGenSettingRow
                      icon={Languages}
                      title={text("语言", "Language")}
                      description={text("选择应用的显示语言", "Choose the display language")}
                      action={<NoteGenSettingSelect label={text("语言", "Language")} value={lang === "en" ? "English" : "中文"} />}
                    />
                    <NoteGenSettingRow
                      icon={Code2}
                      title={text("开发者模式", "Developer mode")}
                      description={text("显示开发工具和诊断信息", "Show developer tools and diagnostics")}
                      action={<NoteGenSettingSwitch checked={enabled} onCheckedChange={setEnabled} label={text("开发者模式", "Developer mode")} />}
                    />
                  </NoteGenSettingsSection>
                </NoteGenSettingsPage>
              </div>
            </ComponentCard>
          </div>
        </GallerySection>

        <GallerySection
          id="settings"
          eyebrow="07 · NoteGenSettingsReplica"
          title={text("完整设置页", "Complete settings page")}
          description={text(
            "搜索左侧设置项，切换导航，并操作常规设置中的主题与开关。这个完整场景也可以直接放进文档页面。",
            "Search the sidebar, switch sections, and interact with theme and behavior controls. This complete scene can also be embedded directly in documentation."
          )}
        >
          <DesktopScaledPreview baseWidth={1600}>
            <NoteGenSettingsDialogReplica lang={lang} className="h-[900px]" />
          </DesktopScaledPreview>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <ComponentCard desktopWidth={1120} title={<><AiHubMixLink /> · Connection</>} description={text("真实 CDN 平台列表与本地连接设置演示", "Live CDN platforms and local connection settings")}>
              <div className="h-[720px]"><NoteGenModelSettingsReplica lang={lang} /></div>
            </ComponentCard>
            <ComponentCard desktopWidth={1120} title={<><AiHubMixLink /> · Models</>} description={text("模型卡片、能力类型与高级参数", "Model cards, capability types, and advanced parameters")}>
              <div className="h-[720px]"><NoteGenModelSettingsReplica lang={lang} initialTab="models" /></div>
            </ComponentCard>
            <ComponentCard desktopWidth={1120} title="Model platforms · Empty" description={text("尚未添加平台的默认模型与选择状态", "Default models and selection state with no configured providers")}>
              <div className="h-[720px]"><NoteGenModelSettingsReplica lang={lang} initialProviders={[]} /></div>
            </ComponentCard>
            {(["platform", "connection", "chat-model", "connection-test", "select-chat", "chat-reply", "editor", "embedding", "rerank", "knowledge-models"] as const).map(step => <ComponentCard key={step} desktopWidth={1120} title={`Model setup · ${step}`} description={text("教程步骤的固定初始状态", "Fixed initial state for this tutorial step")}>
              <div className="h-[780px]"><NoteGenModelSetupScene lang={lang} step={step} /></div>
            </ComponentCard>)}
          </div>
        </GallerySection>
      </div>

      <footer className="border-t bg-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-10 text-sm text-muted-foreground sm:px-6 lg:px-8">
          <p className="font-medium text-foreground">@/components/notegen</p>
        </div>
      </footer>
    </main>
  )
}

function GallerySection({
  id,
  eyebrow,
  title,
  description,
  children,
}: {
  id: string
  eyebrow: string
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-8">
      <div className="mb-8 flex max-w-3xl flex-col gap-3">
        <p className="font-mono text-xs text-muted-foreground">{eyebrow}</p>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
        {description && <p className="text-pretty leading-7 text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  )
}

function ComponentCard({
  title,
  description,
  children,
  desktopWidth,
}: {
  title: ReactNode
  description?: string
  children: ReactNode
  desktopWidth?: number
}) {
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        {description ? (
          <details className="group min-w-0">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-sm font-mono text-sm font-semibold [&::-webkit-details-marker]:hidden">
              <span className="break-words [overflow-wrap:anywhere]">{title}</span>
              <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground group-open:rotate-180" />
            </summary>
            <CardDescription className="mt-2">{description}</CardDescription>
          </details>
        ) : <CardTitle className="font-mono text-sm">{title}</CardTitle>}
      </CardHeader>
      <CardContent>
        {desktopWidth ? <DesktopScaledPreview baseWidth={desktopWidth}>{children}</DesktopScaledPreview> : children}
      </CardContent>
    </Card>
  )
}

function DesktopScaledPreview({
  baseWidth,
  children,
}: {
  baseWidth: number
  children: ReactNode
}) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState({ scale: 1, height: 0, left: 0 })

  useEffect(() => {
    const viewport = viewportRef.current
    const canvas = canvasRef.current
    if (!viewport || !canvas) return

    const updateLayout = () => {
      const scale = Math.min(1, viewport.clientWidth / baseWidth)
      const scaledWidth = baseWidth * scale
      setLayout({
        scale,
        height: canvas.offsetHeight * scale,
        left: Math.max(0, (viewport.clientWidth - scaledWidth) / 2),
      })
    }

    updateLayout()
    const observer = new ResizeObserver(updateLayout)
    observer.observe(viewport)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [baseWidth])

  return (
    <div
      ref={viewportRef}
      className="relative w-full overflow-hidden"
      style={layout.height ? { height: layout.height } : undefined}
      data-notegen-desktop-preview
    >
      <div
        ref={canvasRef}
        className="absolute top-0 origin-top-left"
        style={{ width: baseWidth, left: layout.left, transform: `scale(${layout.scale})` }}
      >
        {children}
      </div>
    </div>
  )
}

function VoiceExample({ lang }: { lang: NoteGenReplicaLanguage }) {
  const [message, setMessage] = useState("")
  const en = lang === "en"
  return (
    <div data-notegen-replica="frame" className="relative flex h-[26rem] flex-col overflow-hidden rounded-xl border bg-background text-sm">
      <div className="flex-1 overflow-auto p-4">
        <p className="ml-auto w-fit max-w-[85%] rounded-xl bg-muted px-3 py-2">{en ? "What goes wrong when returning from a note?" : "从笔记返回时，用户遇到了什么问题？"}</p>
        <p className="mt-4 leading-6">{en ? "The list jumps back to the top. The reader has to find the eighth result all over again." : "列表跳回了顶部。用户刚看完第 8 条，又要从头翻一遍。"}</p>
        {message && <p className="mt-4 ml-auto w-fit max-w-[85%] rounded-xl bg-muted px-3 py-2">{message}</p>}
      </div>
      <NoteGenAgentComposer lang={lang} initialVoicePhase="recording" onSend={setMessage}
        openContent={{ id: "interview", kind: "record", label: en ? "User interview" : "用户访谈" }} />
    </div>
  )
}
