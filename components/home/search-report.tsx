import { TrendingUp } from "lucide-react"
import { useId } from "react"
import { NoteGenChatResponse } from "@/components/notegen/chat-response-replica"

const percent = (passed: number, total: number) => Math.round(passed / total * 100)

export function SearchReport({ lang }: { lang: "cn" | "en" }) {
  const gradient = useId()
  const t = (cn: string, en: string) => lang === "en" ? en : cn
  const platforms = ["macOS", "iOS", "Android"]
  const features = [
    { name: t("返回定位", "Go back"), perPlatform: 4, retests: [] },
    { name: t("更换关键词", "New query"), perPlatform: 3, retests: [
      { platform: "iOS", check: t("换词后保留目录筛选", "Keep folder filter") },
    ] },
    { name: t("清空搜索", "Clear search"), perPlatform: 3, retests: [
      { platform: "iOS", check: t("清空后移除旧结果", "Remove old results") },
      { platform: "Android", check: t("再次搜索时回到首条", "Restart at first result") },
    ] },
  ]
  const retests = features.flatMap(feature => feature.retests)
  const perPlatform = features.reduce((sum, feature) => sum + feature.perPlatform, 0)
  const total = perPlatform * platforms.length
  const passed = total - retests.length
  const days = lang === "en" ? ["Mon", "Tue", "Wed", "Thu", "Fri"] : ["周一", "周二", "周三", "周四", "周五"]
  const rates = [9, 15, 17, 24, passed].map(count => percent(count, total))
  const rate = rates[4]
  const points = rates.map((value, i) => ({ x: 22 + i * 64, y: 99 - value * 0.82, value }))
  const path = points.map(({ x, y }) => `${x},${y}`).join(" ")
  const row = (name: string, count: number, open: number) =>
    [name, `${count - open} / ${count}`, `${percent(count - open, count)}%`]
  const columns = [t("通过", "Passed"), t("通过率", "Rate")]

  return (
    <div className="home-search-report tabular-nums">
      <NoteGenChatResponse lang={lang} responseId="search-review" contentScale={87.5} blocks={[
        { id: "trend", type: "image",
          alt: t(`本周通过 ${passed} / ${total} 项。每日通过率`, `${passed} of ${total} passed this week. Daily pass rates`) + " " +
            days.map((day, i) => `${day} ${rates[i]}%`).join(", "),
          preview: (
            <div className="rounded-lg border bg-muted/25 p-3">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-medium">{t("搜索改版本周通过率", "Search QA this week")}</span>
                <span className="text-muted-foreground">{passed} / {total} {t("项通过", "passed")}</span>
              </div>
              <div className="mt-1 flex items-center gap-3">
                <strong className="text-3xl font-semibold tracking-tight">{rate}%</strong>
                <span className="flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs" data-response-tone="success">
                  <TrendingUp className="size-3.5" />
                  {t(`比周四高 ${rate - rates[3]} 个百分点`, `+${rate - rates[3]} pp vs Thu`)}
                </span>
              </div>
              <svg viewBox="0 0 300 125" className="mt-2 max-h-28 w-full" aria-hidden="true">
                <defs>
                  <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="var(--primary)" stopOpacity=".18" />
                    <stop offset="1" stopColor="var(--primary)" stopOpacity=".02" />
                  </linearGradient>
                </defs>
                {[17, 58, 99].map(y => <path key={y} d={`M 22 ${y} h 256`} stroke="var(--border)" strokeDasharray="4 4" />)}
                <polygon points={`22,99 ${path} 278,99`} fill={`url(#${gradient})`} />
                <polyline points={path} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinejoin="round" />
                {points.map(({ x, y, value }, i) => (
                  <g key={days[i]} textAnchor="middle" fontSize="13">
                    <circle cx={x} cy={y} r="4" fill="var(--background)" stroke="var(--primary)" strokeWidth="2.5" />
                    <text x={x} y={y - 11} fill="currentColor" fontWeight="500">{value}%</text>
                    <text x={x} y="120" fill="var(--muted-foreground)">{days[i]}</text>
                  </g>
                ))}
              </svg>
            </div>
          ),
        },
        { id: "breakdown", type: "tabs", items: [
          { id: "features", title: t("按模块", "Features"), content: [{
            id: "feature-results", type: "table", columns: [t("模块", "Feature"), ...columns],
            rows: features.map(feature => row(feature.name, feature.perPlatform * platforms.length, feature.retests.length)),
          }] },
          { id: "platforms", title: t("按平台", "Platforms"), content: [{
            id: "platform-results", type: "table", columns: [t("平台", "Platform"), ...columns],
            rows: platforms.map(platform => row(platform, perPlatform, retests.filter(item => item.platform === platform).length)),
          }] },
          { id: "retests", title: t(`待复测 ${retests.length}`, `Retest ${retests.length}`), content: [{
            id: "retest-list", type: "table", columns: [t("平台", "Platform"), t("复测内容", "Check")],
            rows: retests.map(item => [item.platform, item.check]),
          }] },
        ] },
      ]} />
    </div>
  )
}
