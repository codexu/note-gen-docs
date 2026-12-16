"use client"

import { useState } from "react"
import { ChevronDown, Copy, Ellipsis, FileText, FolderOpen, RotateCw } from "lucide-react"
import { Button } from "./model-settings/ui/button"
import { NoteGenEditorTabs } from "./editor-tabs-replica"
import { NoteGenReplicaActionMenu } from "./replica-action-menu"
import type { NoteGenReplicaLanguage } from "./types"

export function NoteGenDiskReload({ lang = "cn", initialState = "changed", disabled = false, onCopyPath }: {
  lang?: NoteGenReplicaLanguage
  initialState?: "changed" | "empty" | "reloaded" | "file" | "folder"
  disabled?: boolean
  onCopyPath?: (path: string) => void
}) {
  const en = lang === "en"
  const t = (cn: string, english: string) => en ? english : cn
  const [menu, setMenu] = useState<"file" | "folder" | "tab" | null>(initialState === "file" || initialState === "folder" ? initialState : null)
  const [notice, setNotice] = useState(initialState === "changed" || initialState === "empty")
  const [loaded, setLoaded] = useState(initialState === "reloaded")
  const [feedback, setFeedback] = useState("")
  const folder = t("产品评审", "Reviews")
  const title = t("搜索改版需求", "Search requirements")
  const filename = title + ".md"
  const empty = initialState === "empty"
  const reload = () => {
    setNotice(false)
    setLoaded(true)
    setFeedback(t("已从磁盘重新加载。", "Reloaded from disk."))
  }
  function copy(path: string) {
    onCopyPath?.(path)
    setFeedback(t("路径已复制", "Path copied") + " · " + path)
  }
  return <section data-notegen-replica="frame" className="relative grid min-h-96 grid-cols-[28%_1fr] overflow-hidden rounded-xl border bg-background text-sm">
    <aside className="min-w-0 border-r px-1 py-2">
      {(["folder", "file"] as const).map(kind => {
        const isFile = kind === "file"
        const path = isFile ? folder + "/" + filename : folder
        return <div key={kind} onContextMenu={event => { event.preventDefault(); setMenu(kind) }}
          className={"flex h-8 items-center gap-1 rounded-md px-1 " + (isFile ? "bg-muted pl-6" : "")}>
          {isFile ? <FileText className="size-4 shrink-0" /> : <><ChevronDown className="size-3" /><FolderOpen className="size-4" /></>}
          <span className="min-w-0 flex-1 truncate">{isFile ? filename : folder}</span>
          <NoteGenReplicaActionMenu side="bottom" title={path} open={menu === kind} onOpenChange={open => setMenu(open ? kind : null)}
            trigger={<Ellipsis className="size-5 p-0.5 text-muted-foreground" />}
            items={[
              { id: "absolute", label: t("复制路径", "Copy path"), icon: <Copy />, disabled, onSelect: () => copy("/Users/demo/NoteGen/" + path) },
              { id: "relative", label: t("复制相对路径", "Copy relative path"), icon: <Copy />, disabled, onSelect: () => copy(path) },
            ]} />
        </div>
      })}
    </aside>
    <div className="min-w-0">
      <div className="relative" onContextMenu={event => {
        if ((event.target as HTMLElement).closest("[data-tab-id]")) { event.preventDefault(); setMenu("tab") }
      }}>
        <NoteGenEditorTabs lang={lang} activeId="search" tabs={[{ id: "search", label: filename, kind: "file" }]} />
        <div className="absolute top-3 left-24 pointer-events-none">
          <NoteGenReplicaActionMenu title={t("标签页菜单", "Tab menu")} side="bottom" open={menu === "tab"} onOpenChange={open => setMenu(open ? "tab" : null)}
            trigger={<span className="sr-only">{filename}</span>} items={[
              { id: "reload", label: t("从磁盘重新加载", "Reload from disk"), icon: <RotateCw />, onSelect: () => {
                if (loaded) setFeedback(t("磁盘上的文件没有变化。", "No changes on disk."))
                else setNotice(true)
              } },
            ]} />
        </div>
      </div>
      {notice && <div role="alert" className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-3 text-amber-900 dark:text-amber-200">
        <p className="min-w-0 flex-1 basis-52">{empty ? t("磁盘上的文件为空。重新加载会清空当前显示的内容。", "The file on disk is empty. Reloading will clear the editor.") : t("文件已在外部更改。重新加载前会确认当前编辑已保存。", "The file changed outside NoteGen. Current edits will be checked before reloading.")}</p>
        <div className="flex gap-1"><Button size="sm" variant="ghost" onClick={() => setNotice(false)}>{t("保留当前编辑", "Keep edits")}</Button>
          <Button size="sm" variant="outline" className="text-foreground" onClick={reload}>{t("重新加载", "Reload")}</Button></div>
      </div>}
      {!(loaded && empty) && <article className="space-y-4 px-8 py-6 text-base leading-7">
        <h3 className="text-2xl font-semibold">{title}</h3>
        <p>{t("从笔记返回时，保留搜索词和筛选条件。", "Keep the search query and filters when returning from a note.")}</p>
        {loaded && <p>{t("恢复列表的滚动位置，继续显示上次浏览的结果。", "Restore the scroll position to show the previous result.")}</p>}
      </article>}
    </div>
    {feedback && <output className="absolute right-4 bottom-4 max-w-[85%] truncate rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">{feedback}</output>}
  </section>
}
