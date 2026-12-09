import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { extend, useFrame, type BufferGeometryNode } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { CanvasTexture, Color, Object3D, SRGBColorSpace, Vector2, type Group, type InstancedMesh, type MeshBasicMaterial } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import CoffeeMotion from './CoffeeMotion'

extend({ RoundedBoxGeometry })

declare module '@react-three/fiber' {
  interface ThreeElements {
    roundedBoxGeometry: BufferGeometryNode<RoundedBoxGeometry, typeof RoundedBoxGeometry>
  }
}

type XYZ = readonly [number, number, number]

export function Part({
  size, at = [0, 0, 0], rotation, radius = 0.012, color, metalness = 0.12,
  roughness = 0.55, castShadow = false, receiveShadow = false, map,
}: {
  size: XYZ
  at?: XYZ
  rotation?: [number, number, number]
  radius?: number
  color: string
  metalness?: number
  roughness?: number
  castShadow?: boolean
  receiveShadow?: boolean
  map?: CanvasTexture
}) {
  return (
    <mesh position={at} rotation={rotation} castShadow={castShadow} receiveShadow={receiveShadow}>
      <roundedBoxGeometry args={[...size, 2, radius]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} map={map} />
    </mesh>
  )
}

function SoftShell({ at, size, color, metalness = 0.1 }: { at: XYZ; size: XYZ; color: string; metalness?: number }) {
  return (
    <mesh position={at} scale={size} castShadow>
      <sphereGeometry args={[1, 24, 16]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={0.46} />
    </mesh>
  )
}

function makeWood() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#44302a'
  ctx.fillRect(0, 0, 1024, 256)
  let seed = 412
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let y = 0; y < 256; y += 26) {
    ctx.fillStyle = random() > 0.5 ? '#59403635' : '#2015152c'
    ctx.fillRect(0, y, 1024, 26)
  }
  for (let i = 0; i < 520; i++) {
    const y = random() * 256
    const start = random() * 1024 - 120
    const length = 65 + random() * 440
    const drift = random() * 4 - 2
    ctx.lineWidth = random() * 0.9 + 0.3
    ctx.strokeStyle = random() > 0.55 ? '#a477592a' : '#160f133c'
    ctx.beginPath()
    ctx.moveTo(start, y)
    ctx.bezierCurveTo(start + length * 0.3, y + drift, start + length * 0.68, y - drift, start + length, y + drift)
    ctx.stroke()
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

const KEY_WIDTHS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
]

const KEYS = KEY_WIDTHS.flatMap((row, z) => {
  let start = -7.5
  return row.map((width) => {
    const key = { x: start + width / 2, z, width }
    start += width
    return key
  })
})

function Keyboard() {
  const caps = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = caps.current
    if (!mesh) return
    const key = new Object3D()
    KEYS.forEach(({ x, z, width }, index) => {
      key.position.set(x * 0.026, 0.021, (z - 2) * 0.025)
      key.scale.set(width - 0.13, 1, 1)
      key.updateMatrix()
      mesh.setMatrixAt(index, key.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [])

  return (
    <group position={[0.06, 0.842, 0.44]} rotation={[0, -0.045, 0]}>
      <Part size={[0.422, 0.023, 0.145]} color="#19202d" radius={0.012} metalness={0.45} castShadow />
      <Part size={[0.385, 0.003, 0.002]} at={[0, 0.005, 0.071]} color="#579bb0" />
      <instancedMesh ref={caps} args={[undefined, undefined, KEYS.length]} castShadow>
        <roundedBoxGeometry args={[0.026, 0.013, 0.022, 2, 0.0035]} />
        <meshStandardMaterial color="#66707e" roughness={0.58} metalness={0.15} />
      </instancedMesh>
    </group>
  )
}

function Headphones() {
  return (
    <group position={[-1.28, 0.82, -0.015]} rotation={[0, -0.15, 0]}>
      <Part size={[0.195, 0.02, 0.15]} at={[0, 0.01, 0]} radius={0.018} color="#29303a" metalness={0.55} castShadow />
      <Part size={[0.027, 0.305, 0.025]} at={[0, 0.16, -0.054]} color="#414752" metalness={0.65} />
      <Part size={[0.105, 0.02, 0.075]} at={[0, 0.315, -0.026]} color="#414752" radius={0.009} />
      <mesh position={[0, 0.219, 0.014]} castShadow>
        <torusGeometry args={[0.106, 0.015, 12, 36, Math.PI]} />
        <meshStandardMaterial color="#272e39" roughness={0.49} metalness={0.35} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.104, 0.184, 0.014]} rotation={[0, side * 0.5, side * 0.12]}>
          <Part size={[0.028, 0.09, 0.027]} at={[0, 0.045, 0]} color="#6f737d" metalness={0.66} />
          <SoftShell at={[0, 0, 0]} size={[0.043, 0.069, 0.037]} color="#2d3440" metalness={0.46} />
          <SoftShell at={[-side * 0.021, 0, 0.005]} size={[0.029, 0.058, 0.036]} color="#141923" />
          <Part size={[0.011, 0.026, 0.047]} at={[side * 0.029, 0.004, 0.013]}
            color="#484f5b" radius={0.009} metalness={0.65} />
        </group>
      ))}
    </group>
  )
}

