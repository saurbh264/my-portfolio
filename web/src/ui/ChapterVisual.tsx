import type { SceneName } from '../scene/story'

export default function ChapterVisual({ scene }: { scene: SceneName }) {
  return <div className="chapter-visual" data-scene-window={scene} aria-hidden="true"><i /></div>
}
