import { useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'

const vertex = `
  varying vec2 uvPoint;
  void main() {
    uvPoint = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const steamFragment = `
  varying vec2 uvPoint;
  uniform float time;

  float ribbon(float x, float center, float width) {
    float distance = (x - center) / width;
    return exp(-distance * distance);
  }

  void main() {
    float y = uvPoint.y;
    float spread = smoothstep(0.0, 1.0, y);
    float sway = sin(y * 12.0 - time * 1.60) * (0.043 + spread * 0.14);
    float curl = sin(y * 21.0 - time * 2.13) * spread * 0.032;
    float main = ribbon(uvPoint.x, .48 + sway + curl + y * .04, .038 + y * .098);
    float second = ribbon(uvPoint.x, .56 - sway * .7 + curl, .032 + y * .105);
    float breaks = .64 + .36 * sin(y * 26.0 - time * 3.3 + sin(uvPoint.x * 13.0) * .53);
    float edge = smoothstep(0.0, .08, y) * (1.0 - smoothstep(.59, 1.0, y));
    float opacity = edge * (main * .46 * breaks + second * .19);
    gl_FragColor = vec4(.82, .87, .93, opacity);
  }
`

const rippleFragment = `
  varying vec2 uvPoint;
  uniform float time;
  void main() {
    vec2 p = (uvPoint - .5) * 2.0;
    float radius = length(p);
    float phase = fract(time * .53 + .31);
    float distance = (radius - mix(.22, .87, phase)) * 21.0;
    float wave = exp(-distance * distance);
    float reflected = .42 + .45 * smoothstep(-.48, .42, p.y);
    float fade = sin(phase * 3.14159) * (1.0 - smoothstep(.72, .98, radius));
    gl_FragColor = vec4(.79, .54, .34, wave * fade * reflected * .38);
  }
`

export default function CoffeeMotion({ time }: { time: MutableRefObject<number> }) {
  const steam = useRef<Mesh>(null)
  const clock = useMemo(() => ({ time: { value: 0 } }), [])

  useFrame(({ camera }) => {
    clock.time.value = time.current
    if (steam.current) {
      // Rotate around the mug's vertical axis and keep the steam upright.
      steam.current.rotation.y = Math.atan2(camera.position.x + 0.98, camera.position.z - 0.39) + 0.28
    }
  })

  return (
    <>
      <mesh ref={steam} position={[0, 0.276, 0]}>
        <planeGeometry args={[0.222, 0.318]} />
        <shaderMaterial uniforms={clock} vertexShader={vertex} fragmentShader={steamFragment} transparent depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.1148, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.060, 32]} />
        <shaderMaterial uniforms={clock} vertexShader={vertex} fragmentShader={rippleFragment} transparent depthWrite={false} />
      </mesh>
    </>
  )
}
