import { Suspense } from "react"
import { ArrowRight, BookOpen, CodeXml } from "lucide-react"
import { getDesktopPlugins } from "@/lib/plugin-market"
import { highlights, pluginGroups, pluginMarketHref } from "@/lib/plugin-directory"
import type { SupportedLang } from "@/lib/seo"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { PluginEntry } from "./plugin-entry"
import { SectionHeading } from "./section-heading"

export function PluginSection({ lang }: { lang: SupportedLang }) {
  const en = lang === "en"
  return (
    <section id="plugins" className="scroll-mt-14 border-t">
      <div className="home-bounds">
        <Suspense fallback={<div className="home-rails min-h-96 bg-muted/25" aria-busy="true" />}>
          <PluginGallery lang={lang} />
        </Suspense>
        <div className="home-rule home-rails home-inset flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 text-sm">
          <p className="text-muted-foreground">
            {en ? "Install on desktop from Settings → Plugins → Discover." : "在桌面端打开「设置 → 插件 → 发现」即可安装。"}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 font-medium">
            <a className="inline-flex items-center gap-2 py-2 hover:underline" href={`/${lang}/docs/plugins`}>
              <BookOpen className="size-4" />{en ? "Manage plugins" : "管理插件"}
            </a>
            <a className="inline-flex items-center gap-2 py-2 hover:underline" href={`/${lang}/docs/plugins/developers/getting-started`}>
              <CodeXml className="size-4" />{en ? "Build a plugin" : "开发指南"}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

async function PluginGallery({ lang }: { lang: SupportedLang }) {
  const plugins = await getDesktopPlugins(lang)
  const en = lang === "en"
  const sections = highlights(plugins, lang)
  return (
    <>
      <SectionHeading
        title={en ? "Extend NoteGen with plugins" : "用插件扩展 NoteGen"}
        description={plugins.length ? (
          en
            ? <>Explore <strong className="font-semibold text-foreground">{plugins.length} desktop plugins</strong> across {sections.length} categories.</>
            : <>插件市场现有 <strong className="font-semibold text-foreground">{plugins.length} 个桌面插件</strong>，按用途分为 {sections.length} 类。</>
        ) : (en ? "Explore desktop extensions for writing, charts and more." : "为桌面端添加写作、图表预览和主题等功能。")}
      >
        <a className={buttonVariants({ variant: "outline" })} href={pluginMarketHref(lang)}>
          {en ? "All plugins" : "全部插件"}<ArrowRight />
        </a>
      </SectionHeading>
      {sections.length > 0 && (
        <div className={cn("home-rule home-rails grid gap-px bg-border md:grid-cols-2",
          sections.length === 5 && "lg:grid-cols-6")}>
          {sections.map(({ group, items, count }, index) => (
            <section key={group} className={cn("min-w-0 bg-background px-6 py-6 xl:px-8 xl:py-7",
              sections.length % 2 === 1 && index === sections.length - 1 && "md:col-span-2",
              sections.length === 5 && (index < 3 ? "lg:col-span-2" : "lg:col-span-3"))}>
              <h3 className="mb-3">
                <a href={pluginMarketHref(lang, group)}
                  className="group flex min-h-8 items-center justify-between gap-2 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="text-xl font-semibold tracking-tight">{pluginGroups[group][lang]}</span>
                  <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground group-hover:text-foreground">
                    {en ? `All ${count}` : `全部 ${count} 个`}
                    <ArrowRight className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
                  </span>
                </a>
              </h3>
              <ul className="flex flex-col gap-1">
                {items.map(plugin => <li key={plugin.id}><PluginEntry lang={lang} plugin={plugin} /></li>)}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  )
}