const MUG_PROFILE = [
  [0, 0.005], [0.052, 0.005], [0.064, 0.012], [0.067, 0.021], [0.073, 0.123],
  [0.071, 0.132], [0.064, 0.133], [0.06, 0.124], [0.055, 0.034], [0.04, 0.021], [0, 0.021],
].map(([x, y]) => new Vector2(x, y))

function Mug({ time }: { time: MutableRefObject<number> }) {
  return (
    <group position={[-0.98, 0.82, 0.39]} rotation={[0, -0.28, 0]}>
      <mesh castShadow>
        <latheGeometry args={[MUG_PROFILE, 40]} />
        <meshStandardMaterial color="#e4cbb3" roughness={0.38} />
      </mesh>
      <mesh position={[0.064, 0.079, 0]} scale={[0.8, 1, 1]}>
        <torusGeometry args={[0.039, 0.008, 10, 28]} />
        <meshStandardMaterial color="#dbc5b0" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.113, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.061, 40]} />
        <meshStandardMaterial color="#37231f" roughness={0.22} />
      </mesh>
      <CoffeeMotion time={time} />
    </group>
  )
}

function ConsoleAndController() {
  return (
    <group position={[1.24, 0.82, 0.05]}>
      <group position={[0.036, 0, -0.09]} rotation={[0, -0.18, 0]}>
        <Part size={[0.225, 0.026, 0.25]} at={[0, 0.013, 0]} color="#1a202c" radius={0.012} castShadow />
        <Part size={[0.167, 0.377, 0.208]} at={[0, 0.207, 0]} rotation={[0, 0, -0.03]} color="#1b2332" radius={0.035} />
        <Part size={[0.039, 0.397, 0.222]} at={[-0.084, 0.213, 0]} rotation={[0, 0, -0.08]}
          color="#b5c3cc" roughness={0.45} radius={0.019} castShadow />
        <Part size={[0.052, 0.432, 0.235]} at={[0.079, 0.225, 0]} rotation={[0, 0, -0.12]}
          color="#e0d9cb" roughness={0.42} radius={0.025} castShadow />
        <Part size={[0.047, 0.006, 0.003]} at={[-0.011, 0.315, 0.106]} color="#64b9d3" radius={0.001} />
        {Array.from({ length: 5 }, (_, i) => (
          <Part key={i} size={[0.08, 0.004, 0.002]} at={[-0.011, 0.273 - 0.012 * i, 0.105]}
            color="#0c111a" radius={0.001} />
        ))}
      </group>
      <group position={[-0.04, 0.042, 0.25]} rotation={[0.12, -0.24, 0]}>
        <Part size={[0.154, 0.043, 0.071]} color="#39404d" radius={0.02} castShadow />
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.065, -0.007, 0.025]} rotation={[0, side * 0.32, 0]}>
            <SoftShell at={[0, 0, 0]} size={[0.033, 0.034, 0.064]} color="#343c49" />
            <SoftShell at={[-side * 0.033, 0.031, -0.018]} size={[0.017, 0.01, 0.017]} color="#151a23" />
          </group>
        ))}
        <Part size={[0.027, 0.008, 0.011]} at={[-0.06, 0.024, -0.012]} color="#171d28" />
        <Part size={[0.010, 0.008, 0.027]} at={[-0.06, 0.025, -0.012]} color="#171d28" />
        {[[0.059, 0.002], [0.039, -0.017], [0.078, -0.017], [0.059, -0.032]].map(([x, z]) => (
          <SoftShell key={x + ':' + z} at={[x, 0.026, z]} size={[0.006, 0.005, 0.006]} color="#8696a2" />
        ))}
      </group>
    </group>
  )
}

const WARM_DIFFUSER = new Color('#ffe1ad')
const COOL_DIFFUSER = new Color('#c4ebff')

