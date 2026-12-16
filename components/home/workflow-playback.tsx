"use client"

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react"
import { MousePointer2, Pause, Play, RotateCcw } from "lucide-react"

// Times are local to a step. The cursor and the component it operates share each cue.
export const cues = {
  record: {
    text: 950, textSave: 4350, textSaved: 4700,
    linkStep: 5750, link: 6700, paste: 8050, linkSave: 9300, linkSaved: 10400,
    linkOpen: 11600, linkEdit: 16100, linkTyped: 18500,
    audioStep: 20100, start: 21150, stop: 23650, saved: 24800,
    reviewStep: 25000, open: 26000, seek: 27400,
    play: 28550, pause: 30600, edit: 31900, typed: 34100, end: 35500,
  },
  chat: {
    mic: 1050, stop: 4200, transcript: 5300, focus: 6350, send: 8800,
    answer: 10550, done: 14000, end: 16400,
  },
  canvas: {
    preview: 2450, generated: 3950, drag: 5500, drop: 6550,
    shape: 7800, edit: 8750, typed: 10800, end: 12900,
  },
  writing: {
    summary: 1350, focus: 2100, command: 2950, summarize: 4500,
    stream: 5350, generated: 8600, accept: 10300,
    checklist: 11800, edit: 13000, typed: 15650, check: 16900, end: 19250,
  },
}

export type WorkflowStep = keyof typeof cues
type Playback = { step: WorkflowStep; elapsed: number }

const { record, chat, canvas, writing } = cues
const clicks: Record<WorkflowStep, [number, string][]> = {
  record: [
    [record.text, "capture-text"], [record.textSave, "save-text"],
    [record.link, "capture-link"], [record.paste, "link-field"], [record.linkSave, "save-link"],
    [record.linkOpen, "saved-link"], [record.linkEdit, "link-note"],
    [record.start, "mic"], [record.stop, "mic"], [record.open, "recording"],
    [record.seek, "seek"], [record.play, "play"], [record.pause, "play"], [record.edit, "annotation"],
  ],
  chat: [[chat.mic, "chat-mic"], [chat.stop, "chat-stop"], [chat.focus, "prompt"], [chat.send, "send"]],
  canvas: [[canvas.drag, "connector"], [canvas.shape, "shape"], [canvas.edit, "new-branch"]],
  writing: [
    [writing.focus, "summary-input"], [writing.summarize, "summarize"],
    [writing.accept, "accept-summary"], [writing.edit, "edit"], [writing.check, "check"],
  ],
}

export const WorkflowContext = createContext<Playback | null>(null)

export function useWorkflowTime(step: WorkflowStep) {
  const playback = useContext(WorkflowContext)
  return playback?.step === step ? playback.elapsed : null
}

export function typedText(value: string, elapsed: number, start: number, end: number) {
  const progress = Math.max(0, Math.min(1, (elapsed - start) / (end - start)))
  return value.slice(0, Math.floor(progress * value.length))
}

export function voiceDraft(time: number, spoken: string, addition: string) {
  const phase = time >= chat.mic + 200 && time < chat.stop + 200 ? "recording"
    : time >= chat.stop + 200 && time < chat.transcript ? "transcribing" : "idle"
  const text = time < chat.transcript || time >= chat.send ? ""
    : spoken + typedText(addition, time, chat.focus + 200, chat.send - 800)
  return { phase, elapsed: Math.max(0, time - chat.mic - 200), text } as const
}

