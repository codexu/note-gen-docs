import "./home.css"

import { Suspense } from "react"
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  DownloadIcon,
  ExternalLinkIcon,
  GithubIcon,
  HeartIcon,
  MonitorSmartphoneIcon,
  SparklesIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { GitHubStarLink } from "@/components/github-star-link"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { SectionHeading } from "@/components/home/section-heading"
import { AgentExamples } from "@/components/home/agent-examples"
import { MarkdownWorkspace } from "@/components/home/markdown-workspace"
import { LocalSync } from "@/components/home/local-sync"
import { NoteGenDemo } from "@/components/home/note-gen-demo"
import { ModelSection } from "@/components/home/model-section"
import { PluginSection } from "@/components/home/plugin-section"
import { getContributorRoster } from "@/lib/github-data"
import { getModelProviders } from "@/lib/model-providers"
import { cn } from "@/lib/utils"

import HomeContributors from "./contributors"
import HomeFooter from "./footer"

const acknowledgedPartners = {
  cn: [
    { name: "OpenAI", href: "https://openai.com/", support: "ChatGPT Pro 200 支持" },
    { name: "七牛云", href: "https://www.qiniu.com/products/ai-token-api?utm_source=NoteGen" },
    { name: "302.AI", href: "https://share.302.ai/jfFrIP" },
    { name: "胜算云", href: "https://www.shengsuanyun.com/?from=CH_KAFLGC9O" },
    { name: "Gitee AI", href: "https://ai.gitee.com/" },
    { name: "Netlify", href: "https://www.netlify.com" },
    { name: "Skywork", href: "https://skywork.ai/p/bY47ky" },
  ],
  en: [
    { name: "OpenAI", href: "https://openai.com/", support: "ChatGPT Pro 200 support" },
    { name: "Qiniu", href: "https://www.qiniu.com/products/ai-token-api?utm_source=NoteGen" },
    { name: "302.AI", href: "https://share.302.ai/jfFrIP" },
    { name: "ShengSuanYun", href: "https://www.shengsuanyun.com/?from=CH_KAFLGC9O" },
    { name: "Gitee AI", href: "https://ai.gitee.com/" },
    { name: "Netlify", href: "https://www.netlify.com" },
    { name: "Skywork", href: "https://skywork.ai/p/bY47ky" },
  ],
} as const

