import { useEffect, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { MathUtils, PCFShadowMap, Vector3, type PerspectiveCamera } from 'three'
import { Monitors } from './Monitors'
import Workstation from './Workstation'
import { CENTER_DISPLAY, SCREEN_DEPTH, SCREEN_INSET } from './monitorLayout'

const wallVertex = `
  varying vec2 wallPoint;
  void main() {
    wallPoint = (modelMatrix * vec4(position, 1.0)).xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const wallFragment = `
  varying vec2 wallPoint;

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
    wall += vec3(.119, .102, .257) * pool(p, vec2(.32, 1.01), vec2(.84, 1.48));
    wall += vec3(.161, .080, .027) * pool(p, vec2(1.38, 1.28), vec2(1.6, 1.9));
    wall *= 1.0 - seam * .4;
    wall *= .72 + .28 * smoothstep(.05, .6, p.y);
    gl_FragColor = vec4(wall, 1.0);
  }
`

const HERO_POSITION = new Vector3(-0.53, 1.65, 4.12)
const HERO_TARGET = new Vector3(0.02, 1.04, 0.06)
const GLASS_TARGET = new Vector3(...CENTER_DISPLAY.position)
GLASS_TARGET.z += SCREEN_DEPTH
const GLASS_POSITION = GLASS_TARGET.clone()
GLASS_POSITION.z += 0.72
const RESUME_POSITION = new Vector3(-0.49, 1.42, 1.24)
const RESUME_TARGET = new Vector3(-0.81, 1.3, 0.035)

type StageMotion = { progress: MotionValue<number>; entry: MotionValue<number> }

function CameraRig({ progress, entry }: StageMotion) {
  const invalidate = useThree((state) => state.invalidate)
  const aim = useMemo(() => new Vector3(), [])

  useEffect(() => {
    const redraw = () => { if (!document.hidden) invalidate() }
    const stopScroll = progress.on('change', redraw)
    const stopEntry = entry.on('change', redraw)
    document.addEventListener('visibilitychange', redraw)
    return () => {
      stopScroll()
      stopEntry()
      document.removeEventListener('visibilitychange', redraw)
    }
  }, [entry, invalidate, progress])

  useFrame(({ camera: activeCamera, size }) => {
    const camera = activeCamera as PerspectiveCamera
    const width = Math.max(1, size.width)
    const height = Math.max(1, size.height)
    const aspect = width / height
    const portrait = aspect < 1.13
    const short = height < 600
    const t = MathUtils.smoothstep(progress.get(), 0, 1)
    const reveal = entry.get()

    aim.lerpVectors(HERO_TARGET, RESUME_TARGET, t)
    camera.position.lerpVectors(HERO_POSITION, RESUME_POSITION, t)
    let fitWidth = MathUtils.lerp(short ? 4.87 : 4.75, 1.54, t)
    let screenX = MathUtils.lerp(short ? 0.15 : 0.137, -0.145, t)
    let screenY = MathUtils.lerp(0.015, 0.025, t)

    if (portrait) {
      fitWidth = MathUtils.mapLinear(MathUtils.clamp(width, 360, 880), 360, 880, 1.55, 3.15)
      screenX = 0.025
      screenY = width <= 620 ? 0.225 : 0.2
      camera.position.set(-0.35, 1.58, 3.4)
      aim.set(0.05, 1.17, 0.09)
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

type StageProps = StageMotion & { onReady: () => void; onFailure: () => void }

function Room({ onFailure }: Pick<StageProps, 'onFailure'>) {
  const gl = useThree((state) => state.gl)

  useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextlost', onFailure)
    return () => canvas.removeEventListener('webglcontextlost', onFailure)
  }, [gl, onFailure])

  return (
    <>
      <color attach="background" args={['#101218']} />
      <mesh position={[0, 2.1, -0.915]}>
        <planeGeometry args={[24, 9]} />
        <shaderMaterial vertexShader={wallVertex} fragmentShader={wallFragment} />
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
      <pointLight position={[1.09, 1.74, -0.17]} color="#ffc18a" intensity={6.25} distance={2.5} />
      <pointLight position={[0.48, 1.88, -0.67]} color="#968aff" intensity={1.55} distance={2.4} />
      <pointLight position={[-0.85, 1.5, 0.49]} color="#85c9f8" intensity={0.53} distance={1.3} />
    </>
  )
}

export default function Scene({ progress, entry, onReady, onFailure }: StageProps) {
  return (
    <Canvas camera={{ near: 0.045, far: 38 }} frameloop="demand" dpr={[1, 1.4]}
      gl={{ antialias: true, alpha: false, stencil: false }}
      shadows={{ type: PCFShadowMap }}
    >
      <CameraRig progress={progress} entry={entry} />
      <Room onFailure={onFailure} />
      <Workstation />
      <Monitors progress={progress} entry={entry} onReady={onReady} />
    </Canvas>
  )
}
