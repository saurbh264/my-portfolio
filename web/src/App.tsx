import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion'
import Resume from './ui/Resume'
import Works from './ui/Works'
import Credentials from './ui/Credentials'
import Footer from './ui/Footer'
import DeskControls, { type DeskControlsProps, type Lighting } from './ui/DeskControls'
import NeonCursor from './ui/NeonCursor'
import LoadingScreen from './ui/LoadingScreen'
import useWorkstationEntry from './ui/useWorkstationEntry'
import usePortfolioStory from './ui/usePortfolioStory'
import { ABOUT } from './data/profile'
import { DESK_QUOTE } from './data/deskQuote'
import { INITIAL_READOUT, type DemoReadout } from './data/demoReadout'
import { CHAPTERS, chapterFor, type Chapter } from './scene/story'
import './workstation.css'

const Scene = lazy(() => import('./scene/Scene'))
const travelMode = mediaQuery('(min-width: 961px) and (min-height: 600px) and (min-aspect-ratio: 113/100)')
const pointerMode = mediaQuery('(hover: hover) and (pointer: fine)')
const reducedMotionMode = mediaQuery('(prefers-reduced-motion: reduce)')
const surnameAt = ABOUT.name.lastIndexOf(' ')
const LIGHT_MIX = { chapter: 0, warm: 1, cool: -1 }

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
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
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

function DeskMenu({ settings }: { settings: DeskControlsProps }) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [open])

  return (
    <div className="setup-desk-menu" ref={menu}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          button.current?.focus()
        }
      }}>
      <button ref={button} type="button" className="setup-desk-toggle" aria-expanded={open}
        aria-label="Desk controls" aria-controls="setup-desk-panel" onClick={() => setOpen(!open)}>
        <i aria-hidden="true" />Desk
      </button>
      <div className="setup-desk-panel" id="setup-desk-panel" hidden={!open}>
        <DeskControls {...settings} />
      </div>
    </div>
  )
}

function Hero({ travel, runway, entry }: {
  travel: boolean
  runway: boolean
  entry: MotionValue<number>
}) {
  const identityY = useTransform(entry, [0.15, 0.88], [9, 0])

  return (
    <section className="setup-hero" data-travel={travel} data-runway={runway} id="top" data-scene-cue="about" tabIndex={-1}>
      <div className="setup-hero-frame">
        <motion.div className="setup-identity" style={{ y: identityY }}>
          <p className="setup-location">{ABOUT.location}</p>
          <h1>{ABOUT.name.slice(0, surnameAt)} <span>{ABOUT.name.slice(surnameAt + 1)}</span></h1>
          <p className="setup-role">{ABOUT.role}</p>
          <div className="setup-desk-preview">
            <div className="setup-desk-still" aria-hidden="true" />
            <blockquote className="setup-desk-quote">
              <p>{DESK_QUOTE[0]}<br /><span>{DESK_QUOTE[1]}</span></p>
            </blockquote>
          </div>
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
  const systemReduced = useSyncExternalStore(reducedMotionMode.subscribe, reducedMotionMode.matches)
  const [paused, setPaused] = useState(false)
  const [lighting, setLighting] = useState<Lighting>('chapter')
  const [customCursor, setCustomCursor] = useState(true)
  const [seatOpen, setSeatOpen] = useState(false)
  const reducedMotion = systemReduced || paused
  const wideViewport = useSyncExternalStore(travelMode.subscribe, travelMode.matches)
  const finePointer = useSyncExternalStore(pointerMode.subscribe, pointerMode.matches)
  const wide = wideViewport && finePointer
  const scene = wide ? sceneStatus : 'static'
  const travel = wide && !reducedMotion && sceneStatus === 'ready'

  const pageRef = useRef<HTMLDivElement>(null)
  const { active, view, scrollY } = usePortfolioStory(pageRef, travel)
  const { entry, entered, finishIntro } = useWorkstationEntry(scene === 'ready', reducedMotion || !wide, scrollY)
  const chapter = chapterFor(active.name)
  const light = useMotionValue(0)
  const chairTurn = useMotionValue(0)
  const demos = useMotionValue(INITIAL_READOUT)
  const settings: DeskControlsProps = {
    lighting, onLighting: setLighting, paused, systemReduced, onPaused: setPaused,
    customCursor, onCustomCursor: setCustomCursor,
  }

  useEffect(() => {
    const target = LIGHT_MIX[lighting]
    if (reducedMotion || !wide) {
      light.jump(target)
    } else if (light.get() !== target) {
      const transition = animate(light, target, { duration: 0.4, ease: 'easeOut' })
      return () => transition.stop()
    }
  }, [light, lighting, reducedMotion, wide])

  useEffect(() => {
    const target = seatOpen && chapter === 'contact' ? 1 : 0
    if (reducedMotion || !wide) {
      chairTurn.jump(target)
    } else if (chairTurn.get() !== target) {
      const turn = animate(chairTurn, target, { duration: 0.70, ease: [0.24, 0.75, 0.28, 1] })
      return () => turn.stop()
    }
  }, [chapter, chairTurn, reducedMotion, seatOpen, wide])

  function updateDemo(change: Partial<DemoReadout>) {
    demos.set({ ...demos.get(), ...change })
  }

  return (
    <>
      <LoadingScreen sceneReady={scene !== 'loading'} onFinished={finishIntro} />

      <div className="setup-page" ref={pageRef} data-chapter={chapter} data-scene={scene} data-layout={wide ? 'cinematic' : 'compact'}
        data-lighting={lighting} data-motion={reducedMotion ? 'paused' : 'playing'} data-cursor={customCursor}>
        <div className="setup-stage" data-scene={scene} data-entered={entered} hidden={!wide} aria-hidden="true">
          <div className="setup-fallback"><i /><i /><i /></div>
          {wide && sceneStatus !== 'failed' && (
            <div className="setup-render">
              <SceneBoundary onFailure={onSceneFailure}>
                <Suspense fallback={null}>
                  <Scene view={view} entry={entry} light={light} chairTurn={chairTurn} demos={demos}
                    ambient={entered && !reducedMotion} onReady={onSceneReady} onFailure={onSceneFailure} />
                </Suspense>
              </SceneBoundary>
            </div>
          )}
          <div className="setup-hero-shade" />
        </div>
        {entered && finePointer && customCursor && !reducedMotion && <NeonCursor />}

        <a className="setup-skip-link" href="#main-content">Skip to content</a>
        <header className="setup-header">
          <a className="setup-wordmark" href="#top" aria-current={chapter === 'about' ? 'location' : undefined}
            aria-label="The Setup, back to top">
            <span className="setup-glyph" aria-hidden="true"><i /><i /><i /></span>
            The Setup
          </a>
          <div className="setup-header-actions">
            <ChapterNavigation active={chapter} />
            <DeskMenu settings={settings} />
          </div>
        </header>
        <main className="content" id="main-content" tabIndex={-1}>
          <Hero travel={travel} runway={wide && !systemReduced && sceneStatus === 'ready'} entry={entry} />
          <Resume active={active.name === 'resume' ? active.item : -1} />
          <Works active={chapter === 'projects' ? active.name : undefined} reduced={reducedMotion} onDemoChange={updateDemo} />
          <Credentials active={active.name === 'skills' ? active.item : -1} />
        </main>
        <Footer settings={settings} showPhoto={scene === 'static' || scene === 'failed'} onSeatChange={setSeatOpen} />
      </div>
    </>
  )
}
