import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { DESK_QUOTE, type DeskQuote } from '../data/deskQuote'
import { Part } from './Workstation'

function makePrint([first, second]: DeskQuote) {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 320
  const ctx = canvas.getContext('2d')!

  const paper = ctx.createLinearGradient(0, 0, 768, 320)
  paper.addColorStop(0, '#dfdccb')
  paper.addColorStop(1, '#b7b9a5')
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 768, 320)

  ctx.strokeStyle = '#899888'
  ctx.lineWidth = 2
  ctx.strokeRect(19, 19, 730, 282)
  ctx.fillStyle = '#547b75'
  ctx.fillRect(62, 72, 47, 6)

  ctx.font = '700 46px ui-monospace, monospace'
  ctx.fillStyle = '#22312d'
  ctx.fillText(first, 60, 157, 652)
  ctx.font = '550 41px ui-monospace, monospace'
  ctx.fillStyle = '#354944'
  ctx.fillText(second, 60, 218, 652)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

export default function QuotePoster() {
  const print = useMemo(() => makePrint(DESK_QUOTE), [])
  useEffect(() => () => print.dispose(), [print])

  return (
    <group position={[0.37, 1.97, -0.892]}>
      <Part size={[0.748, 0.327, 0.036]} color="#303738" radius={0.013} roughness={0.62} />
      <Part size={[0.705, 0.294, 0.010]} at={[0, 0, 0.018]} color="#777e72" radius={0.004} />
      <mesh position={[0, 0, 0.024]}>
        <planeGeometry args={[0.675, 0.281]} />
        <meshBasicMaterial color="#d7d7ce" map={print} toneMapped={false} />
      </mesh>
    </group>
  )
}
