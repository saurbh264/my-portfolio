import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { CanvasTexture, MathUtils, SRGBColorSpace, type MeshBasicMaterial } from 'three'
import { ABOUT, CONTACT, RESUME } from '../data/profile'
import { WORKS } from '../data/works'
import { ACHIEVEMENTS, SKILLS } from '../data/credentials'
import { TRACE, VOICE, type DemoReadout } from '../data/demoReadout'
import { Part } from './Workstation'
import { CENTER_DISPLAY, SCREEN_DEPTH, SCREEN_INSET } from './monitorLayout'
import { chapterFor, type SceneName, type StoryView } from './story'
import mountainPhoto from '../assets/mountain-photo.webp'

type Display =
  | 'about' | 'development' | 'terrain' | 'resume'
  | 'vision' | 'retrieval' | 'voice' | 'skills' | 'achievements'
  | 'contact' | 'mountains' | 'standby'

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

function paintDisplay(ctx: CanvasRenderingContext2D, display: Display, active: number, noise: CanvasPattern | null, photo?: HTMLImageElement) {
  if (display === 'mountains') {
    if (photo) {
      ctx.fillStyle = '#14151c'
      ctx.fillRect(0, 0, WIDTH, HEIGHT)
      ctx.drawImage(photo, 12, 12, WIDTH - 24, HEIGHT - 24)
      return
    }
    display = 'standby'
  }
  const golden = display === 'achievements' || display === 'contact'
  const accent = golden ? '#f0c087' : CYAN
  const base = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT)
  base.addColorStop(0, golden ? '#231d20' : '#132132')
  base.addColorStop(0.7, golden ? '#161316' : '#0c1422')
  base.addColorStop(1, golden ? '#3b281d' : '#14182d')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  ctx.strokeStyle = golden ? '#3b2c27' : '#203148'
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
  panel(ctx, 32, 28, 960, 540, golden ? '#876543' : '#344960')
  if (display !== 'standby') {
    ctx.fillStyle = accent
    ctx.fillRect(58, 59, 9, 9)
    label(ctx, {
      about: 'ABOUT', development: 'DEVELOPMENT', terrain: 'EXPLORATION', resume: 'CAREER TIMELINE',
      vision: 'SELECTED WORK / COMPUTER VISION', retrieval: 'SELECTED WORK / RETRIEVAL', voice: 'SELECTED WORK / VOICE',
      skills: 'TECHNICAL SKILLS', achievements: 'COMPETITION RESULTS', contact: 'CONTACT',
    }[display], 84, 73, accent)
    ctx.fillStyle = golden ? '#76543c' : '#33455c'
    ctx.fillRect(58, 99, 908, 2)
  }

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
    case 'development':
    case 'retrieval': {
      if (display === 'retrieval') {
        ctx.font = '600 53px system-ui, sans-serif'
        ctx.fillStyle = INK
        ctx.fillText(WORKS[1].name, 65, 167)
      }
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
      const nodes = [
        ['Query', 86, 277], ['Retrieve', 441, 199], ['Evaluate', 441, 355], ['Answer', 748, 277],
      ] as const
      for (const [index, [text, x, y]] of nodes.entries()) {
        const selected = display === 'retrieval' && index === active + 1
        ctx.fillStyle = selected ? '#23453f' : '#111d2e'
        ctx.fillRect(x, y, 197, 74)
        panel(ctx, x, y, 197, 74, selected ? '#a6dfc4' : '#638daa')
        label(ctx, text, x + 21, y + 45, INK)
      }
      label(ctx, display === 'retrieval' ? TRACE[active].action : WORKS[1].name, 86, 483)
      break
    }
    case 'terrain':
    case 'voice': {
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
      ctx.fillText(WORKS[2].name, 74, 286)
      label(ctx, 'ISRO Bhuvan', 77, 328)
      if (display === 'voice') {
        const language = active === 1 ? 'Hindi' : 'English'
        ctx.fillStyle = '#0c1828'
        ctx.fillRect(66, 423, 890, 123)
        ctx.fillStyle = '#aad6fa'
        for (let i = 0; i < 44; i++) {
          const height = 4 + Math.abs(Math.sin(i * (active === 1 ? 1.24 : 1.83))) * Math.sin(i / 44 * Math.PI) * 47
          ctx.fillRect(82 + i * 14, 460 - height / 2, 4, height)
        }
        label(ctx, active === 1 ? 'हिन्दी' : language, 785, 468, CYAN)
        ctx.fillStyle = INK
        ctx.font = '28px system-ui, sans-serif'
        ctx.fillText(VOICE[language], 82, 526, 850)
      }
      break
    }
    case 'vision': {
      ctx.font = '600 45px system-ui, sans-serif'
      ctx.fillStyle = INK
      ctx.fillText(WORKS[0].name, 65, 163, 884)
      const sky = ctx.createLinearGradient(0, 195, 0, 487)
      sky.addColorStop(0, '#142b51')
      sky.addColorStop(1, '#536483')
      ctx.fillStyle = sky
      ctx.fillRect(66, 193, 892, 320)
      const orb = ctx.createRadialGradient(726, 295, 4, 726, 295, 71)
      orb.addColorStop(0, '#aff4ff')
      orb.addColorStop(1, '#50bbe8')
      ctx.fillStyle = orb
      ctx.beginPath()
      ctx.arc(726, 295, 69, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#182b43'
      ctx.beginPath()
      ctx.moveTo(66, 450)
      ctx.lineTo(274, 314)
      ctx.lineTo(440, 423)
      ctx.lineTo(577, 356)
      ctx.lineTo(717, 414)
      ctx.lineTo(885, 331)
      ctx.lineTo(958, 402)
      ctx.lineTo(958, 513)
      ctx.lineTo(66, 513)
      ctx.closePath()
      ctx.fill()
      const split = 892 * active / 100
      if (noise) {
        ctx.fillStyle = noise
        ctx.fillRect(66, 193, split, 320)
      }
      ctx.fillStyle = CYAN
      ctx.fillRect(66 + Math.min(889, split), 193, 3, 320)
      label(ctx, 'PERTURBED', 79, 546)
      label(ctx, 'PURIFIED', 782, 546, CYAN)
      break
    }
    case 'resume': {
      ctx.font = '600 70px system-ui, sans-serif'
      ctx.fillStyle = INK
      ctx.fillText(RESUME.title, 65, 193)
      for (const [index, entry] of RESUME.entries.entries()) {
        const y = 222 + index * 59
        ctx.fillStyle = index === active ? '#214058' : '#121d2d'
        ctx.fillRect(66, y, 892, 48)
        ctx.fillStyle = index <= active ? CYAN : '#556e88'
        ctx.fillRect(66, y, 4, 48)
        ctx.font = '500 32px system-ui, sans-serif'
        ctx.fillStyle = index === active ? INK : MUTED
        ctx.fillText(entry.place.split(' · ')[0], 86, y + 34, 540)
        ctx.font = '21px ui-monospace, monospace'
        ctx.fillStyle = index === active ? CYAN : MUTED
        ctx.fillText(entry.period, 608, y + 31, 326)
      }
      break
    }
    case 'skills': {
      const skill = SKILLS[active]
      const mint = '#a6dfd6'
      ctx.font = '600 50px system-ui, sans-serif'
      ctx.fillStyle = INK
      ctx.fillText(skill.area, 64, 176, 892)
      ctx.beginPath()
      ctx.moveTo(276, 279)
      ctx.lineTo(748, 279)
      ctx.moveTo(512, 279)
      ctx.lineTo(512, 350)
      ctx.moveTo(276, 350)
      ctx.lineTo(748, 350)
      ctx.lineWidth = 3
      ctx.strokeStyle = '#568b87'
      ctx.stroke()
      skill.tools.slice(0, 4).forEach((tool, index) => {
        const x = index % 2 ? 588 : 116
        const y = index < 2 ? 246 : 317
        ctx.fillStyle = '#152735'
        ctx.fillRect(x, y, 320, 64)
        panel(ctx, x, y, 320, 64, index === active % 4 ? mint : '#587c96')
        label(ctx, tool, x + 22, y + 40, index === active % 4 ? mint : INK)
      })
      ctx.fillStyle = '#172832'
      ctx.fillRect(64, 432, 896, 77)
      ctx.fillStyle = MUTED
      ctx.font = '25px system-ui, sans-serif'
      ctx.fillText(skill.practice, 86, 477, 850)
      break
    }
    case 'achievements': {
      const [featured] = ACHIEVEMENTS
      const shine = ctx.createLinearGradient(0, 171, 0, 420)
      shine.addColorStop(0, '#ffe2af')
      shine.addColorStop(0.52, '#eebf83')
      shine.addColorStop(1, '#af784e')

      label(ctx, featured.qualifier.toUpperCase(), 77, 172, accent)
      ctx.fillStyle = shine
      ctx.font = '620 263px system-ui, sans-serif'
      ctx.fillText(featured.rank, 62, 420)
      panel(ctx, 485, 227, 419, 179, '#8d6644')
      ctx.fillStyle = '#f7e6ce'
      ctx.font = '500 32px system-ui, sans-serif'
      ctx.fillText(featured.event, 519, 303, 353)
      if (featured.context) label(ctx, featured.context, 519, 359, accent)
      break
    }
    case 'contact': {
      const edge = '#9c7759'
      panel(ctx, 72, 196, 180, 121, edge)
      ctx.beginPath()
      ctx.moveTo(74, 202)
      ctx.lineTo(162, 263)
      ctx.lineTo(250, 202)
      ctx.strokeStyle = accent
      ctx.stroke()
      ctx.fillStyle = '#f7e6ce'
      ctx.font = '600 99px system-ui, sans-serif'
      ctx.fillText('Let’s talk.', 302, 281, 607)
      ctx.font = '500 44px system-ui, sans-serif'
      ctx.fillText(CONTACT.email, 78, 415, 838)
      label(ctx, 'GitHub · LinkedIn', 78, 494, accent)
      break
    }
    case 'standby': {
      panel(ctx, 258, 160, 508, 280, '#507288')
      const line = ctx.createLinearGradient(392, 297, 640, 298)
      line.addColorStop(0, '#e5a86e')
      line.addColorStop(1, '#76cbe9')
      ctx.fillStyle = line
      ctx.fillRect(392, 298, 248, 4)
      break
    }
  }

}

