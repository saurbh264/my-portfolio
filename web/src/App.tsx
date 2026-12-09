import { Component, lazy, Suspense, useCallback, useRef, useState, useSyncExternalStore, type ReactNode, type Ref } from 'react'
import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion'
import Resume from './ui/Resume'
import Works from './ui/Works'
import Credentials from './ui/Credentials'
import Footer from './ui/Footer'
import LoadingScreen from './ui/LoadingScreen'
import useWorkstationEntry from './ui/useWorkstationEntry'
import usePortfolioStory from './ui/usePortfolioStory'
import { ABOUT } from './data/profile'
import { CHAPTERS, chapterFor, type Chapter, type ViewportFrame } from './scene/story'
import './workstation.css'

const Scene = lazy(() => import('./scene/Scene'))
const travelMode = mediaQuery('(min-width: 961px) and (min-height: 600px) and (min-aspect-ratio: 113/100)')
const reducedMotionMode = mediaQuery('(prefers-reduced-motion: reduce)')
const surnameAt = ABOUT.name.lastIndexOf(' ')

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

function ChapterNavigation({ active }: { active: Chapter }) {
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
        {CHAPTERS.map(([chapter, title]) => (
          <li key={chapter}><a href={'#' + chapter} aria-current={active === chapter ? 'location' : undefined}
            onClick={() => setOpen(false)}>{title}</a></li>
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
    <section className="setup-hero" ref={innerRef} data-travel={travel} id="top" data-scene-cue="about" tabIndex={-1}>
      <div className="setup-hero-frame" data-scene-window="about">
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

function stageClip(frame: ViewportFrame | null) {
  if (!frame) return 'none'
  const top = Math.max(0, frame.top)
  const bottom = Math.max(0, window.innerHeight - frame.bottom)
  const right = Math.max(0, document.documentElement.clientWidth - frame.right)
  return `inset(${top}px ${right}px ${bottom}px ${frame.left}px)`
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

  const pageRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const { active, view, scrollY } = usePortfolioStory(pageRef, wide, travel)
  const { entry, entered, finishIntro } = useWorkstationEntry(sceneStatus === 'ready', reducedMotion, scrollY)
  const chapter = chapterFor(active.name)
  const clipPath = useTransform(view, ({ frame }) => stageClip(frame))
  const bug = useMotionValue(0)

  function playBug(caught: boolean) {
    bug.jump(0)
    if (caught && reducedMotion) bug.jump(1)
    else if (caught) animate(bug, 1, { duration: 0.72, ease: 'easeInOut' })
  }

  return (
    <>
      <LoadingScreen sceneReady={sceneStatus !== 'loading'} onFinished={finishIntro} />

      <div className="setup-page" ref={pageRef} data-chapter={chapter} data-scene={sceneStatus}>
        <motion.div className="setup-stage" data-scene={sceneStatus} data-entered={entered} style={{ clipPath }} aria-hidden="true">
          <div className="setup-fallback"><i /><i /><i /></div>
          {sceneStatus !== 'failed' && (
            <div className="setup-render">
              <SceneBoundary onFailure={onSceneFailure}>
                <Suspense fallback={null}>
                  <Scene view={view} entry={entry} bug={bug} onReady={onSceneReady} onFailure={onSceneFailure} />
                </Suspense>
              </SceneBoundary>
            </div>
          )}
          <div className="setup-hero-shade" />
        </motion.div>

        <header className="setup-header">
          <a className="setup-wordmark" href="#top" aria-current={chapter === 'about' ? 'location' : undefined}
            aria-label="The Setup, back to top">
            <span className="setup-glyph" aria-hidden="true"><i /><i /><i /></span>
            The Setup
          </a>
          <ChapterNavigation active={chapter} />
        </header>
        <main className="content">
          <Hero innerRef={heroRef} travel={travel} entry={entry} />
          <Resume active={active.name === 'resume' ? active.item : -1} />
          <Works active={chapter === 'projects' ? active.name : undefined} />
          <Credentials active={active.name === 'skills' ? active.item : -1} />
        </main>
        <Footer onCatch={playBug} />
      </div>
    </>
  )
}
