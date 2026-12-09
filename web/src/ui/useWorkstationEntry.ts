import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, useMotionValue, useMotionValueEvent, type MotionValue } from 'framer-motion'

function atHero() {
  const { hash } = window.location
  return window.scrollY <= 12 && (!hash || hash === '#top')
}

export default function useWorkstationEntry(sceneReady: boolean, reducedMotion: boolean, scrollY: MotionValue<number>) {
  const [entered, setEntered] = useState(false)
  const initialHash = useRef(window.location.hash)
  const playback = useRef<{ stop: () => void } | null>(null)
  const entry = useMotionValue(reducedMotion || !atHero() ? 1 : 0)

  const settle = useCallback(() => {
    playback.current?.stop()
    playback.current = null
    entry.jump(1)
  }, [entry])

  useEffect(() => () => playback.current?.stop(), [])
  useEffect(() => {
    if (reducedMotion || (entered && !sceneReady)) settle()
  }, [entered, reducedMotion, sceneReady, settle])

  useLayoutEffect(() => {
    const hash = initialHash.current
    if (!entered || !hash || hash === '#top' || hash !== window.location.hash) return
    const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    if (navigation && navigation.type !== 'navigate') return

    // The fragment target can mount while the native intro dialog is still open.
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [entered])

  useMotionValueEvent(scrollY, 'change', (position) => {
    if (position > 12 && playback.current) settle()
  })

  const finishIntro = useCallback(() => {
    setEntered(true)
    if (!sceneReady || reducedMotion || !atHero() || document.hidden || entry.get() === 1) {
      settle()
      return
    }

    const compact = window.matchMedia('(max-width: 760px), (max-height: 599px), (max-aspect-ratio: 113/100)').matches
    playback.current = animate(entry, 1, {
      duration: compact ? 0.60 : 0.76,
      ease: [0.27, 0.65, 0.30, 1],
      onComplete: () => { playback.current = null },
    })
  }, [entry, reducedMotion, sceneReady, settle])

  return { entry, entered, finishIntro }
}