export default function HomeLanding({ lang }: { lang: "cn" | "en" }) {
  const isEnglish = lang === "en"
  const text = (cnText: string, enText: string) => isEnglish ? enText : cnText
  const questions = [
    {
      question: text("需要注册账号吗？", "Do I need an account?"),
      answer: text(
        "无需注册或登录，打开 NoteGen 就能在本机记录和写作。",
        "You can take notes and write locally without signing up or signing in."
      ),
    },
    {
      question: text("已有的笔记需要迁移吗？", "Do I need to migrate my notes?"),
      answer: text(
        "本地 Markdown 笔记无需迁移。把原文件夹设为桌面端工作区，就能直接编辑原文件。其他笔记软件可以先导出 .md 文件，再在 NoteGen 文件管理器中选择「导入笔记」。Notion 的 Markdown/CSV 导出包可以用「导入 Notion（.zip）」提取笔记和图片。需要表格时，解压后单独选择「导入为 Markdown」，NoteGen 会自动转换 CSV 文件。",
        "Open a local Markdown folder as a desktop workspace to edit files in place. For other apps, export .md files and choose Import Notes in the NoteGen file manager. For a Notion Markdown & CSV export, use Import Notion (.zip) to extract notes and images. For tables, unzip the export and select the CSV files under Import as Markdown. NoteGen converts them automatically."
      ),
      link: { href: `/${lang}/docs/guides/import-migration`, label: text("查看导入与迁移指南", "Read the import and migration guide") },
    },
    {
      question: text("怎么把文档、表格和电子书转成笔记？", "How do I turn documents, spreadsheets and ebooks into notes?"),
      answer: text(
        "在文件管理器的更多菜单中选择「导入为 Markdown」，点击「选择文档」，可一次选中多个文件。NoteGen 会在当前工作区为每份文档生成一个 .md 文件，保留原文件。复杂排版可能会简化，扫描版 PDF 需要先做文字识别。",
        "In the file manager’s More menu, choose Import as Markdown, then Select documents. You can select multiple files. NoteGen creates a .md file for each document in the current workspace and leaves the originals unchanged. Complex layouts may be simplified. Scanned PDFs need OCR first."
      ),
      link: { href: `/${lang}/docs/guides/import-migration#${text("将办公文档转换为-markdown", "convert-office-documents-to-markdown")}`, label: text("查看支持的文件格式", "See supported file formats") },
    },
    {
      question: text("用 AI 要付费吗？需要 API Key 吗？", "Does AI cost extra? Do I need an API key?"),
      answer: text(
        "内置的免费模型可以直接用，不用填写 API Key。接入其他在线模型时，通常需要提供自己的 API Key，费用由服务商决定。",
        "You can use the built-in free models without an API key. Other online providers usually require your own key and may charge for usage."
      ),
    },
    {
      question: text("用 AI 整理笔记时，哪些内容会发出去？", "What gets shared when I use AI?"),
      answer: text(
        "使用在线模型（包括内置免费模型）时，模型服务商会收到你的指令和相关内容，例如选中的文字、图片或录音。使用知识库问答时，检索到的笔记片段也可能发给你配置的服务。",
        "When you use an online model, including a free built-in one, the provider receives your prompt and relevant content such as selected text, images, or audio. Knowledge base queries may also share matching note excerpts with the services you configure."
      ),
      link: { href: `/${lang}/docs/privacy`, label: text("查看隐私与数据说明", "Read about privacy and data") },
    },
  ]
  const projectAcknowledgedPartners = acknowledgedPartners[lang]
  return (
    <main className="notegen-home min-h-screen bg-background text-foreground">
      <section id="top" className="home-bounds home-rails px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 text-center">
          <Badge variant="outline" className="bg-muted/30 px-3 py-1.5 text-muted-foreground sm:text-sm">
            {text("跨平台 AI 笔记软件", "AI note-taking app")}
          </Badge>
          <div className="flex flex-col gap-5">
            <h1 className="text-balance text-5xl font-semibold tracking-tight sm:text-7xl">
              {text("先记录，再整理", "Capture first, organize later.")}
            </h1>
            <p className="mx-auto max-w-3xl text-balance text-lg leading-8 text-muted-foreground sm:text-xl">
              {text(
                "记下文字、语音和截图，让 AI 帮你整理成 Markdown 笔记。",
                "Turn text, voice memos, and screenshots into Markdown notes with AI."
              )}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={`/${lang}/download`}
              className={cn(buttonVariants({ size: "lg" }), "min-w-48")}
            >
              {text("免费下载 NoteGen", "Download free")}
              <ArrowRightIcon data-icon="inline-end" />
            </a>
            <GitHubStarLink variant="hero" />
          </div>
          <div className="flex flex-col items-center gap-4">
            <ul className="grid grid-cols-[auto_auto] gap-x-4 gap-y-1.5 text-sm font-medium sm:flex sm:gap-x-5">
              {[
                text("无需登录", "No sign-in"),
                text("本地优先", "Local-first"),
                text("免费开源", "Free & open source"),
              ].map(benefit => (
                <li key={benefit} className="flex items-center gap-1.5">
                  <CheckIcon aria-hidden className="size-4 shrink-0" />
                  {benefit}
                </li>
              ))}
              <li>
                <a href="#markdown" className="flex items-center gap-1.5 underline-offset-4 hover:underline">
                  <CheckIcon aria-hidden className="size-4 shrink-0" />
                  {text("Markdown 免迁移", "Open .md files")}
                </a>
              </li>
            </ul>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <MonitorSmartphoneIcon aria-hidden className="size-4 shrink-0" />
              Windows · macOS · Linux · Android · iOS
            </p>
          </div>
        </div>
      </section>

      <NoteGenDemo lang={lang} />

      <section id="use-cases" className="scroll-mt-14 border-t">
        <div className="home-bounds">
          <SectionHeading
            title={text("Agent 能帮你做什么？", "What can Agent do for you?")}
            description={text("直接提问，让 Agent 查找相关笔记、生成数据看板，或定时汇总新反馈。", "Ask Agent to find relevant notes, build a dashboard or schedule a feedback digest.")}
          />
          <AgentExamples lang={lang} />
        </div>
      </section>

      <MarkdownWorkspace lang={lang} />

      <section id="privacy" className="home-storage scroll-mt-14 border-t">
        <div className="home-bounds">
          <LocalSync lang={lang} />
        </div>
      </section>

      <ModelSection lang={lang} />

      <PluginSection lang={lang} />

      <section id="faq" className="scroll-mt-14 border-t">
        <div className="home-bounds grid lg:grid-cols-[1fr_2fr]">
          <SectionHeading
            title={text("常见问题", "FAQ")}
            description={text("了解账号、笔记迁移、费用和数据隐私。", "Accounts, migration, pricing and privacy.")}
          />
          <div className="home-rails home-inset divide-y border-t py-3 lg:border-t-0 lg:py-6">
            {questions.map(({ question, answer, link }) => (
              <details key={question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
                  {question}
                  <ChevronDownIcon className="size-5 shrink-0 group-open:rotate-180" />
                </summary>
                <div className="pb-6 leading-7 text-muted-foreground">
                  <p>{answer}</p>
                  {link && <a href={link.href} className="mt-2 inline-block text-foreground underline underline-offset-4">{link.label}</a>}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t bg-muted/20">
        <div className="home-bounds">
          <SectionHeading
            title={text("感谢每一位支持者和贡献者", "Thanks to our supporters and contributors")}
            description={text("从提供模型服务到提交代码，大家一起让 NoteGen 变得更好。", "Meet the people who contribute code and the partners who provide services for NoteGen.")}
          />

          <Suspense fallback={null}>
            <Sponsors lang={lang} />
          </Suspense>

          <Card className="home-rule home-rails home-pad rounded-none border-0 bg-transparent ring-0 shadow-none">
            <CardHeader className="gap-3 px-0">
              <CardTitle className="flex items-center gap-2 text-xl">
                <SparklesIcon className="size-5 text-muted-foreground" aria-hidden="true" />
                {text("特别鸣谢", "Special thanks")}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0 flex flex-wrap gap-2">
              {projectAcknowledgedPartners.map((partner) => (
                <a
                  key={partner.name}
                  href={partner.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="font-medium">{partner.name}</span>
                  {"support" in partner && <span className="text-muted-foreground">{partner.support}</span>}
                  <ExternalLinkIcon className="size-3 text-muted-foreground" aria-hidden="true" />
                </a>
              ))}
            </CardContent>
          </Card>

          <section className="home-rule home-rails home-pad flex flex-col gap-6">
            <Suspense fallback={<HomeContributors lang={lang} contributors={[]} />}>
              <ContributorRoster lang={lang} />
            </Suspense>
            <div className="flex flex-wrap gap-3">
              <a href="https://github.com/codexu/note-gen" target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", size: "sm" })}>
                <GithubIcon data-icon="inline-start" />
                {text("查看 GitHub 项目", "View on GitHub")}
              </a>
              <a href={`/${lang}/docs/contributing`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                {text("贡献指南", "Contribution guide")}
                <ArrowRightIcon data-icon="inline-end" />
              </a>
              <a href={`/${lang}/donate`} className={buttonVariants({ size: "sm" })}>
                <HeartIcon data-icon="inline-start" />
                {text("支持 NoteGen", "Support NoteGen")}
              </a>
            </div>
          </section>
        </div>
      </section>

      <section className="border-t">
        <div className="home-bounds home-inset flex flex-col items-start justify-between gap-8 py-16 lg:flex-row lg:items-center">
          <div className="flex max-w-2xl flex-col gap-3">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">
              {text("开始使用 NoteGen", "Get started with NoteGen")}
            </h2>
            <a href={`/${lang}/docs/guides/first-note`} className="inline-flex w-fit items-center gap-2 text-base leading-relaxed text-muted-foreground hover:underline sm:text-lg">
              {text("跟着入门指南，把零散记录整理成第一篇笔记。", "Follow the guide to turn your first entries into a note.")}
              <ArrowRightIcon className="size-4" />
            </a>
          </div>
          <a
            href={`/${lang}/download`}
            className={cn(buttonVariants({ size: "lg" }), "min-w-40")}
          >
            <DownloadIcon data-icon="inline-start" />
            {text("下载 NoteGen", "Download NoteGen")}
          </a>
        </div>
      </section>

      <HomeFooter lang={lang} />
    </main>
  )
}

async function ContributorRoster({ lang }: { lang: "cn" | "en" }) {
  const contributors = await getContributorRoster().catch((error) => {
    console.warn("[home] Unable to load GitHub contributors", error)
    return []
  })
  return <HomeContributors lang={lang} contributors={contributors} />
}

// Homepage partnerships are managed separately from the client's sponsored badge.
const homepageSponsors = [
  { key: "siliconflow" },
  { key: "aihubmix" },
  { key: "packycode", fallbackPromotion: "2折" },
  { key: "nftai" },
  { key: "infistar", fallbackPromotion: "送$10" },
  { key: "qiuqiutoken" },
]

const englishPromotions = new Map([
  ["2折", "80% off"],
  ["注册赠¥2.88", "¥2.88 sign-up credit"],
  ["送$10", "$10 credit"],
])

async function Sponsors({ lang }: { lang: "cn" | "en" }) {
  const data = await getModelProviders().catch((error) => {
    console.warn("[home] Unable to load sponsors", error)
    return null
  })
  if (!data) return null

  const isEnglish = lang === "en"
  const sponsors = homepageSponsors.flatMap(({ key, fallbackPromotion }) => {
    const provider = data.providers.find((item) => item.key === key)
    if (!provider?.apiKeyUrl) return []

    const promotion = provider.promotion ?? fallbackPromotion
    let title = provider.title
    if (isEnglish && key === "nftai" && title === "涡牛API") title = "WNAPI"
    if (!isEnglish && key === "infistar" && title === "Infistar") title = "无限星河"
    return [{
      ...provider,
      title,
      promotion: isEnglish && promotion ? englishPromotions.get(promotion) ?? promotion : promotion,
    }]
  })
  if (!sponsors.length) return null

  return (
    <div className="home-rule home-rails home-pad flex flex-col gap-4">
      <Badge variant="outline">{isEnglish ? "Sponsors" : "赞助商"}</Badge>
      <div className="-mx-2 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
        {sponsors.map((sponsor) => (
          <a
            key={sponsor.key}
            href={sponsor.apiKeyUrl}
            target="_blank"
            rel="noreferrer sponsored"
            className="group flex min-w-0 items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {sponsor.icon && (
              <img
                src={sponsor.icon}
                alt=""
                className="size-8 shrink-0 rounded-lg border bg-background object-contain p-1"
              />
            )}
            <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-semibold">{sponsor.title}</span>
              {sponsor.promotion && (
                <Badge variant="secondary" className="max-w-full whitespace-normal">
                  {sponsor.promotion}
                </Badge>
              )}
            </span>
            <ExternalLinkIcon
              className="ml-auto size-4 shrink-0 text-muted-foreground/60 transition-colors group-hover:text-foreground group-focus-visible:text-foreground"
              aria-hidden="true"
            />
          </a>
        ))}
      </div>
    </div>
  )
}
