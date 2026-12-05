import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

function Diffusion() {
  const [amount, setAmount] = useState(54)
  const noise = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = noise.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const image = context.createImageData(canvas.width, canvas.height)
    let seed = 42
    for (let i = 0; i < image.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      image.data[i] = 150 + (seed & 105)
      image.data[i + 1] = (seed >>> 8) & 175
      image.data[i + 2] = 100 + ((seed >>> 16) & 155)
      image.data[i + 3] = (seed >>> 24) & 245
    }
    context.putImageData(image, 0, 0)
  }, [])

  return (
    <figure className="artifact artifact-vision">
      <div className="artifact-top"><figcaption>Diffusion purification</figcaption><span>Illustrative comparison</span></div>
      <div className="diff-image" style={{ '--split': amount + '%' } as CSSProperties} aria-hidden="true">
        <div className="diff-orb" />
        <div className="diff-ridge diff-ridge-back" /><div className="diff-ridge diff-ridge-front" />
        <canvas ref={noise} width={240} height={144} className="diff-noise" />
        <span className="diff-divider" />
        <span className="diff-label diff-input">PERTURBED</span><span className="diff-label diff-output">PURIFIED</span>
      </div>
      <div className="diff-control">
        <label htmlFor="diffusion-reveal">Reveal purified image</label>
        <input id="diffusion-reveal" type="range" min="0" max="100" value={100 - amount}
          onChange={(event) => setAmount(100 - event.currentTarget.valueAsNumber)} />
      </div>
      <p className="artifact-fact"><strong>68.5 → 33.4 ms</strong><span>CIFAR-10 · 25% pruning</span></p>
    </figure>
  )
}

const TRACE = [
  { label: 'Retrieve', action: 'Search MATLAB documentation', detail: 'FAISS retrieves passages related to the error and its functions.' },
  { label: 'Evaluate', action: 'Check the evidence', detail: 'The orchestrator evaluates relevance and adds web search when the local results are weak.' },
  { label: 'Answer', action: 'Explain the mismatch', detail: 'Check the inner matrix dimensions. For element-wise multiplication, use .* when the array sizes are compatible.' },
]

function Retrieval() {
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()

  return (
    <figure className="artifact artifact-retrieval">
      <div className="artifact-top"><figcaption>MATFix trace</figcaption><span>Illustrative query</span></div>
      <div className="mat-console">
        <div className="mat-command"><span aria-hidden="true">&gt;&gt; </span>C = A * B</div>
        <div className="mat-error">Incorrect dimensions for matrix multiplication.</div>
        <div className="artifact-switch" role="group" aria-label="MATFix trace stage">
          {TRACE.map(({ label }, i) => (
            <button type="button" key={label} aria-pressed={i === active} onClick={() => setActive(i)}>{label}</button>
          ))}
        </div>
        <div aria-live="polite">
          <motion.div key={active} className="mat-response"
            initial={reduced ? false : { y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.22 }}>
            <strong>{TRACE[active].action}</strong>
            <p>{TRACE[active].detail}</p>
          </motion.div>
        </div>
      </div>
      <p className="artifact-fact"><strong>CRAG + SRAG</strong><span>MATLAB documentation · FAISS</span></p>
    </figure>
  )
}

const VOICE = {
  English: 'How can I view satellite imagery in Bhuvan?',
  Hindi: 'मैं भुवन में उपग्रह चित्र कैसे देख सकता हूँ?',
}

function Voice() {
  const [language, setLanguage] = useState<keyof typeof VOICE>('English')
  const reduced = useReducedMotion()

  return (
    <figure className="artifact artifact-voice">
      <div className="artifact-top"><figcaption>Bhuvan voice interface</figcaption><span>Illustrative transcript</span></div>
      <div className="voice-display">
        <div className="voice-orbit" aria-hidden="true"><i /><i /><i /></div>
        <div className="voice-transcript">
          <div className="artifact-switch" role="group" aria-label="Transcript language">
            <button type="button" aria-pressed={language === 'English'} onClick={() => setLanguage('English')}>English</button>
            <button type="button" aria-pressed={language === 'Hindi'} onClick={() => setLanguage('Hindi')}>हिन्दी</button>
          </div>
          <div aria-hidden="true" className="voice-wave" key={language}>
            {Array.from({ length: 32 }, (_, i) => {
              const height = 0.15 + Math.abs(Math.sin(i * (language === 'English' ? 1.67 : 1.21))) * Math.sin((i + 1) / 34 * Math.PI) * 0.85
              return <motion.i key={i} style={{ height: (height * 100) + '%' }}
                initial={reduced ? false : { scaleY: 0.2 }} animate={{ scaleY: 1 }} transition={{ delay: i * 0.008, duration: 0.27 }} />
            })}
          </div>
          <p aria-live="polite" lang={language === 'Hindi' ? 'hi' : 'en'}>{VOICE[language]}</p>
        </div>
      </div>
      <p className="artifact-fact"><strong>Whisper → FAISS → Mixtral</strong><span>Speech, retrieval, response</span></p>
    </figure>
  )
}

export default function ProjectArtifact({ id }: { id: 'vision' | 'retrieval' | 'voice' }) {
  if (id === 'vision') return <Diffusion />
  if (id === 'retrieval') return <Retrieval />
  return <Voice />
}
