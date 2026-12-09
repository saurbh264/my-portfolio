import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { motion } from 'framer-motion'
import { INITIAL_READOUT, TRACE, VOICE, type DemoReadout } from '../data/demoReadout'

type ReadoutChange = (change: Partial<DemoReadout>) => void

function Diffusion({ onChange }: { onChange: ReadoutChange }) {
  const [amount, setAmount] = useState(INITIAL_READOUT.vision)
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
          aria-valuetext={100 - amount + '% purified image revealed'}
          onChange={(event) => {
            const split = 100 - event.currentTarget.valueAsNumber
            setAmount(split)
            onChange({ vision: split })
          }} />
      </div>
      <p className="artifact-fact"><strong>68.5 → 33.4 ms</strong><span>CIFAR-10 · 25% pruning</span></p>
    </figure>
  )
}

function Retrieval({ reduced, onChange }: { reduced: boolean; onChange: ReadoutChange }) {
  const [active, setActive] = useState(INITIAL_READOUT.retrieval)

  return (
    <figure className="artifact artifact-retrieval">
      <div className="artifact-top"><figcaption>MATFix trace</figcaption><span>Illustrative query</span></div>
      <div className="mat-console">
        <div className="mat-command"><span aria-hidden="true">&gt;&gt; </span>C = A * B</div>
        <div className="mat-error">Incorrect dimensions for matrix multiplication.</div>
        <div className="artifact-switch" role="group" aria-label="MATFix trace stage">
          {TRACE.map(({ label }, i) => (
            <button type="button" key={label} aria-pressed={i === active} onClick={() => {
              setActive(i)
              onChange({ retrieval: i })
            }}>{label}</button>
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

function Voice({ reduced, onChange }: { reduced: boolean; onChange: ReadoutChange }) {
  const [language, setLanguage] = useState(INITIAL_READOUT.voice)

  return (
    <figure className="artifact artifact-voice">
      <div className="artifact-top"><figcaption>Bhuvan voice interface</figcaption><span>Illustrative transcript</span></div>
      <div className="voice-display">
        <div className="voice-orbit" aria-hidden="true"><i /><i /><i /></div>
        <div className="voice-transcript">
          <div className="artifact-switch" role="group" aria-label="Transcript language">
            {(['English', 'Hindi'] as const).map((option) => (
              <button type="button" key={option} lang={option === 'Hindi' ? 'hi' : 'en'} aria-pressed={language === option}
                onClick={() => {
                  setLanguage(option)
                  onChange({ voice: option })
                }}>{option === 'Hindi' ? 'हिन्दी' : option}</button>
            ))}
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

export default function ProjectArtifact({ id, reduced, onChange }: {
  id: keyof DemoReadout
  reduced: boolean
  onChange: ReadoutChange
}) {
  if (id === 'vision') return <Diffusion onChange={onChange} />
  if (id === 'retrieval') return <Retrieval reduced={reduced} onChange={onChange} />
  return <Voice reduced={reduced} onChange={onChange} />
}
