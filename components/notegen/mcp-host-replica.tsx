"use client"

import { useState } from "react"
import { Globe, TriangleAlert } from "lucide-react"
import { Button } from "./model-settings/ui/button"
import { NoteGenReplicaDialog } from "./replica-dialog"
import type { NoteGenReplicaLanguage } from "./types"

const local = "127.0.0.1"

function isAddress(value: string) {
  if (!value.includes(":")) {
    const parts = value.split(".")
    return parts.length === 4 && parts.every(part => /^(0|[1-9]\d{0,2})$/.test(part) && Number(part) <= 255)
  }
  try { return new URL("http://[" + value + "]/").hostname.startsWith("[") && /^[\da-f:.]+$/i.test(value) }
  catch { return false }
}

export function NoteGenMcpHost({ lang = "cn", initialHost = local, onChange }: {
  lang?: NoteGenReplicaLanguage
  initialHost?: string
  onChange?: (host: string) => void
}) {
  const en = lang === "en"
  const t = (cn: string, english: string) => en ? english : cn
  const [host, setHost] = useState(initialHost)
  const [scope, setScope] = useState([local, "0.0.0.0"].includes(host) ? host : "custom")
  const [custom, setCustom] = useState(scope === "custom" ? host : "")
  const [confirm, setConfirm] = useState(false)
  const draft = scope === "custom" ? custom.trim() : scope
  const valid = isAddress(draft)
  const network = (ip: string) => !ip.startsWith("127.") && ip !== "::1"
  function save() {
    setHost(draft)
    setConfirm(false)
    onChange?.(draft)
  }
  return <>
    <div className="ng-mcp-row flex flex-wrap items-center gap-3 rounded-lg border p-3 text-sm">
      <Globe className="size-4" />
      <div className="min-w-48 flex-1">
        <h4 className="font-medium">{t("监听范围", "Listen address")}</h4>
        <p className="text-muted-foreground">{t("仅本机使用 127.0.0.1。跨设备访问时，建议指定这台电脑的局域网 IP。", "Use 127.0.0.1 for local access or this computer’s LAN IP for other devices.")}</p>
        {host !== draft && <p className="text-muted-foreground">{t("更改尚未保存，当前配置为 ", "Unsaved changes. Current address is ")}{host}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select className="h-8 rounded-lg border bg-background px-2" aria-label={t("监听范围", "Listen address")} value={scope} onChange={e => setScope(e.target.value)}>
          <option value={local}>{t("仅本机", "Local only")}</option>
          <option value="0.0.0.0">{t("所有 IPv4 接口", "All IPv4 interfaces")} (0.0.0.0)</option>
          <option value="custom">{t("自定义 IP", "Custom IP")}</option>
        </select>
        {scope === "custom" && <div><input aria-label={t("自定义 IP", "Custom IP")} className="h-8 w-52 rounded-lg border px-2" aria-invalid={!valid} value={custom} placeholder="192.168.1.20" onChange={e => setCustom(e.target.value)} />
          {custom && !valid && <p role="alert" className="text-xs text-destructive">{t("请输入有效的 IPv4 或 IPv6 地址", "Enter a valid IPv4 or IPv6 address")}</p>}</div>}
        <Button variant="outline" size="sm" className="ng-mcp-outline" disabled={!valid || draft === host} onClick={() => network(draft) ? setConfirm(true) : save()}>{t("保存", "Save")}</Button>
      </div>
    </div>
    {network(host) && <div role="alert" className="my-2 flex gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
      <TriangleAlert className="size-4 shrink-0" /><div><strong>{t("已允许网络访问", "Network access allowed")}</strong>
      <p>{t("正在监听 ", "Listening on ")}{host}{t("。HTTP 不加密密钥和笔记内容，请仅在可信网络中使用。", ". HTTP transmits keys and notes without encryption. Use only on trusted networks.")}</p></div>
    </div>}
    <NoteGenReplicaDialog open={confirm} title={t("允许其他设备访问 MCP 服务？", "Allow other devices to access the MCP server?")} onClose={() => setConfirm(false)}
      footer={<><Button variant="outline" onClick={() => setConfirm(false)}>{t("取消", "Cancel")}</Button><Button onClick={save}>{t("保存", "Save")}</Button></>}>
      <p>{t("服务运行时将监听 ", "The server will listen on ")}{draft}{t("。0.0.0.0 或 :: 会监听所有对应的网络接口。HTTP 明文传输密钥和笔记内容，获得密钥的人可以读写和删除笔记。请仅在可信网络中使用，切换网络前改回「仅本机」。", ". 0.0.0.0 or :: listens on all corresponding interfaces. HTTP sends keys and notes in plain text. Anyone with the key can read, write and delete notes. Use a trusted network and switch back to local only before changing networks.")}</p>
    </NoteGenReplicaDialog>
  </>
}