export function useWorkflowPlayer<T extends WorkflowStep>(steps: readonly { guide: T }[]) {
  const frame = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [index, setIndex] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [overview, setOverview] = useState(false)
  const step = steps[index].guide
  const end = cues[step].end
  const finished = elapsed >= end

  useEffect(() => {
    const element = frame.current
    if (!element) return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const syncMotion = () => setReduced(media.matches)
    syncMotion()
    media.addEventListener("change", syncMotion)
    let inView = false
    const syncVisibility = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.35
      syncVisibility()
    }, { threshold: 0.35 })
    observer.observe(element)
    const resize = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    resize.observe(element)
    document.addEventListener("visibilitychange", syncVisibility)
    return () => {
      resize.disconnect()
      observer.disconnect()
      media.removeEventListener("change", syncMotion)
      document.removeEventListener("visibilitychange", syncVisibility)
    }
  }, [])

  function select(next: number, start = 0) {
    setIndex(next)
    setElapsed(start)
    setPaused(false)
    setReduced(false)
    setOverview(false)
  }

  const running = visible && !paused && !reduced && !finished
  useEffect(() => {
    if (!running) return
    let previous = performance.now()
    const timer = window.setInterval(() => {
      const now = performance.now()
      const delta = Math.min(100, now - previous)
      previous = now
      setElapsed(time => Math.min(end, time + delta))
    }, 50)
    return () => window.clearInterval(timer)
  }, [running, end])

  useEffect(() => {
    if (finished && index + 1 < steps.length && !paused && !reduced) select(index + 1)
  }, [finished, index, steps.length, paused, reduced])

  function toggle() {
    if (finished || reduced) {
      select(finished ? 0 : index)
    } else {
      setPaused(value => !value)
    }
  }

  return {
    frame, width, index, select, overview, setOverview, toggle, paused, reduced, finished,
    progress: reduced ? 1 : elapsed / end,
    playback: { step, elapsed: reduced ? end : elapsed },
  }
}

export function PlaybackControl({ player, lang }: { player: ReturnType<typeof useWorkflowPlayer>; lang: "cn" | "en" }) {
  const en = lang === "en"
  const play = player.paused || player.reduced
  const Icon = player.finished ? RotateCcw : play ? Play : Pause
  const label = player.finished ? (en ? "Replay all steps" : "重新播放全部步骤")
    : play ? (en ? "Play demo" : "播放演示") : (en ? "Pause demo" : "暂停演示")
  return (
    <button type="button" onClick={player.toggle} title={label} aria-label={label}
      className="relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-muted">
      <svg viewBox="0 0 32 32" className="absolute inset-0 size-full -rotate-90 fill-none stroke-current" aria-hidden="true">
        <circle cx="16" cy="16" r="14" opacity=".15" />
        <circle cx="16" cy="16" r="14" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - player.progress} strokeWidth="2" />
      </svg>
      <Icon className="size-3.5" />
    </button>
  )
}

export function WorkflowPointer({ step, elapsed }: Playback) {
  const pointer = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState({ x: 210, y: 150 })
  const dragging = step === "canvas" && elapsed >= canvas.drag && elapsed < canvas.drop
  const cue = clicks[step].find(([at]) => elapsed < at + 500 || dragging)
  const [at, target] = cue ?? [0, null]
  const moving = !!target && elapsed >= at - 650
  const visible = moving || (target && step === "canvas" && elapsed >= canvas.drag)
  const pressed = dragging || (moving && elapsed >= at && elapsed < at + 180)
  const dragTime = dragging ? elapsed : null

  useLayoutEffect(() => {
    const root = pointer.current?.parentElement
    if (!root || !moving) return
    const node = root.querySelector(`[data-workflow-target="${target}"], [data-skill-input="${target}"], [data-skill-action="${target}"]`)
    if (!node) return
    const box = node.getBoundingClientRect()
    const frame = root.getBoundingClientRect()
    const scale = frame.width / root.offsetWidth
    if (!scale) return
    const anchor = target === "prompt" ? 0.2 : target === "seek" ? 16 / 42 : 0.5
    setPosition({
      x: (box.left + box.width * anchor - frame.left) / scale,
      y: (box.top + box.height / 2 - frame.top) / scale,
    })
  }, [moving, target, at, dragTime])

  return (
    <div ref={pointer} aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-50 transition-[transform,opacity] duration-[480ms,160ms] ease-[cubic-bezier(.22,.7,.2,1)] motion-reduce:transition-none"
      style={{ transform: `translate3d(${position.x}px,${position.y}px,0)`, opacity: visible ? 1 : 0, transitionDuration: dragging ? "50ms" : undefined }}>
      {moving && elapsed >= at && <span key={at} className="absolute -top-3 -left-3 size-6 rounded-full border-2 border-blue-500 bg-blue-400/25 motion-safe:animate-[ping_440ms_ease-out_1_forwards]" />}
      <MousePointer2 className="absolute -top-1 -left-1 size-7 fill-zinc-950 stroke-white drop-shadow-md transition-transform duration-100"
        style={{ transform: pressed ? "scale(.8)" : undefined }} strokeWidth={1.6} />
    </div>
  )
}
