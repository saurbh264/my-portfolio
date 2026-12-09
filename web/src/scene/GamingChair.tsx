import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { CanvasTexture, Shape, SRGBColorSpace, type Group } from 'three'
import { Part } from './Workstation'

const shell = new Shape()
shell.moveTo(-0.15, 0)
shell.quadraticCurveTo(-0.20, 0.04, -0.205, 0.12)
shell.lineTo(-0.244, 0.40)
shell.quadraticCurveTo(-0.258, 0.48, -0.20, 0.51)
shell.quadraticCurveTo(-0.157, 0.539, -0.149, 0.601)
shell.quadraticCurveTo(-0.137, 0.654, -0.081, 0.657)
shell.lineTo(0.081, 0.657)
shell.quadraticCurveTo(0.137, 0.654, 0.149, 0.601)
shell.quadraticCurveTo(0.157, 0.539, 0.20, 0.51)
shell.quadraticCurveTo(0.258, 0.48, 0.244, 0.40)
shell.lineTo(0.205, 0.12)
shell.quadraticCurveTo(0.20, 0.04, 0.15, 0)
shell.closePath()

const BEVEL = { bevelThickness: 0.013, bevelSize: 0.012, bevelSegments: 2, curveSegments: 9 }
const REST_ANGLE = 1.54
const TRIM = '#547b75'
const UPHOLSTERY = '#515661'

function makeFabric() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#eeeeee'
  ctx.fillRect(0, 0, 128, 128)
  for (let row = 0; row < 128; row += 2) {
    ctx.fillStyle = row % 4 === 0 ? '#c2c4c867' : '#ffffff6b'
    for (let column = row % 4; column < 128; column += 4) {
      ctx.fillRect(column, row, 3, 1)
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export default function GamingChair({ turn }: { turn: MotionValue<number> }) {
  const seat = useRef<Group>(null)
  const fabric = useMemo(makeFabric, [])
  useEffect(() => () => fabric.dispose(), [fabric])
  useFrame(() => {
    if (seat.current) seat.current.rotation.y = REST_ANGLE + turn.get() * 0.80
  })

  return (
    <group position={[0.66, 0, 1.08]}>
      <mesh position={[0, 0.245, 0]}>
        <cylinderGeometry args={[0.032, 0.05, 0.277, 14]} />
        <meshStandardMaterial color="#333945" metalness={0.48} roughness={0.43} />
      </mesh>
      {Array.from({ length: 5 }, (_, index) => (
        <group key={index} rotation={[0, index * Math.PI * 0.4, 0]}>
          <Part at={[0, 0.085, 0.142]} size={[0.043, 0.036, 0.275]} rotation={[0.11, 0, 0]}
            color="#343846" radius={0.014} metalness={0.55} castShadow />
          <mesh position={[0, 0.035, 0.281]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.035, 0.035, 0.046, 14]} />
            <meshStandardMaterial color="#181a22" roughness={0.6} />
          </mesh>
        </group>
      ))}
      <group ref={seat} rotation={[0, REST_ANGLE, 0]}>
        <Part at={[0, 0.449, -0.012]} size={[0.52, 0.104, 0.48]} color="#2d3238" radius={0.048} />
        <Part at={[0, 0.487, -0.036]} size={[0.37, 0.058, 0.405]} color={UPHOLSTERY} map={fabric} roughness={0.9} radius={0.027} />
        {[-1, 1].map((side) => (
          <group key={side}>
            <Part at={[side * 0.218, 0.495, -0.023]} size={[0.085, 0.080, 0.414]} rotation={[0, side * 0.035, side * 0.18]}
              color="#383f46" radius={0.036} />
            <Part at={[side * 0.248, 0.492, -0.027]} size={[0.008, 0.013, 0.362]} color={TRIM} radius={0.004} />
            <Part at={[side * 0.281, 0.554, 0.045]} size={[0.053, 0.21, 0.060]} color="#353c45" radius={0.013} metalness={0.35} />
            <Part at={[side * 0.281, 0.66, -0.053]} size={[0.085, 0.041, 0.272]} color="#2c333b" radius={0.018} />
            <Part at={[side * 0.275, 0.671, -0.061]} size={[0.068, 0.021, 0.224]} color="#444b52" map={fabric} radius={0.01} />
          </group>
        ))}
        <group position={[0, 0.475, 0.195]} rotation={[0.15, 0, 0]}>
          <mesh>
            <extrudeGeometry args={[shell, { depth: 0.036, ...BEVEL }]} />
            <meshStandardMaterial color={TRIM} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.015, 0.022]} scale={[0.93, 0.95, 1]}>
            <extrudeGeometry args={[shell, { depth: 0.041, ...BEVEL }]} />
            <meshStandardMaterial color="#2a3139" roughness={0.48} />
          </mesh>
          {[-1, 1].map((side) => (
            <Part key={side} at={[side * 0.190, 0.316, -0.030]} size={[0.096, 0.40, 0.098]}
              rotation={[0, side * 0.22, -side * 0.12]} color="#343c44" radius={0.043} />
          ))}
          <Part at={[0, 0.288, -0.022]} size={[0.337, 0.447, 0.067]} color={UPHOLSTERY} map={fabric} roughness={0.9} radius={0.030} />
          <Part at={[0, 0.546, -0.027]} size={[0.172, 0.142, 0.023]} color="#23282f" radius={0.01} />
          <Part at={[0, 0.542, -0.063]} size={[0.240, 0.113, 0.087]} color="#4c535d" map={fabric} roughness={0.9} radius={0.041} />
          <Part at={[0, 0.164, -0.080]} size={[0.305, 0.139, 0.095]} color="#4c535d" map={fabric} roughness={0.9} radius={0.044} />
          <Part at={[0, 0.57, 0.074]} size={[0.071, 0.014, 0.004]} color={TRIM} radius={0.002} />
        </group>
      </group>
    </group>
  )
}
