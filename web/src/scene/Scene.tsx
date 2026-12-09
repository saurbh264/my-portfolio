import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { MathUtils, PCFShadowMap, Vector3, type PerspectiveCamera, type PointLight } from 'three'
import { Monitors } from './Monitors'
import Workstation from './Workstation'
import DeskBug from './DeskBug'
import { CENTER_DISPLAY, SCREEN_DEPTH, SCREEN_INSET } from './monitorLayout'
import type { SceneName, StoryView } from './story'

const wallVertex = `
  varying vec2 wallPoint;
  void main() {
    wallPoint = (modelMatrix * vec4(position, 1.0)).xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const wallFragment = `
  varying vec2 wallPoint;
  uniform float warmth;

  float pool(vec2 p, vec2 center, vec2 scale) {
    vec2 d = (p - center) * scale;
    return exp(-dot(d, d));
  }

  void main() {
    vec2 p = wallPoint;
    float seam = 1.0 - smoothstep(.002, .009, abs(fract((p.x + .29) / .54) - .5) * .54);
    float facet = sin(floor((p.x + .02) / .54) * 1.8) * .007;
    float texture = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .009;
    vec3 wall = vec3(.075, .080, .106) + facet + texture;
    wall += mix(vec3(.119, .102, .257), vec3(.195, .096, .040), warmth)
      * pool(p, vec2(.32, 1.01), vec2(.84, 1.48));
    wall += mix(vec3(.161, .080, .027), vec3(.27, .128, .036), warmth)
      * pool(p, vec2(1.38, 1.28), vec2(1.6, 1.9));
    wall *= 1.0 - seam * .4;
    wall *= .72 + .28 * smoothstep(.05, .6, p.y);
    gl_FragColor = vec4(wall, 1.0);
  }
