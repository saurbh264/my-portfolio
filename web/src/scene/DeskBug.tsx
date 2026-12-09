import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import type { Group } from 'three'
import type { StoryView } from './story'

export default function DeskBug({ phase, view }: { phase: MotionValue<number>; view: MotionValue<StoryView> }) {
  const beetle = useRef<Group>(null)
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => phase.on('change', () => { if (!document.hidden) invalidate() }), [phase, invalidate])

  useFrame(() => {
    const mesh = beetle.current
    if (!mesh) return
    const { from, to, mix } = view.get()
    const stage = mix < 0.76 ? from : to
    mesh.visible = stage.name === 'contact'
    if (!mesh.visible) return

    const t = phase.get()
    const scurry = Math.sin(Math.PI * t)
    mesh.position.set(0.77 - 0.55 * t, 0.834 + scurry * 0.022, 0.611 + scurry * 0.05)
    mesh.rotation.y = -Math.PI / 2 + scurry * Math.sin(t * 34) * 0.31
  })

  return (
    <group ref={beetle} visible={false}>
      {[-1, 1].flatMap((side) => (
        [-0.015, 0, 0.014].map((z) => (
          <mesh key={side + ':' + z} position={[side * 0.021, 0.003, z]}
            rotation={[0, side * z * 24, side * -1.36]}>
            <capsuleGeometry args={[0.0021, 0.021, 3, 6]} />
            <meshStandardMaterial color="#5f513b" roughness={0.68} />
          </mesh>
        ))
      ))}
      <mesh position={[0, 0.012, 0]} scale={[0.018, 0.012, 0.024]}>
        <sphereGeometry args={[1, 18, 12]} />
        <meshStandardMaterial color="#927450" metalness={0.44} roughness={0.39} />
      </mesh>
      <mesh position={[0, 0.009, 0.021]} scale={[0.009, 0.006, 0.008]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color="#2e2824" />
      </mesh>
    </group>
  )
}