function visionNoise(ctx: CanvasRenderingContext2D) {
  const tile = document.createElement('canvas')
  tile.width = 181
  tile.height = 137
  const grain = tile.getContext('2d')!
  for (let i = 0; i < 980; i++) {
    const x = (Math.imul(i, 173) ^ (i >>> 2)) % tile.width
    const y = (Math.imul(i, 137) ^ (i >>> 4)) % tile.height
    grain.fillStyle = i % 9 > 4 ? '#9f87fd6b' : '#72d9ff67'
    grain.fillRect(x, y, 3 + (i % 4), 2 + (i % 3))
  }
  return ctx.createPattern(tile, 'repeat')
}

function displayTexture(display: Display) {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')!
  const noise = display === 'development' ? visionNoise(ctx) : null
  paintDisplay(ctx, display, 0, noise)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return { ctx, texture, noise }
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
  view: MotionValue<StoryView>
  entry: MotionValue<number>
  demos: MotionValue<DemoReadout>
  onReady: () => void
}

type Panel = typeof DISPLAYS[number]['panel']

function screenPage(panel: Panel, scene: SceneName): Display {
  if (panel === 'development' && scene === 'resume') return 'resume'
  if (panel === 'development' && scene === 'skills') return 'skills'
  if (panel === 'about' && scene === 'achievements') return 'achievements'
  if (scene === 'contact') {
    if (panel === 'terrain') return 'contact'
    if (panel === 'about') return 'mountains'
  }
  if (chapterFor(scene) === 'projects') {
    return { development: 'vision', about: 'retrieval', terrain: 'voice' }[panel] as Display
  }
  return panel
}

