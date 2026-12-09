import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'framer-motion'

const base = import.meta.env.BASE_URL + 'loader/'
const landscape = base + 'fuji-cel-landscape.webp'
const portrait = base + 'fuji-cel-portrait.webp'
const foreground = base + 'fuji-cel-maple.webp'
const riderImage = base + 'fuji-cel-cyclist.webp'
const rideSeconds = 3.3
const timeoutMs = 9000

type IntroProps = {
  ready: boolean
  progress: number
  reduced: boolean
  onDismiss: () => void
  onArtworkReady: (ready: boolean) => void
  onArtworkFailed: (failed: boolean) => void
}

function Wheels({ ride, sweep }: { ride: MotionValue<number>; sweep: MotionValue<number> }) {
  const rotation = useTransform(() => -ride.get() * sweep.get())
  return (
    <>
      <motion.span className="intro-wheel intro-wheel-front" style={{ rotate: rotation }} />
      <motion.span className="intro-wheel intro-wheel-rear" style={{ rotate: rotation }} />
    </>
  )
}

function Cyclist({ moving, onReady, onError }: { moving: boolean; onReady: () => void; onError: () => void }) {
  const rider = useRef<HTMLDivElement>(null)
  const ride = useMotionValue(0)
  const sweep = useMotionValue(2160)
  const left = useTransform(ride, [0, 1], ['100%', '0%'])

  useEffect(() => {
    const element = rider.current
    if (!element) return
    const measure = () => {
      const width = element.clientWidth
      if (width) sweep.set((window.innerWidth + width) / (width * 0.138) * 180 / Math.PI)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [sweep])

  useEffect(() => {
    if (!moving) return
    const controls = animate(ride, 1, { duration: rideSeconds, repeat: Infinity, ease: 'linear' })
    return () => controls.stop()
  }, [moving, ride])

  return (
    <motion.div className={'intro-ride' + (moving ? '' : ' intro-ride-still')} style={moving ? { x: left } : undefined}>
      <motion.div
        className="intro-rider"
        ref={rider}
        animate={moving ? { y: [0, -2.5, 0, -1.4, 0], rotate: [0, -0.9, 0.55, -0.45, 0] } : undefined}
        transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <img src={riderImage} alt="" onLoad={onReady} onError={onError} draggable={false} />
        {moving && (
          <>
            <Wheels ride={ride} sweep={sweep} />
            <span className="intro-dapple" style={{ maskImage: 'url("' + riderImage + '")' }} />
            <div className="intro-dust">
              {[0, 1, 2, 3].map((i) => (
                <motion.i
                  key={i}
                  animate={{ x: [0, 28 + i * 8], y: [0, -10 - i * 5], opacity: [0, 0.65, 0], scale: [0.55, 1, 0.35] }}
                  transition={{ duration: 0.78, repeat: Infinity, delay: i * 0.13, ease: 'easeOut' }}
                />
              ))}
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  )
}

function Intro({ ready, progress, reduced, onDismiss, onArtworkReady, onArtworkFailed }: IntroProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const focusAfterSkip = useRef(false)
  const [landscapeLoaded, setLandscapeLoaded] = useState(false)
  const [portraitFailed, setPortraitFailed] = useState(false)
  const [riderLoaded, setRiderLoaded] = useState(false)
  const artworkReady = landscapeLoaded && riderLoaded

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
    return () => {
      element?.close()
      if (focusAfterSkip.current) document.getElementById('top')?.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    if (artworkReady) onArtworkReady(true)
  }, [artworkReady, onArtworkReady])

  function skip() {
    focusAfterSkip.current = true
    onDismiss()
  }

  return (
    <motion.dialog
      ref={dialog}
      className="loading-screen"
      aria-labelledby="intro-title"
      onCancel={(event) => {
        event.preventDefault()
        skip()
      }}
      initial={false}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.48, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="intro-art" data-complete={artworkReady} aria-hidden="true">
        <picture className="intro-backdrop">
          {!portraitFailed && <source media="(max-aspect-ratio: 3/4)" srcSet={portrait} />}
          <img
            className="intro-landscape"
            src={landscape}
            alt=""
            onLoad={() => setLandscapeLoaded(true)}
            onError={(event) => {
              if (event.currentTarget.currentSrc.endsWith('fuji-cel-portrait.webp')) setPortraitFailed(true)
              else onArtworkFailed(true)
            }}
            draggable={false}
          />
        </picture>
        <div className="intro-lake-glow">
          <i /><i /><i /><i /><i />
        </div>
        <div className="intro-birds">
          <i /><i /><i />
        </div>
        <Cyclist moving={artworkReady && !reduced} onReady={() => setRiderLoaded(true)} onError={() => onArtworkFailed(true)} />
        <img className="intro-maple" src={foreground} alt="" decoding="async" draggable={false} />
        <div className="intro-leaves">
          <i /><i /><i /><i /><i /><i /><i /><i /><i />
        </div>
      </div>

      <header className="intro-caption">
        <p>Japan in autumn</p>
        <h1 id="intro-title">A ride by Fuji.</h1>
      </header>

      <div className="intro-controls">
        <div className="intro-status">
          <div className="intro-status-line">
            <span>{ready ? 'Portfolio ready' : 'Loading portfolio'}</span>
            <span aria-hidden="true">{progress}%</span>
          </div>
          <div className="intro-progress" role="progressbar" aria-label="Loading portfolio" aria-valuenow={progress}>
            <motion.span initial={false} animate={{ scaleX: progress / 100 }} transition={{ duration: reduced ? 0 : 0.28 }} />
          </div>
        </div>
        <button type="button" className="intro-skip" onClick={skip}>Skip intro <span aria-hidden="true">↗</span></button>
      </div>
    </motion.dialog>
  )
}

export default function LoadingScreen({ sceneReady, onFinished }: { sceneReady: boolean; onFinished: () => void }) {
  const reduced = useReducedMotion() ?? false
  const progress = useProgress((state) => state.progress)
  const [peak, setPeak] = useState(0)
  const [open, setOpen] = useState(true)
  const [artworkReady, setArtworkReady] = useState(false)
  const [passFinished, setPassFinished] = useState(false)

  useEffect(() => setPeak((value) => Math.max(value, Math.round(progress))), [progress])

  useEffect(() => {
    if (!artworkReady || reduced) return
    const timer = window.setTimeout(() => setPassFinished(true), rideSeconds * 1000)
    return () => window.clearTimeout(timer)
  }, [artworkReady, reduced])

  useEffect(() => {
    if (sceneReady && (reduced || passFinished)) setOpen(false)
  }, [sceneReady, reduced, passFinished])

  useEffect(() => {
    const timer = window.setTimeout(() => setOpen(false), timeoutMs)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <AnimatePresence onExitComplete={onFinished}>
      {open && (
        <Intro
          key="fuji"
          ready={sceneReady}
          progress={sceneReady ? 100 : Math.min(99, peak)}
          reduced={reduced}
          onDismiss={() => setOpen(false)}
          onArtworkReady={setArtworkReady}
          onArtworkFailed={setPassFinished}
        />
      )}
    </AnimatePresence>
  )
}
