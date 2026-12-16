"use client"

import { ArrowUp, Loader2, Mic, Square, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Button } from "./model-settings/ui/button"
import type { NoteGenReplicaLanguage } from "./types"

export type NoteGenVoicePhase = "idle" | "recording" | "transcribing"

export function NoteGenChatVoiceInput({ lang = "cn", phase, elapsed, disabled, onPhaseChange, onTranscript, transcript }: {
  lang?: NoteGenReplicaLanguage
  phase: NoteGenVoicePhase
  elapsed?: number
  disabled?: boolean
  onPhaseChange: (phase: NoteGenVoicePhase) => void
  onTranscript: (text: string, send: boolean) => void
  transcript?: string
}) {
  const en = lang === "en"
  const gesture = useRef<{ y: number; start: number } | null>(null)
  const waveform = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [discard, setDiscard] = useState(false)
  const [offset, setOffset] = useState(0)
  const scripted = elapsed !== undefined
  useEffect(() => {
    if (scripted || !waveform.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let id: number | undefined
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(id)
      if (entry.isIntersecting) id = window.setInterval(() => setOffset(i => i + 1), 80)
    })
    observer.observe(waveform.current)
    return () => { observer.disconnect(); window.clearInterval(id) }
  }, [phase, discard, scripted])
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  function cancel() {
    if (timer.current) clearTimeout(timer.current)
    gesture.current = null
    setDiscard(false)
    onPhaseChange("idle")
  }
  function finish(send: boolean) {
    if (phase !== "recording") return
    onPhaseChange("transcribing")
    timer.current = setTimeout(() => {
      onTranscript(transcript ?? (en ? "Summarize the feedback from this week." : "帮我汇总本周的用户反馈。"), send)
      onPhaseChange("idle")
    }, 650)
  }
  const active = phase !== "idle"
  return <>
    <Button type="button" data-workflow-target="chat-mic" variant="ghost" size="icon" className={active ? "pointer-events-none visible opacity-0" : "touch-none select-none text-muted-foreground"}
      title={en ? "Click or hold to talk" : "点击录音，或按住说话"} aria-label={en ? "Voice input" : "语音输入"}
      disabled={disabled} tabIndex={active ? -1 : 0}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0 || active) return
        e.currentTarget.setPointerCapture(e.pointerId)
        gesture.current = { y: e.clientY, start: e.timeStamp }
        onPhaseChange("recording")
      }}
      onPointerMove={e => { if (gesture.current) setDiscard(gesture.current.y - e.clientY > 48) }}
      onPointerCancel={cancel}
      onPointerUp={e => {
        const held = gesture.current
        gesture.current = null
        if (!held) return
        if (discard) cancel()
        else if (e.timeStamp - held.start >= 300) finish(false)
      }}
      onClick={e => { if (e.detail === 0 && !active) onPhaseChange("recording") }}>
      <Mic />
    </Button>
    {active && <div className="visible absolute inset-0 z-30 flex select-none items-center gap-2">
      <Button size="icon" variant="outline" className="size-7 rounded-full shadow-none" aria-label={en ? "Cancel" : "取消"} onClick={cancel}><X /></Button>
      <div role="status" className="mx-1 sm:mx-3 flex h-6 min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden text-xs text-muted-foreground">
        {discard ? <span className="text-destructive">{en ? "Release to cancel" : "松开取消，移回继续"}</span> : phase === "transcribing"
          ? <><Loader2 className={scripted ? "size-3.5" : "size-3.5 motion-safe:animate-spin"} style={elapsed === undefined ? undefined : { transform: `rotate(${elapsed * 0.4}deg)` }} />{en ? "Transcribing…" : "正在转写…"}</>
          : <div ref={waveform} className="flex w-full items-center justify-end gap-[3px] [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]" aria-label={en ? "Recording" : "正在录音"}>
            {Array.from({ length: 128 }, (_, index) => {
              const i = elapsed === undefined ? index + offset : Math.floor(elapsed / 48) - (127 - index)
              const energy = i < 0 ? 0 : Math.abs(Math.sin(i * 1.24) * Math.cos(i * 0.19))
              return <span key={index} className="w-0.5 shrink-0 rounded-full bg-current" style={{ height: Math.round(2 + energy * 20), opacity: i < 0 ? 0.13 : (0.24 + energy * 0.4).toFixed(2) }} />
            })}
          </div>}
      </div>
      <Button data-workflow-target="chat-stop" variant="outline" size="icon" className="size-7 rounded-full shadow-none" disabled={phase !== "recording"} aria-label={en ? "Stop and transcribe" : "停止录音并转写"} onClick={() => finish(false)}><Square className="size-2.5 fill-current" /></Button>
      <Button size="icon" className="size-7 rounded-full shadow-none" disabled={phase !== "recording" || disabled} aria-label={en ? "Transcribe and send" : "转写并发送"} onClick={() => finish(true)}><ArrowUp /></Button>
    </div>}
  </>
}