function screenBrightness(panel: Panel, scene: SceneName) {
  if (scene === 'resume') return panel === 'development' ? 1 : 0.075
  if (scene === 'skills') return panel === 'development' ? 1 : 0.18
  if (scene === 'achievements') return panel === 'about' ? 1 : 0.065
  if (scene === 'contact') return { development: 0.27, about: 1, terrain: 0.9 }[panel]
  if (chapterFor(scene) === 'projects') return screenPage(panel, scene) === scene ? 1 : 0.20
  return panel === 'development' ? 0.90 : 1
}

function Monitor({ panel, position, width, height, angle, view, entry, demos, onReady }: typeof DISPLAYS[number] & MonitorMotion) {
  const { ctx, texture, noise } = useMemo(() => displayTexture(panel), [panel])
  const glass = useMemo(() => panel === 'about' ? glassTexture() : null, [panel])
  const currentDisplay = useRef<MeshBasicMaterial>(null)
  const glassDisplay = useRef<MeshBasicMaterial>(null)
  const painted = useRef<{ page: Display | null; item: number }>({ page: panel, item: 0 })
  const photo = useRef<HTMLImageElement>()
  const invalidate = useThree((state) => state.invalidate)
  const standHeight = position[1] - 0.82 - height * 0.35

  useEffect(() => () => {
    texture.dispose()
    glass?.dispose()
  }, [texture, glass])

  useEffect(() => {
    if (panel !== 'about') return
    let image: HTMLImageElement | undefined
    const loadContactPhoto = ({ from, to }: StoryView) => {
      if (image || (from.name !== 'contact' && to.name !== 'contact')) return
      image = new Image()
      image.onload = () => {
        photo.current = image
        if (painted.current.page === 'mountains') painted.current.page = null
        if (!document.hidden) invalidate()
      }
      image.src = mountainPhoto
    }

    const stop = view.on('change', loadContactPhoto)
    loadContactPhoto(view.get())
    return () => {
      stop()
      if (image) image.onload = null
    }
  }, [invalidate, panel, view])

  useFrame(() => {
    const { from, to, mix } = view.get()
    const fromPage = screenPage(panel, from.name)
    const toPage = screenPage(panel, to.name)
    const display = mix < 0.5 ? from : to
    const page = mix < 0.5 ? fromPage : toPage
    const readout = demos.get()
    let item = 0
    if (page === 'resume' || page === 'skills') item = display.item
    else if (page === 'vision' || page === 'retrieval') item = readout[page]
    else if (page === 'voice' && readout.voice === 'Hindi') item = 1
    const reveal = entry.get()

    if (painted.current.page !== page || painted.current.item !== item) {
      paintDisplay(ctx, page, item, noise, photo.current)
      painted.current = { page, item }
      texture.needsUpdate = true
    }

    if (currentDisplay.current) {
      const intensity = MathUtils.lerp(screenBrightness(panel, from.name), screenBrightness(panel, to.name), mix)
      const pageFade = fromPage === toPage ? 1 : MathUtils.lerp(0.12, 1, MathUtils.smoothstep(Math.abs(mix - 0.5), 0, 0.31))
      const power = panel === 'about'
        ? 1
        : MathUtils.lerp(0.035, 1, MathUtils.smoothstep(reveal, panel === 'development' ? 0.52 : 0.64, 0.96))
      currentDisplay.current.color.setScalar(intensity * power * pageFade)
    }
    if (glassDisplay.current) {
      const opacity = 1 - MathUtils.smoothstep(reveal, 0.30, 0.69)
      glassDisplay.current.opacity = opacity
      glassDisplay.current.visible = opacity > 0
    }
  })

  return (
    <group position={position} rotation={[0, angle, 0]}>
      <Part size={[width, height, 0.052]} radius={0.017} color="#222a37" metalness={0.58} castShadow />
      <Part size={[width - 0.018, height - 0.018, 0.012]} at={[0, 0, 0.026]} radius={0.01} color="#0b1019" />
      <mesh position={[0, 0.002, SCREEN_DEPTH]}
        onAfterRender={onReady}>
        <planeGeometry args={[width - SCREEN_INSET.width, height - SCREEN_INSET.height]} />
        <meshBasicMaterial ref={currentDisplay} map={texture} toneMapped={false} />
      </mesh>
      {glass && (
        <mesh position={[0, 0.002, SCREEN_DEPTH + 0.001]}>
          <planeGeometry args={[width - SCREEN_INSET.width, height - SCREEN_INSET.height]} />
          <meshBasicMaterial ref={glassDisplay} map={glass} toneMapped={false} transparent depthWrite={false} />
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

export function Monitors({ onReady, ...motion }: MonitorMotion) {
  const ready = useRef(false)
  const onFirstFrame = useCallback(() => {
    if (ready.current) return
    ready.current = true
    queueMicrotask(onReady)
  }, [onReady])

  return DISPLAYS.map((display) => <Monitor key={display.panel} {...display} {...motion} onReady={onFirstFrame} />)
}
