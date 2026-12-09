import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const fragmentShader = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uAspect;

  float ridge(float x, float phase) {
    return sin(x * 6.5 + phase) * .039 + sin(x * 14.0 - phase) * .013
      + sin(x * 26.0 + phase) * .005;
  }

  void main() {
    vec2 uv = vUv;
    float horizon = .44;
    float skyDepth = clamp((uv.y - horizon) / (1.0 - horizon), 0.0, 1.0);
    vec3 sky = mix(vec3(.31, .34, .30), vec3(.045, .09, .12), skyDepth);
    vec2 light = (uv - vec2(.64, .57)) * vec2(clamp(uAspect, .72, 2.1), 1.);
    sky += vec3(.30, .21, .10) * exp(-dot(light, light) * 23.0);

    float distant = horizon + .07 + ridge(uv.x, 1.3);
    float nearRidge = horizon + .025 + ridge(uv.x, 3.7) * .65;
    vec3 hills = mix(sky, vec3(.17, .22, .22), 1.0 - smoothstep(distant - .003, distant, uv.y));
    hills = mix(hills, vec3(.09, .16, .17), 1.0 - smoothstep(nearRidge - .002, nearRidge, uv.y));

    float depth = clamp((horizon - uv.y) / horizon, 0.0, 1.0);
    vec3 water = mix(vec3(.15, .22, .23), vec3(.035, .073, .096), depth);
    float horizontalDrift = sin(uv.x * 19.0 + depth * 15.0 + uTime * .39);
    float ripples = sin(sqrt(depth) * 146.0 + horizontalDrift * 2.2 - uTime * .65);
    float reflection = exp(-abs(uv.x - .64 + horizontalDrift * .016) * (7.0 - depth * 3.0));
    water += vec3(.23, .16, .076) * reflection * smoothstep(.3, .99, ripples) * (1.0 - depth) * .64;

    vec3 color = mix(water, hills, smoothstep(horizon - .004, horizon + .003, uv.y));
    float vignette = smoothstep(.22, .82, length((uv - .5) * vec2(1., .86)));
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
    gl_FragColor = vec4(color * (1.0 - vignette * .32) + grain * .012, 1.0);
  }
`

export default function Scene({ onReady }: { onReady: () => void }) {
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uAspect: { value: 1 },
  }), [])

  useEffect(() => onReady(), [onReady])
  useFrame(({ clock, size }) => {
    uniforms.uTime.value = clock.elapsedTime
    uniforms.uAspect.value = size.width / Math.max(1, size.height)
  })

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  )
}
