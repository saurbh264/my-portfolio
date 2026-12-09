import { useEffect, useRef } from 'react'

type Point = { x: number; y: number; at: number; action: boolean }

const LIFETIME = 230
const MAX_POINTS = 28

export default function NeonCursor() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const layer = canvas.current
    const context = layer?.getContext('2d')
    if (!layer || !context) return

    const forcedColors = window.matchMedia('(forced-colors: active)')
    const points: Point[] = []
    let frame = 0

    const clear = () => {
      context.clearRect(0, 0, layer.width, layer.height)
    }

    const reset = () => {
      cancelAnimationFrame(frame)
      frame = 0
      points.length = 0
      clear()
    }

    const resize = () => {
      reset()
      layer.width = window.innerWidth
      layer.height = window.innerHeight
      context.lineCap = 'round'
      context.lineJoin = 'round'
    }

    const paint = () => {
      frame = 0
      clear()
      const now = performance.now()
      while (points.length && now - points[0].at >= LIFETIME) points.shift()
      const pen = context

      for (let index = 1; index < points.length; index++) {
        const start = points[index - 1]
        const end = points[index]
        const freshness = 1 - (now - end.at) / LIFETIME
        pen.beginPath()
        pen.moveTo(start.x, start.y)
        pen.lineTo(end.x, end.y)

        pen.globalAlpha = freshness * 0.10
        pen.strokeStyle = end.action ? '#df6bff' : '#7e6cff'
        pen.lineWidth = 6 + 8 * freshness
        pen.stroke()
        pen.globalAlpha = freshness * 0.38
        pen.strokeStyle = end.action ? '#d88dff' : '#39d5fb'
        pen.lineWidth = 1.5 + 2.8 * freshness
        pen.stroke()
        pen.globalAlpha = freshness * 0.88
        pen.strokeStyle = end.action ? '#f7dcff' : '#ceffff'
        pen.lineWidth = 0.65 + freshness
        pen.stroke()
      }

      if (points.length > 1) frame = requestAnimationFrame(paint)
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || forcedColors.matches || document.hidden) return
      const target = event.target
      if (event.buttons || !(target instanceof Element)
        || target.closest('dialog[open], input[type="range"], textarea, [contenteditable="true"]')) {
        reset()
        return
      }

      const at = performance.now()
      const latest = points[points.length - 1]
      if (latest && at - latest.at >= LIFETIME) points.length = 0
      if (latest && Math.hypot(event.clientX - latest.x, event.clientY - latest.y) < 2) return

      points.push({ x: event.clientX, y: event.clientY, at,
        action: Boolean(target.closest('a, button, label, summary')) })
      if (points.length > MAX_POINTS) points.shift()
      if (!frame && points.length > 1) frame = requestAnimationFrame(paint)
    }

    const leave = (event: PointerEvent) => {
      if (!event.relatedTarget) reset()
    }

    resize()
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerout', leave, { passive: true })
    window.addEventListener('resize', resize)
    window.addEventListener('blur', reset)
    document.addEventListener('visibilitychange', reset)
    forcedColors.addEventListener('change', reset)
    return () => {
      reset()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerout', leave)
      window.removeEventListener('resize', resize)
      window.removeEventListener('blur', reset)
      document.removeEventListener('visibilitychange', reset)
      forcedColors.removeEventListener('change', reset)
    }
  }, [])

  return <canvas className="setup-neon-cursor" ref={canvas} aria-hidden="true" />
}
