import {
  ArrowUpRight, Bookmark, CalendarDays, ChartColumn, ChartNoAxesColumn, Files, FileText,
  FileCode, FolderHeart, GitFork, Languages, LayoutTemplate, Link2, Music, Network,
  Newspaper, Palette, PencilRuler, SquareTerminal, Workflow, type LucideIcon,
} from "lucide-react"
import { pluginMarketHref, type PluginGroup, type PluginSummary } from "@/lib/plugin-directory"
import type { SupportedLang } from "@/lib/seo"
import { cn } from "@/lib/utils"

const icons: Record<string, LucideIcon> = {
  templates: LayoutTemplate, "markdown-publisher": Newspaper, "editor-statistics": ChartNoAxesColumn,
  markmap: Network, echarts: ChartColumn, excalidraw: PencilRuler,
  "daily-notes": CalendarDays, bookmarks: Bookmark, terminal: SquareTerminal,
  themes: Palette, iconize: FolderHeart,
  abc: Music, graphviz: GitFork, "unlinked-mentions": Link2, "html-exporter": FileCode,
  vega: ChartColumn, "document-preview": Files,
}

const languageGlyphs: Record<string, string> = {
  ja: "あ", "zh-tw": "繁", ko: "한", ru: "Я", ar: "ع", hi: "अ", th: "ก",
  de: "De", fr: "Fr", es: "Es", "pt-br": "Pt", it: "It", nl: "Nl",
  id: "Id", pl: "Pl", tr: "Tr", vi: "Vi",
}

const categoryStyle: Record<PluginGroup, [LucideIcon, string]> = {
  writing: [FileText, "bg-blue-500/8 text-blue-700 dark:text-blue-300"],
  diagrams: [Workflow, "bg-teal-500/10 text-teal-700 dark:text-teal-300"],
  workspace: [Files, "bg-amber-500/10 text-amber-800 dark:text-amber-300"],
  appearance: [Palette, "bg-rose-500/8 text-rose-700 dark:text-rose-300"],
  language: [Languages, "bg-muted text-foreground"],
}

export function PluginEntry({ plugin, lang }: { plugin: PluginSummary; lang: SupportedLang }) {
  const [Fallback, color] = categoryStyle[plugin.group]
  const key = plugin.id.replace(/^top\.notegen\./, "")
  const Icon = icons[key] ?? Fallback
  const glyph = key.startsWith("language-pack-") ? languageGlyphs[key.slice("language-pack-".length)] : null
  return (
    <a href={pluginMarketHref(lang, plugin.group, plugin.id)}
      className="group -mx-3 flex h-full items-start gap-3.5 rounded-lg px-3 py-3 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring">
      <span aria-hidden className={cn("mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl text-lg font-semibold ring-1 ring-foreground/5 ring-inset", color)}>
        {glyph ?? <Icon className="size-5" strokeWidth={1.8} />}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 font-medium tracking-tight">
          {plugin.name}
          <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-pretty text-muted-foreground">{plugin.description}</span>
      </span>
    </a>
  )
}
