import type { PluginCard } from "./plugin-market"
import type { SupportedLang } from "./seo"

export const pluginGroups = {
  writing: { cn: "写作与发布", en: "Writing & publishing", picks: ["templates", "markdown-publisher", "editor-statistics"] },
  diagrams: { cn: "图表与可视化", en: "Diagrams & charts", picks: ["markmap", "echarts", "excalidraw"] },
  workspace: { cn: "工作区工具", en: "Workspace tools", picks: ["daily-notes", "bookmarks", "terminal"] },
  appearance: { cn: "主题与图标", en: "Themes & icons", picks: ["themes", "iconize"] },
  language: { cn: "语言包", en: "Language packs", picks: ["language-pack-ja", "language-pack-zh-tw"] },
}

export type PluginGroup = keyof typeof pluginGroups
export type PluginSummary = Pick<PluginCard, "id" | "name" | "description"> & { group: PluginGroup }
export type Highlights = { group: PluginGroup; count: number; items: PluginSummary[] }
export const groupKeys = Object.keys(pluginGroups) as PluginGroup[]

export function pluginMarketHref(lang: SupportedLang, group?: PluginGroup, id = "catalog") {
  return `/${lang}/plugins${group ? `?category=${group}` : ""}#${encodeURIComponent(id)}`
}

// Assign a single use to plugins with overlapping marketplace tags.
export function groupFor({ categories }: PluginCard): PluginGroup {
  if (categories.includes("diagrams")) return "diagrams"
  if (categories.includes("language")) return "language"
  if (categories.includes("appearance")) return "appearance"
  if (categories.includes("editor")) return "writing"
  return "workspace"
}

function summary(plugin: PluginCard): PluginSummary {
  const { id, name, description } = plugin
  return { id, name, description, group: groupFor(plugin) }
}

// Short, concrete examples for the homepage. Search results keep full market descriptions.
const examples: Record<string, { cn: string; en: string }> = {
  templates: { cn: "在周报模板中填入日期和项目名。", en: "Fill in dates and project names in a report template." },
  "markdown-publisher": { cn: "套用排版样式，复制到公众号编辑器。", en: "Style an article and copy it into WeChat." },
  "editor-statistics": { cn: "在状态栏查看字数和预计阅读时间。", en: "See word count and reading time as you write." },
  markmap: { cn: "把 Markdown 大纲变成思维导图。", en: "Turn a Markdown outline into a mind map." },
  echarts: { cn: "直接在笔记里预览 ECharts 图表。", en: "Preview charts from ECharts JSON in your note." },
  excalidraw: { cn: "离线查看 Excalidraw 手绘草图。", en: "Preview hand-drawn diagrams offline." },
  "daily-notes": { cn: "一键打开或创建今天的日记。", en: "Open or create today’s journal in one click." },
  bookmarks: { cn: "收藏常用笔记，拖动调整顺序。", en: "Save favorite notes and drag to reorder them." },
  terminal: { cn: "在当前工作区打开命令行。", en: "Run commands inside your workspace." },
  themes: { cn: "切换纸墨、松林和海岚三套主题，每套都有明暗两种配色。", en: "Choose from three themes, each with light and dark modes." },
  iconize: { cn: "用图标或 Emoji 区分工作区里的文件和文件夹。", en: "Give files and folders a custom icon or emoji." },
  "language-pack-ja": { cn: "用日语浏览 NoteGen 的菜单和设置。", en: "Use NoteGen in Japanese (日本語)." },
  "language-pack-zh-tw": { cn: "将 NoteGen 界面切换为繁体中文。", en: "Use NoteGen in Traditional Chinese (繁體中文)." },
}

function example(plugin: PluginCard, lang: SupportedLang) {
  return examples[plugin.id.replace(/^top\.notegen\./, "")]?.[lang]
}

export function highlights(plugins: PluginCard[], lang: SupportedLang): Highlights[] {
  return groupKeys.flatMap(group => {
    const members = plugins.filter(plugin => groupFor(plugin) === group)
    if (!members.length) return []
    const { picks } = pluginGroups[group]
    // Keep marketplace order as the fallback when a featured plugin is retired.
    const selected = new Set<PluginCard>()
    for (const key of picks) {
      const plugin = members.find(item => item.id === `top.notegen.${key}`)
      if (plugin) selected.add(plugin)
    }
    for (const plugin of members) {
      if (selected.size === picks.length) break
      selected.add(plugin)
    }
    return [{ group, count: members.length, items: Array.from(selected, plugin => ({
      ...summary(plugin), description: example(plugin, lang) ?? plugin.description,
    })) }]
  })
}
