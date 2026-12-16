"use client"

import { useEffect, useRef, type ReactNode, type RefObject } from "react"

import { cn } from "@/lib/utils"
import { WorkflowContext, WorkflowPointer, type useWorkflowPlayer } from "./workflow-playback"

const cellSize = 10
const fadeTime = 650

export function InteractiveGrid({ windowRef, className }: { windowRef?: RefObject<HTMLDivElement | null>; className?: string }) {
  const background = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = background.current
    const frame = canvas?.parentElement
    const ctx = canvas?.getContext("2d")
    if (!canvas || !frame || !ctx) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    const cells = new Map<number, { x: number; y: number; start: number; opacity: number }>()
    let request = 0
    let lastCell = -1

    const clear = () => {
      cancelAnimationFrame(request)
      request = 0
      lastCell = -1
      cells.clear()
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }

    const draw = (now: number) => {
      for (const [key, cell] of cells) {
        ctx.clearRect(cell.x, cell.y, cellSize, cellSize)
        const age = (now - cell.start) / fadeTime
        if (age >= 1) {
          cells.delete(key)
          continue
        }
        ctx.globalAlpha = cell.opacity * (1 - Math.max(0, age)) ** 2
        ctx.fillRect(cell.x + 1, cell.y + 1, cellSize - 1, cellSize - 1)
      }
      request = cells.size ? requestAnimationFrame(draw) : 0
      if (!request) lastCell = -1
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch" || reduced.matches) return
      if (event.target instanceof Element && event.target.closest("[data-grid-exclude]")) return
      const { clientX, clientY } = event
      // The animated workflow window is inert, so it cannot be the pointer target.
      if (windowRef) {
        const card = windowRef.current?.getBoundingClientRect()
        if (!card || (clientX >= card.left && clientX <= card.right && clientY >= card.top && clientY <= card.bottom)) return
      }

      const box = canvas.getBoundingClientRect()
      if (!box.width || !box.height) return
      const x = Math.floor((clientX - box.left) * canvas.width / box.width / cellSize) * cellSize
      const y = Math.floor((clientY - box.top) * canvas.height / box.height / cellSize) * cellSize
      const key = y * canvas.width + x
      if (lastCell === key) return
      lastCell = key

      const start = performance.now()
      for (let i = -3; i <= 3; i++) {
        for (let j = -3; j <= 3; j++) {
          const distance = Math.hypot(i, j)
          if (distance > 3 || (distance && Math.random() < 0.56)) continue
          const px = x + i * cellSize
          const py = y + j * cellSize
          if (px < 0 || py < 0 || px >= canvas.width || py >= canvas.height) continue
          const opacity = 0.6 * (1 - distance / 4) * (0.5 + Math.random() * 0.5)
          cells.set(py * canvas.width + px, { x: px, y: py, start, opacity })
        }
      }
      if (!request) {
        ctx.fillStyle = getComputedStyle(canvas).color
        request = requestAnimationFrame(draw)
      }
    }

    // Mirror background-repeat: round so the pointer and the last tile share the same edges.
    const fit = (length: number) => Math.max(1, Math.round(length / cellSize)) * cellSize
    const resize = new ResizeObserver(([{ contentRect }]) => {
      clear()
      canvas.width = fit(contentRect.width)
      canvas.height = fit(contentRect.height)
    })
    resize.observe(canvas)
    frame.addEventListener("pointermove", move)
    reduced.addEventListener("change", clear)
    return () => {
      clear()
      resize.disconnect()
      frame.removeEventListener("pointermove", move)
      reduced.removeEventListener("change", clear)
    }
  }, [windowRef])

  return (
    <>
      <div
        aria-hidden="true"
        className={cn("pointer-events-none absolute inset-0 -z-10 text-foreground/8 [mask-image:linear-gradient(to_bottom,transparent,black_85%)]", className)}
        style={{
          backgroundImage: "linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)",
          backgroundSize: `${cellSize}px ${cellSize}px`,
          backgroundRepeat: "round",
        }}
      />
      <canvas ref={background} aria-hidden="true"
        className={cn("absolute inset-0 -z-10 size-full text-primary opacity-65 dark:opacity-50", className)} />
    </>
  )
}

export function WorkflowWindow({ player, crop, desktopWidth, desktopHeight, heightRatio, children }: {
  player: ReturnType<typeof useWorkflowPlayer>
  crop: { x: number; y: number; width: number }
  desktopWidth: number
  desktopHeight: number
  heightRatio: number
  children: ReactNode
}) {
  const { frame, width, overview, playback } = player
  const windowRef = useRef<HTMLDivElement>(null)
  if (overview) {
    const fullWidth = desktopWidth + 160
    crop = { x: -80, y: (desktopHeight - fullWidth * heightRatio) / 2, width: fullWidth }
  }
  const scale = width / crop.width

  return (
    <div className="relative isolate overflow-hidden rounded-xl border bg-muted/40">
      <InteractiveGrid windowRef={windowRef} />
      {/* This element measures the camera. Only the outer grid clips the moving desktop. */}
      <div ref={frame} className="relative" style={{ aspectRatio: 1 / heightRatio }}>
        {width > 0 && (
          <div
            ref={windowRef}
            inert
            className={cn(
              "absolute left-0 top-0 origin-top-left rounded-xl bg-background shadow-xl shadow-black/10 ring-1 ring-border dark:shadow-black/45",
              "transition-transform duration-500 ease-in-out motion-reduce:transition-none",
              "[&>[data-notegen-desktop]]:border-0 [&>[data-notegen-desktop]]:shadow-none [&_[data-notegen-writing]_article>div]:pb-10",
            )}
            style={{
              width: desktopWidth, height: desktopHeight,
              // Interpolate screen offsets directly so aligned edges stay fixed while zooming.
              transform: `translate(${-crop.x * scale}px, ${-crop.y * scale}px) scale(${scale})`,
            }}
          >
            <WorkflowContext.Provider value={playback}>
              {children}
              <WorkflowPointer {...playback} />
            </WorkflowContext.Provider>
          </div>
        )}
      </div>
    </div>
  )
}