`

const GLASS_TARGET = new Vector3(...CENTER_DISPLAY.position)
GLASS_TARGET.z += SCREEN_DEPTH
const GLASS_POSITION = GLASS_TARGET.clone()
GLASS_POSITION.z += 0.72

function pose(eye: [number, number, number], target: [number, number, number], width: number, previewHeight: number,
  offset: number, warmth = 0) {
  return { eye: new Vector3(...eye), aim: new Vector3(...target), width, previewHeight, offset, warmth }
}

const POSES: Record<SceneName, ReturnType<typeof pose>> = {
  about: pose([-0.53, 1.65, 4.12], [0.02, 1.04, 0.06], 4.75, 1.06, 0.137),
  resume: pose([-0.49, 1.42, 1.28], [-0.81, 1.30, 0.035], 1.65, 0.64, 0.225, 0.05),
  vision: pose([-0.64, 1.49, 1.53], [-0.81, 1.26, 0.04], 1.78, 0.63, 0.21, 0.03),
  retrieval: pose([0.10, 1.52, 1.59], [0.02, 1.32, -0.04], 2.06, 0.76, 0.205),
  voice: pose([0.55, 1.49, 1.61], [0.85, 1.31, 0.04], 1.84, 0.69, 0.201, 0.1),
  skills: pose([-0.66, 1.26, 2.04], [-0.83, 0.94, 0.06], 2.85, 1.34, 0.195, 0.12),
  achievements: pose([0.12, 1.52, 1.65], [0.02, 1.32, -0.05], 2.08, 0.79, 0.21, 1),
  contact: pose([0.43, 1.59, 3.86], [0.13, 1.08, 0.04], 4.7, 1.03, 0.135, 0.52),
}

type StageMotion = { view: MotionValue<StoryView>; entry: MotionValue<number> }

function CameraRig({ view, entry }: StageMotion) {
  const invalidate = useThree((state) => state.invalidate)
  const aim = useMemo(() => new Vector3(), [])

  useEffect(() => {
    const redraw = () => { if (!document.hidden) invalidate() }
    const stopScroll = view.on('change', redraw)
    const stopEntry = entry.on('change', redraw)
    document.addEventListener('visibilitychange', redraw)
    return () => {
      stopScroll()
      stopEntry()
      document.removeEventListener('visibilitychange', redraw)
    }
  }, [entry, invalidate, view])

  useFrame(({ camera: activeCamera, size }) => {
    const camera = activeCamera as PerspectiveCamera
    const width = Math.max(1, size.width)
    const height = Math.max(1, size.height)
    const aspect = width / height
    const portrait = aspect < 1.13
    const short = height < 600
    const { from, to, mix, frame } = view.get()
    if (frame && (frame.right <= frame.left || frame.bottom <= frame.top)) return
    const t = MathUtils.smoothstep(mix, 0, 1)
    const reveal = entry.get()
    const origin = POSES[from.name]
    const destination = POSES[to.name]
    aim.lerpVectors(origin.aim, destination.aim, t)
    camera.position.lerpVectors(origin.eye, destination.eye, t)
    let fitWidth = MathUtils.lerp(origin.width, destination.width, t)
    let screenX = MathUtils.lerp(origin.offset, destination.offset, t)
    let screenY = 0.025

    if (to.name === 'about' && portrait) {
      fitWidth = MathUtils.mapLinear(MathUtils.clamp(width, 360, 880), 360, 880, 1.55, 3.15)
      screenX = 0.025
      screenY = width <= 620 ? 0.225 : 0.2
      camera.position.set(-0.35, 1.58, 3.4)
      aim.set(0.05, 1.17, 0.09)
    } else if (to.name === 'about' && short) {
      fitWidth = 4.87
      screenX = 0.15
    } else if (frame && to.name !== 'about') {
      const frameWidth = frame.right - frame.left
      const frameAspect = frameWidth / (frame.bottom - frame.top)
      const desiredWidth = Math.max(destination.width * 0.66, destination.previewHeight * frameAspect)
      fitWidth = desiredWidth * width / frameWidth
      screenX = (frame.left + frame.right) / (2 * width) - 0.5
      screenY = 0.5 - (frame.top + frame.bottom) / (2 * height)
    }

    if (reveal < 1) {
      camera.position.lerp(GLASS_POSITION, 1 - reveal)
      aim.lerp(GLASS_TARGET, 1 - reveal)
      const glassWidth = CENTER_DISPLAY.width - SCREEN_INSET.width
      const glassHeight = CENTER_DISPLAY.height - SCREEN_INSET.height
      const glassFit = Math.min(glassWidth, glassHeight * aspect) * 0.92
      fitWidth = MathUtils.lerp(glassFit, fitWidth, reveal)
      screenX *= reveal
      screenY *= reveal
    }

    camera.fov = MathUtils.radToDeg(2 * Math.atan((fitWidth / aspect) / (2 * camera.position.distanceTo(aim))))
    camera.lookAt(aim)
    camera.setViewOffset(width, height, -screenX * width, screenY * height, width, height)
  }, -1)

  return null
}

type StageProps = StageMotion & { bug: MotionValue<number>; onReady: () => void; onFailure: () => void }

function Room({ onFailure, view }: Pick<StageProps, 'onFailure' | 'view'>) {
  const gl = useThree((state) => state.gl)
  const light = useRef<PointLight>(null)
  const uniforms = useMemo(() => ({ warmth: { value: 0 } }), [])

  useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextlost', onFailure)
    return () => canvas.removeEventListener('webglcontextlost', onFailure)
  }, [gl, onFailure])

  useFrame(() => {
    const { from, to, mix } = view.get()
    const warmth = MathUtils.lerp(POSES[from.name].warmth, POSES[to.name].warmth, MathUtils.smoothstep(mix, 0, 1))
    uniforms.warmth.value = warmth
    if (light.current) light.current.intensity = 6.25 + warmth * 4.0
  })

  return (
    <>
      <color attach="background" args={['#101218']} />
      <mesh position={[0, 2.1, -0.915]}>
        <planeGeometry args={[24, 9]} />
        <shaderMaterial vertexShader={wallVertex} fragmentShader={wallFragment} uniforms={uniforms} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color="#242430" roughness={0.88} />
      </mesh>
      <hemisphereLight color="#c9d9fc" groundColor="#716772" intensity={1.36} />
      <directionalLight position={[-1.4, 5, 2.8]} color="#e4edff" intensity={1.16}
        castShadow shadow-mapSize={[1024, 1024]} shadow-normalBias={0.018} shadow-bias={-0.00025}
        shadow-radius={3.6} shadow-autoUpdate={false} shadow-needsUpdate
        shadow-camera-left={-2.5} shadow-camera-right={2.5} shadow-camera-bottom={-2.2} shadow-camera-top={2.2} />
      <pointLight ref={light} position={[1.09, 1.74, -0.17]} color="#ffc18a" intensity={6.25} distance={2.5} />
      <pointLight position={[0.48, 1.88, -0.67]} color="#968aff" intensity={1.55} distance={2.4} />
      <pointLight position={[-0.85, 1.5, 0.49]} color="#85c9f8" intensity={0.53} distance={1.3} />
    </>
  )
}

export default function Scene({ view, entry, bug, onReady, onFailure }: StageProps) {
  return (
    <Canvas camera={{ near: 0.045, far: 38 }} frameloop="demand" dpr={[1, 1.4]}
      gl={{ antialias: true, alpha: false, stencil: false }}
      shadows={{ type: PCFShadowMap }}
    >
      <CameraRig view={view} entry={entry} />
      <Room onFailure={onFailure} view={view} />
      <Workstation />
      <Monitors view={view} entry={entry} onReady={onReady} />
      <DeskBug phase={bug} view={view} />
    </Canvas>
  )
}