function Lamp({ light }: { light: MotionValue<number> }) {
  const diffuser = useRef<MeshBasicMaterial>(null)
  useFrame(() => {
    diffuser.current?.color.copy(WARM_DIFFUSER).lerp(COOL_DIFFUSER, Math.max(0, -light.get()))
  })

  return (
    <group position={[1.37, 0.82, -0.35]}>
      <mesh position={[0, 0.013, 0]} castShadow>
        <cylinderGeometry args={[0.083, 0.092, 0.025, 32]} />
        <meshStandardMaterial color="#353139" roughness={0.43} metalness={0.58} />
      </mesh>
      <Part size={[0.017, 1.02, 0.017]} at={[0, 0.521, 0]} color="#655348" metalness={0.65} />
      <Part size={[0.30, 0.016, 0.017]} at={[-0.147, 1.02, 0.038]} rotation={[0, 0.25, 0.02]}
        color="#655348" metalness={0.65} />
      <group position={[-0.29, 1.006, 0.076]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.076, 0.114, 0.066, 36]} />
          <meshStandardMaterial color="#4a3a36" metalness={0.46} roughness={0.42} />
        </mesh>
        <mesh position={[0, -0.034, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.107, 36]} />
          <meshBasicMaterial ref={diffuser} color={WARM_DIFFUSER} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

const PC_SIGNAL = new Color('#62c3e0')

function Computer({ time }: { time: MutableRefObject<number> }) {
  const fan = useRef<Group>(null)
  const indicator = useRef<MeshBasicMaterial>(null)
  useFrame(() => {
    if (fan.current) fan.current.rotation.z = time.current * 3.35
    indicator.current?.color.copy(PC_SIGNAL).multiplyScalar(0.84 + 0.12 * Math.cos(time.current * 1.7))
  })

  return (
    <group position={[-0.97, 0.322, 0.041]} rotation={[0, -0.03, 0]}>
      <Part size={[0.33, 0.583, 0.51]} color="#1d232d" radius={0.019} castShadow />
      <Part size={[0.289, 0.522, 0.009]} at={[0, 0.008, 0.257]} color="#111a27" roughness={0.21} metalness={0.37} />
      <Part size={[0.24, 0.10, 0.009]} at={[0, -0.14, 0.265]} color="#2b3749" radius={0.008} />
      <mesh position={[0, 0.057, 0.266]}>
        <torusGeometry args={[0.082, 0.006, 8, 32]} />
        <meshStandardMaterial color="#354758" metalness={0.5} />
      </mesh>
      <group ref={fan} position={[0, 0.057, 0.269]}>
        {Array.from({ length: 7 }, (_, i) => {
          const a = i / 7 * Math.PI * 2
          return <Part key={i} size={[0.067, 0.022, 0.008]} at={[Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0]}
            rotation={[0, 0, a + 0.4]} color="#273444" radius={0.006} />
        })}
      </group>
      <SoftShell at={[0, 0.057, 0.272]} size={[0.029, 0.029, 0.006]} color="#3d4a59" metalness={0.5} />
      <mesh position={[0, -0.108, 0.271]}>
        <planeGeometry args={[0.203, 0.004]} />
        <meshBasicMaterial ref={indicator} color={PC_SIGNAL} toneMapped={false} />
      </mesh>
      <Part size={[0.022, 0.014, 0.003]} at={[0.085, 0.242, 0.265]} color="#47677c" />
    </group>
  )
}

export default function Workstation({ ambient, light }: { ambient: boolean; light: MotionValue<number> }) {
  const wood = useMemo(makeWood, [])
  const time = useRef(0)
  useEffect(() => () => wood.dispose(), [wood])
  useFrame((_, delta) => {
    if (ambient && !document.hidden) time.current += Math.min(delta, 0.11)
  }, -0.5)

  return (
    <>
      <Part size={[3.06, 0.079, 1.11]} at={[0, 0.78, 0.105]} radius={0.029}
        color="#ffffff" map={wood} roughness={0.55} castShadow receiveShadow />
      <Part size={[2.86, 0.083, 0.89]} at={[0, 0.705, 0.059]} color="#26232a" radius={0.023} />
      {[-1.34, 1.34].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Part size={[0.068, 0.71, 0.085]} at={[0, 0.38, -0.22]} color="#292d38" metalness={0.47} castShadow />
          <Part size={[0.097, 0.041, 0.77]} at={[0, 0.035, 0.08]} color="#2b303b" metalness={0.42} castShadow />
        </group>
      ))}
      <Part size={[0.945, 0.007, 0.325]} at={[0.24, 0.825, 0.465]} color="#2b2f3c"
        radius={0.003} roughness={0.94} receiveShadow />
      <Keyboard />
      <group position={[0.493, 0.832, 0.422]} rotation={[0, -0.13, 0]}>
        <SoftShell at={[0, 0.015, 0]} size={[0.037, 0.022, 0.062]} color="#434a58" />
        <Part size={[0.008, 0.005, 0.016]} at={[0, 0.035, -0.024]} color="#171e28" />
      </group>
      <group position={[0.729, 0.833, 0.474]} rotation={[0, -0.29, 0]}>
        <Part size={[0.075, 0.014, 0.151]} color="#4b5868" radius={0.007} metalness={0.69} castShadow />
        <Part size={[0.067, 0.003, 0.14]} at={[0, 0.008, 0]} color="#101b2a" radius={0.002}
          metalness={0.33} roughness={0.23} />
      </group>
      <Headphones />
      <Mug time={time} />
      <ConsoleAndController />
      <Lamp light={light} />
      <Computer time={time} />
    </>
  )
}
