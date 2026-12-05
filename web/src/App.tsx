import { Component, Suspense, useCallback, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import * as THREE from 'three'
import Scene from './scene/Scene'
import NoiseOverlay from './ui/NoiseOverlay'
import Resume from './ui/Resume'
import Works from './ui/Works'
import Credentials from './ui/Credentials'
import Footer from './ui/Footer'
import LoadingScreen from './ui/LoadingScreen'
import { ABOUT } from './data/profile'

function Hero({ cueOpacity }: { cueOpacity: MotionValue<number> }) {
  const { title, paragraphs } = ABOUT
  const aboutRef = useRef(null)
  // Start the transition when the About section reaches 60vh.
  const { scrollYProgress } = useScroll({
    target: aboutRef,
    offset: ['start 0.6', 'start start'],
  })
  // Fade out once the top of the About section reaches 30vh.
  const blur = useTransform(scrollYProgress, [0, 0.5], ['blur(0px)', 'blur(16px)'])
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  // Move the title faster than the body and increase its letter spacing.
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -96])
  const bodyY = useTransform(scrollYProgress, [0, 1], [0, -52])
  const titleSpacing = useTransform(scrollYProgress, [0, 1], ['0.01em', '0.42em'])
  return (
    <section className="hero" id="top" tabIndex={-1}>
      <motion.div
        className="about"
        ref={aboutRef}
        style={{ filter: blur, opacity }}
      >
        {/* Keep the entrance animation inside the scroll-driven opacity wrapper. */}
        <div className="about-intro">
          <motion.h1 className="about-title" style={{ y: titleY, letterSpacing: titleSpacing }}>
            {title}
          </motion.h1>
          {paragraphs.map((p, i) => (
            <motion.p key={i} className="about-body" style={{ y: bodyY }}>
              {p}
            </motion.p>
          ))}
        </div>
      </motion.div>
      <motion.div className="scroll-cue" style={{ opacity: cueOpacity }} aria-hidden="true">
        <span className="scroll-cue-label">SCROLL</span>
        <span className="scroll-cue-track">
          <span className="scroll-cue-dot" />
        </span>
      </motion.div>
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
  const [readyToOpen, setReadyToOpen] = useState(false)
  const [introFinished, setIntroFinished] = useState(false)
  const onSceneReady = useCallback(() => setReadyToOpen(true), [])
  const { scrollY } = useScroll()
  // Darken the scene as the works section moves from the viewport bottom to its center.
  const worksRef = useRef(null)
  const { scrollYProgress: worksProgress } = useScroll({
    target: worksRef,
    offset: ['start end', 'start center'],
  })
  const fogBg = useTransform(
    worksProgress,
    [0, 1],
    ['rgba(8, 11, 18, 0)', 'rgba(8, 11, 18, 0.41)']
  )
  const grainOpacity = useTransform(worksProgress, [0, 1], [1, 0.17])
  // Darken the 3D scene behind the résumé as the hero scrolls away.
  const scrimOpacity = useTransform(scrollY, [0, 520], [0, 0.4])
  // Fade the scroll cue as the visitor leaves the hero.
  const cueOpacity = useTransform(scrollY, [0, 160], [1, 0])
  // Fade in the frosted rail behind the résumé.
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const railOpacity = useTransform(scrollY, [vh * 0.5, vh * 1.1], [0, 1])
  // Fade the hero frame and its corner labels on scroll.
  const heroChromeOpacity = useTransform(scrollY, [0, 280], [1, 0])

  return (
    <>
      <LoadingScreen sceneReady={readyToOpen} onFinished={() => setIntroFinished(true)} />

      <SceneBoundary onFailure={onSceneReady}>
        <div className="scene-bg">
          <Canvas
            frameloop={introFinished ? 'always' : 'demand'}
            shadows={{ type: THREE.PCFShadowMap }}
            dpr={[1, 1.5]}
            camera={{ position: [0, 5, 19], fov: 39, near: 0.1, far: 500 }}
            gl={{ antialias: false, stencil: false, depth: true, toneMapping: THREE.ACESFilmicToneMapping }}
          >
            <color attach="background" args={['#0a0e16']} />
            <Suspense fallback={null}>
              <Scene onReady={onSceneReady} />
            </Suspense>
          </Canvas>
        </div>
      </SceneBoundary>

      <motion.div className="scrim" style={{ opacity: scrimOpacity }} aria-hidden="true" />

      <motion.div
        className="stage-fog"
        style={{ background: fogBg }}
        aria-hidden="true"
      />

      <motion.div className="glass-rail" style={{ opacity: railOpacity }} aria-hidden="true" />

      <motion.div className="hero-chrome" style={{ opacity: heroChromeOpacity }} aria-hidden="true">
        <div className="hero-frame" />
        <span className="hero-mark tl">+</span>
        <span className="hero-mark tr">+</span>
        <span className="hero-mark bl">+</span>
        <span className="hero-mark br">+</span>
        <div className="hero-meta hm-tl">
          <span className="hm-name">{ABOUT.name}</span>
          <span>{ABOUT.role}</span>
        </div>
        <div className="hero-meta hm-tr">{ABOUT.edition}</div>
        <div className="hero-meta hm-bl">{ABOUT.interests}</div>
        <div className="hero-meta hm-right">{ABOUT.location}</div>
      </motion.div>

      {introFinished && <NoiseOverlay opacity={grainOpacity} />}

      <main className="content">
        <Hero cueOpacity={cueOpacity} />
        <Resume />
        <Works innerRef={worksRef} />
        <Credentials />
      </main>
      <Footer />
    </>
  )
}
