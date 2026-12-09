import { useEffect, useRef, useState, type RefObject } from 'react'
import { useMotionValue } from 'framer-motion'
import { ABOUT_STAGE, type SceneName, type Stage, type StoryView } from '../scene/story'

type Cue = { name: SceneName; top: number; items: number[] }

function currentItem(cue: Cue, line: number) {
  let item = 0
  cue.items.forEach((top, index) => {
    if (top <= line) item = index
  })
  return { name: cue.name, item }
}

function sameStage(a: Stage, b: Stage) {
  return a.name === b.name && a.item === b.item
}

export default function usePortfolioStory(root: RefObject<HTMLElement>, travel: boolean) {
  const [active, setActive] = useState(ABOUT_STAGE)
  const activeRef = useRef(ABOUT_STAGE)
  const view = useMotionValue<StoryView>({ from: ABOUT_STAGE, to: ABOUT_STAGE, mix: 1 })
  const scrollY = useMotionValue(window.scrollY)

  useEffect(() => {
    if (!root.current) return
    const element = root.current
    const cueNodes = Array.from(element.querySelectorAll<HTMLElement>('[data-scene-cue]'))
    let cues: Cue[] = []
    let dirty = true
    let pending = 0

    function measure(y: number) {
      cues = cueNodes.map((node) => ({
        name: node.dataset.sceneCue as SceneName,
        top: node.getBoundingClientRect().top + y,
        items: Array.from(node.querySelectorAll('[data-scene-item]'), (item) => item.getBoundingClientRect().top + y),
      }))
    }

    function update() {
      pending = 0
      const y = window.scrollY
      scrollY.set(y)
      const height = window.innerHeight
      if (dirty) {
        measure(y)
        dirty = false
      }

      const line = y + height * 0.43
      const readingLine = y + Math.min(190, height * 0.28)
      let current = 0
      for (let i = 1; i < cues.length; i++) {
        if (cues[i].top > line) break
        current = i
      }

      const selected = cues[current] ? currentItem(cues[current], readingLine) : ABOUT_STAGE
      if (!sameStage(selected, activeRef.current)) {
        activeRef.current = selected
        setActive(selected)
      }

      const from = selected
      let to = selected
      let mix = 1

      if (travel && cues[current + 1]) {
        const next = cues[current + 1]
        const distance = next.top - line
        const span = Math.min(height * (selected.name === 'about' ? 0.76 : 0.46), (next.top - cues[current].top) * 0.72)
        if (distance < span) {
          to = currentItem(next, readingLine)
          mix = 1 - distance / span
        }
      }

      const last = view.get()
      if (!sameStage(last.from, from) || !sameStage(last.to, to) || last.mix !== mix) {
        view.set({ from, to, mix })
      }
    }

    const schedule = () => { if (!pending) pending = requestAnimationFrame(update) }
    const remeasure = () => { dirty = true; schedule() }
    const observer = new ResizeObserver(remeasure)
    observer.observe(element)
    cueNodes.forEach((node) => observer.observe(node))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', remeasure)
    window.addEventListener('pageshow', remeasure)
    schedule()

    return () => {
      cancelAnimationFrame(pending)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', remeasure)
      window.removeEventListener('pageshow', remeasure)
    }
  }, [root, scrollY, travel, view])

  return { active, view, scrollY }
}
