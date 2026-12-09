import { Component, lazy, Suspense, useCallback, useRef, useState, useSyncExternalStore, type ReactNode, type Ref } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import Resume from './ui/Resume'
import Works from './ui/Works'
import Credentials from './ui/Credentials'
import Footer from './ui/Footer'
import LoadingScreen from './ui/LoadingScreen'
import useWorkstationEntry from './ui/useWorkstationEntry'
import { ABOUT } from './data/profile'
import './workstation.css'

const Scene = lazy(() => import('./scene/Scene'))
const travelMode = mediaQuery('(min-width: 961px) and (min-height: 600px) and (min-aspect-ratio: 113/100)')
const reducedMotionMode = mediaQuery('(prefers-reduced-motion: reduce)')
const surnameAt = ABOUT.name.lastIndexOf(' ')
const chapters = [
  ['#resume', 'Résumé'],
  ['#projects', 'Selected work'],
  ['#skills', 'Skills'],
  ['#achievements', 'Achievements'],
  ['#contact', 'Contact'],
] as const

function mediaQuery(query: string) {
  return {
    matches: () => window.matchMedia(query).matches,
    subscribe(callback: () => void) {
      const mode = window.matchMedia(query)
      mode.addEventListener('change', callback)
      return () => mode.removeEventListener('change', callback)
    },
  }
}

function ChapterNavigation() {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  return (
    <nav className="setup-navigation" aria-label="Portfolio"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          toggle.current?.focus()
        }
      }}>
      <button ref={toggle} type="button" className="setup-nav-toggle" aria-expanded={open}
        aria-controls="setup-chapters" onClick={() => setOpen((value) => !value)}>
        Chapters <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <ul id="setup-chapters" className="setup-chapters" data-open={open}>
        {chapters.map(([href, title]) => (
          <li key={href}><a href={href} onClick={() => setOpen(false)}>{title}</a></li>
        ))}
      </ul>
    </nav>
  )
}

function Hero({ innerRef, travel, entry }: {
  innerRef: Ref<HTMLElement>
  travel: boolean
  entry: MotionValue<number>
}) {
  const identityY = useTransform(entry, [0.15, 0.88], [9, 0])

  return (
    <section className="setup-hero" ref={innerRef} data-travel={travel} id="top" tabIndex={-1}>
      <div className="setup-hero-frame">
        <header className="setup-header">
          <a className="setup-wordmark" href="#top" aria-label="The Setup, back to top">
            <span className="setup-glyph" aria-hidden="true"><i /><i /><i /></span>
            The Setup
          </a>
          <ChapterNavigation />
        </header>
        <motion.div className="setup-identity" style={{ y: identityY }}>
          <p className="setup-location">{ABOUT.location}</p>
          <h1>{ABOUT.name.slice(0, surnameAt)} <span>{ABOUT.name.slice(surnameAt + 1)}</span></h1>
          <p className="setup-role">{ABOUT.role}</p>
          {ABOUT.paragraphs.map((paragraph) => <p className="setup-bio" key={paragraph}>{paragraph}</p>)}
          <a className="setup-action" href="#resume">View résumé <span aria-hidden="true">↓</span></a>
        </motion.div>
        <div className="setup-caption">
          <span>{ABOUT.edition}</span>
          <span>{ABOUT.interests}</span>
        </div>
      </div>
    </section>
  )
}

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFailure()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function App() {
  const [sceneStatus, setSceneStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const onSceneReady = useCallback(() => setSceneStatus((status) => status === 'failed' ? status : 'ready'), [])
  const onSceneFailure = useCallback(() => setSceneStatus('failed'), [])
  const reducedMotion = useSyncExternalStore(reducedMotionMode.subscribe, reducedMotionMode.matches)
  const wide = useSyncExternalStore(travelMode.subscribe, travelMode.matches)
  const travel = wide && !reducedMotion && sceneStatus === 'ready'

  const heroRef = useRef<HTMLElement>(null)
  const { scrollY, scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const { entry, entered, finishIntro } = useWorkstationEntry(sceneStatus === 'ready', reducedMotion, scrollY)
  const cameraProgress = useTransform(heroProgress, [0.17, 0.67], [0, travel ? 1 : 0])
  const heroShade = useTransform(heroProgress, [0.37, 0.63], [1, 0])
  const roomDim = useTransform(heroProgress, travel ? [0.59, 0.86] : [0.63, 1], [0, 1])
  const railOpacity = useTransform(heroProgress, [0.83, 1], [0, 1])
  const worksRef = useRef<HTMLElement>(null)
  const { scrollYProgress: worksProgress } = useScroll({
    target: worksRef,
    offset: ['start end', 'start center'],
  })
  const fogBg = useTransform(worksProgress, [0, 1], ['rgba(8, 11, 18, 0)', 'rgba(8, 11, 18, 0.41)'])

  return (
    <>
      <LoadingScreen sceneReady={sceneStatus !== 'loading'} onFinished={finishIntro} />

      <div className="setup-stage" data-scene={sceneStatus} data-entered={entered} aria-hidden="true">
        <div className="setup-fallback"><i /><i /><i /></div>
        {sceneStatus !== 'failed' && (
          <div className="setup-render">
            <SceneBoundary onFailure={onSceneFailure}>
              <Suspense fallback={null}>
                <Scene progress={cameraProgress} entry={entry} onReady={onSceneReady} onFailure={onSceneFailure} />
              </Suspense>
            </SceneBoundary>
          </div>
        )}
      </div>
      <motion.div className="setup-hero-shade" style={travel ? { opacity: heroShade } : undefined} aria-hidden="true" />
      <motion.div className="setup-reading-shade" style={reducedMotion ? { opacity: 0 } : { opacity: roomDim }} aria-hidden="true" />
      <motion.div className="stage-fog" style={{ background: fogBg }} aria-hidden="true" />
      <motion.div className="glass-rail" style={reducedMotion ? { opacity: 0 } : { opacity: railOpacity }} aria-hidden="true" />

      <main className="content" data-reduced={Boolean(reducedMotion)}>
        <Hero innerRef={heroRef} travel={travel} entry={entry} />
        <Resume />
        <Works innerRef={worksRef} />
        <Credentials />
      </main>
      <Footer />
    </>
  )
}
