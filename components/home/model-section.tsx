"use client"

import { useState } from "react"
import { ArrowRight, ChevronRight, Cloud, Laptop, Sparkles } from "lucide-react"
import { DefaultModels } from "@/components/notegen/model-settings/default-models"
import { NoteGenConnectionFormReplica } from "@/components/notegen/model-settings-replica"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SectionHeading } from "./section-heading"

const cloud = { key: "aihubmix", title: "AIHubMix", baseURL: "https://aihubmix.com/v1" }
const local = { key: "ollama", title: "Ollama", baseURL: "http://localhost:11434/v1" }
const templates = [cloud, local]

export function ModelSection({ lang }: { lang: "cn" | "en" }) {
  const t = (cn: string, en: string) => lang === "en" ? en : cn
  const [index, setIndex] = useState(0)
  const models = [
    { Icon: Sparkles, name: t("内置模型", "Built-in models"), provider: null,
      detail: t("无需 API Key，直接对话、转写录音或朗读笔记。", "Chat, transcribe recordings and listen to notes without an API key.") },
    { Icon: Cloud, name: t("在线服务", "Cloud providers"), provider: cloud,
      detail: t("用自己的 API Key 接入 OpenAI 兼容服务，按用途选择模型。", "Bring your API key and choose models from an OpenAI-compatible provider.") },
    { Icon: Laptop, name: t("本地运行", "Local models"), provider: local,
      detail: t("连接电脑上的 Ollama 或 LM Studio，使用已下载的模型。", "Connect to Ollama or LM Studio and use models downloaded to your computer.") },
  ]
  return (
    <section id="models" className="scroll-mt-14 border-t">
      <div className="home-bounds">
        <SectionHeading
          title={t("选择在线或本地 AI 模型", "Choose a cloud or local AI model")}
          description={t("对话、录音转写和朗读笔记，可以分别选择适合的模型。", "Choose different models for chat, transcription and reading notes aloud.")}
        >
          <a href={`/${lang}/docs/guides/model-setup`} className={buttonVariants({ variant: "outline" })}>
            {t("配置 AI 模型", "Set up a model")}<ArrowRight data-icon="inline-end" />
          </a>
        </SectionHeading>
        <div className="home-rule home-columns grid lg:grid-cols-[2fr_3fr]">
          <div role="group" aria-label={t("模型来源", "Model source")} className="grid grid-cols-3 lg:grid-cols-1 lg:grid-rows-3">
            {models.map(({ Icon, name, detail }, i) => (
              <button key={name} type="button" aria-pressed={index === i} onClick={() => setIndex(i)}
                className="home-model-option group flex cursor-pointer flex-col justify-center gap-2 border-r px-1 py-4 text-center last:border-0 hover:bg-muted/50 lg:border-r-0 lg:border-b lg:px-[var(--home-pad)] lg:text-left">
                <span className="flex flex-col items-center gap-2 text-sm font-semibold sm:text-lg lg:flex-row lg:gap-3 lg:text-xl">
                  <Icon className="size-5 text-muted-foreground group-aria-pressed:text-foreground" />{name}
                  <ChevronRight className="ml-auto hidden size-5 opacity-0 group-aria-pressed:opacity-100 lg:block" />
                </span>
                <span className="hidden leading-7 text-muted-foreground lg:block">{detail}</span>
              </button>
            ))}
          </div>
          <div className="home-model-demo home-grid-panel home-pad min-w-0">
            <p className="mb-5 leading-7 lg:hidden">{models[index].detail}</p>
            <div className="mx-auto grid max-w-xl items-center">
              {models.map(({ provider, name }, i) => (
                <div key={name} aria-hidden={i !== index} inert={i !== index || !!provider}
                  className={cn(
                    "ng-model-settings col-start-1 row-start-1 min-w-0 rounded-xl border bg-background text-foreground shadow-sm",
                    i === index ? "motion-safe:animate-in motion-safe:fade-in" : "invisible"
                  )}>
                  <div className="border-b px-5 py-3 font-semibold">{provider?.title ?? "NoteGen AI"}</div>
                  {provider ? <NoteGenConnectionFormReplica lang={lang} providerTemplates={templates}
                    initialProviders={[{ ...provider, templateKey: provider.key, apiKey: provider === cloud ? "demo-key" : "", proxyMode: "inherit", headers: [], models: [] }]} />
                    : <div className="p-4"><DefaultModels lang={lang} listOnly /></div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
