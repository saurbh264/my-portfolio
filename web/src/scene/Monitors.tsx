import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { CanvasTexture, MathUtils, SRGBColorSpace, type MeshBasicMaterial } from 'three'
import { ABOUT, RESUME } from '../data/profile'
import { Part } from './Workstation'
import { CENTER_DISPLAY, SCREEN_DEPTH, SCREEN_INSET } from './monitorLayout'

type Display = 'about' | 'development' | 'terrain' | 'resume'

const INK = '#e9f1fb'
const MUTED = '#a2b5cc'
const CYAN = '#73d9f1'
const WIDTH = 1024
const HEIGHT = 600

function label(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, color = MUTED) {
  ctx.fillStyle = color
  ctx.font = '24px ui-monospace, monospace'
  ctx.fillText(value, x, y)
}

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, color: string) {
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, 8)
  ctx.stroke()
}

function displayTexture(display: Display) {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')!
  const base = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT)
  base.addColorStop(0, '#132132')
  base.addColorStop(0.7, '#0c1422')
  base.addColorStop(1, '#14182d')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  ctx.strokeStyle = '#203148'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let x = 32; x < WIDTH; x += 40) {
    ctx.moveTo(x, 84)
    ctx.lineTo(x, 560)
  }
  for (let y = 96; y < 565; y += 40) {
    ctx.moveTo(32, y)
    ctx.lineTo(992, y)
  }
  ctx.stroke()
  panel(ctx, 32, 28, 960, 540, '#344960')
  ctx.fillStyle = CYAN
  ctx.fillRect(58, 59, 9, 9)
  label(ctx, { about: 'ABOUT', development: 'DEVELOPMENT', terrain: 'EXPLORATION', resume: 'CAREER TIMELINE' }[display], 84, 73, CYAN)
  ctx.fillStyle = '#33455c'
  ctx.fillRect(58, 99, 908, 2)

  switch (display) {
    case 'about': {
      const lastSpace = ABOUT.name.lastIndexOf(' ')
      const glow = ctx.createRadialGradient(805, 318, 1, 805, 318, 242)
      glow.addColorStop(0, '#304f7880')
      glow.addColorStop(1, '#304f7800')
      ctx.fillStyle = glow
      ctx.fillRect(525, 102, 446, 452)
      panel(ctx, 660, 236, 164, 105, '#416380')
      panel(ctx, 785, 255, 155, 105, '#49668b')
      panel(ctx, 716, 200, 176, 155, CYAN)
      ctx.fillStyle = CYAN
      ctx.fillRect(765, 275, 78, 3)
      ctx.font = '600 65px system-ui, sans-serif'
      ctx.fillStyle = INK
      ctx.fillText(ABOUT.name.slice(0, lastSpace), 64, 252)
      ctx.fillText(ABOUT.name.slice(lastSpace + 1), 64, 326)
      ctx.font = '30px system-ui, sans-serif'
      ctx.fillStyle = MUTED
      ctx.fillText(ABOUT.role, 68, 385)
      label(ctx, 'Tokyo, Japan', 68, 494, CYAN)
      break
    }
    case 'development': {
      ctx.strokeStyle = '#527e9e'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(284, 314)
      ctx.lineTo(373, 314)
      ctx.lineTo(373, 236)
      ctx.lineTo(441, 236)
      ctx.moveTo(373, 314)
      ctx.lineTo(373, 392)
      ctx.lineTo(441, 392)
      ctx.moveTo(638, 236)
      ctx.lineTo(695, 236)
      ctx.lineTo(695, 392)
      ctx.lineTo(638, 392)
      ctx.moveTo(695, 314)
      ctx.lineTo(748, 314)
      ctx.stroke()
      for (const [text, x, y] of [
        ['Query', 86, 277], ['Retrieve', 441, 199], ['Evaluate', 441, 355], ['Answer', 748, 277],
      ] as const) {
        ctx.fillStyle = '#111d2e'
        ctx.fillRect(x, y, 197, 74)
        panel(ctx, x, y, 197, 74, '#638daa')
        label(ctx, text, x + 21, y + 45, INK)
      }
      label(ctx, 'MATFix AI', 86, 483)
      break
    }
    case 'terrain': {
      for (let i = 0; i < 13; i++) {
        const radius = 24 + i * 18
        ctx.beginPath()
        for (let step = 0; step <= 128; step++) {
          const a = (step / 128) * Math.PI * 2
          const r = radius * (1 + 0.15 * Math.sin(a * 3 + i * 0.12) + 0.13 * Math.cos(a * 5))
          const x = 627 + Math.cos(a) * r * 1.35
          const y = 325 + Math.sin(a) * r * 0.77
          if (step === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.closePath()
        ctx.lineWidth = i % 4 === 0 ? 3 : 1.6
        ctx.strokeStyle = i % 4 === 0 ? '#61c8eb' : '#536fbe'
        ctx.stroke()
      }
      ctx.fillStyle = INK
      ctx.font = '600 49px system-ui, sans-serif'
      ctx.fillText('SAARTHI', 74, 286)
      label(ctx, 'ISRO Bhuvan', 77, 328)
      break
    }
    case 'resume': {
      ctx.font = '600 70px system-ui, sans-serif'
      ctx.fillStyle = INK
      ctx.fillText(RESUME.title, 65, 193)
      for (const [index, entry] of RESUME.entries.entries()) {
        const y = 222 + index * 59
        ctx.fillStyle = index === 0 ? '#1e354c' : '#121d2d'
        ctx.fillRect(66, y, 892, 48)
        ctx.fillStyle = index === 0 ? CYAN : '#556e88'
        ctx.fillRect(66, y, 4, 48)
        ctx.font = '500 32px system-ui, sans-serif'
        ctx.fillStyle = index === 0 ? INK : MUTED
        ctx.fillText(entry.place.split(' · ')[0], 86, y + 34, 540)
        ctx.font = '21px ui-monospace, monospace'
        ctx.fillStyle = index === 0 ? CYAN : MUTED
        ctx.fillText(entry.period, 608, y + 31, 326)
      }
      break
    }
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function glassTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 288
  const ctx = canvas.getContext('2d')!
  const base = ctx.createLinearGradient(0, 0, 512, 288)
  base.addColorStop(0, '#10151f')
  base.addColorStop(0.47, '#202b3c')
  base.addColorStop(1, '#151824')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 512, 288)

  const reflection = ctx.createRadialGradient(278, 147, 0, 278, 147, 248)
  reflection.addColorStop(0, '#9dc7dcbb')
  reflection.addColorStop(0.58, '#80a5bd61')
  reflection.addColorStop(1, '#80a5bd00')
  ctx.fillStyle = reflection
  ctx.fillRect(30, 145, 452, 1)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

const DISPLAYS = [
  { panel: 'development', position: [-0.81, 1.31, 0.02], width: 0.70, height: 0.41, angle: 0.29 },
  CENTER_DISPLAY,
  { panel: 'terrain', position: [0.85, 1.38, 0.02], width: 0.70, height: 0.41, angle: -0.31 },
] as const

type MonitorMotion = {
  progress: MotionValue<number>
  entry: MotionValue<number>
  onReady: () => void
}

function Monitor({ panel, position, width, height, angle, progress, entry, onReady }: typeof DISPLAYS[number] & MonitorMotion) {
  const texture = useMemo(() => displayTexture(panel), [panel])
  const resume = useMemo(() => panel === 'development' ? displayTexture('resume') : null, [panel])
  const glass = useMemo(() => panel === 'about' ? glassTexture() : null, [panel])
  const currentDisplay = useRef<MeshBasicMaterial>(null)
  const resumeDisplay = useRef<MeshBasicMaterial>(null)
  const glassDisplay = useRef<MeshBasicMaterial>(null)
  const ready = useRef(false)
  const standHeight = position[1] - 0.82 - height * 0.35

  useEffect(() => () => {
    texture.dispose()
    resume?.dispose()
    glass?.dispose()
  }, [texture, resume, glass])

  useFrame(() => {
    const t = progress.get()
    const reveal = entry.get()
    if (currentDisplay.current) {
      const intensity = panel === 'development'
        ? 0.9 * (1 - MathUtils.smoothstep(t, 0.20, 0.41))
        : MathUtils.lerp(1, 0.085, MathUtils.smoothstep(t, 0.28, 0.89))
      const power = panel === 'about'
        ? 1
        : MathUtils.lerp(0.035, 1, MathUtils.smoothstep(reveal, panel === 'development' ? 0.52 : 0.64, 0.96))
      currentDisplay.current.color.setScalar(intensity * power)
    }
    if (glassDisplay.current) {
      const opacity = 1 - MathUtils.smoothstep(reveal, 0.30, 0.69)
      glassDisplay.current.opacity = opacity
      glassDisplay.current.visible = opacity > 0
    }
    if (resumeDisplay.current) resumeDisplay.current.opacity = MathUtils.smoothstep(t, 0.38, 0.65)
  })

  return (
    <group position={position} rotation={[0, angle, 0]}>
      <Part size={[width, height, 0.052]} radius={0.017} color="#222a37" metalness={0.58} castShadow />
      <Part size={[width - 0.018, height - 0.018, 0.012]} at={[0, 0, 0.026]} radius={0.01} color="#0b1019" />
      <mesh position={[0, 0.002, SCREEN_DEPTH]}
        onAfterRender={() => {
          if (panel === 'about' && !ready.current) {
            ready.current = true
            queueMicrotask(onReady)
          }
        }}>
        <planeGeometry args={[width - SCREEN_INSET.width, height - SCREEN_INSET.height]} />
        <meshBasicMaterial ref={currentDisplay} map={texture} toneMapped={false} />
      </mesh>
      {glass && (
        <mesh position={[0, 0.002, SCREEN_DEPTH + 0.001]}>
          <planeGeometry args={[width - SCREEN_INSET.width, height - SCREEN_INSET.height]} />
          <meshBasicMaterial ref={glassDisplay} map={glass} toneMapped={false} transparent depthWrite={false} />
        </mesh>
      )}
      {resume && (
        <mesh position={[0, 0.002, SCREEN_DEPTH + 0.001]}>
          <planeGeometry args={[width - SCREEN_INSET.width, height - SCREEN_INSET.height]} />
          <meshBasicMaterial ref={resumeDisplay} map={resume} toneMapped={false} transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      <Part size={[0.061, standHeight, 0.056]} at={[0, 0.82 - position[1] + standHeight / 2, -0.06]}
        color="#424854" metalness={0.64} />
      <Part size={[width * 0.40, 0.017, 0.21]} at={[0, 0.83 - position[1], -0.03]}
        color="#333b48" metalness={0.62} castShadow />
      <mesh position={[width / 2 - 0.035, -height / 2 + 0.011, 0.031]}>
        <planeGeometry args={[0.011, 0.0027]} />
        <meshBasicMaterial color="#73d9f1" toneMapped={false} />
      </mesh>
    </group>
  )
}

export function Monitors(props: MonitorMotion) {
  return DISPLAYS.map((display) => <Monitor key={display.panel} {...display} {...props} />)
}
