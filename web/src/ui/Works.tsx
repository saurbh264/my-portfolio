import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type Ref } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { WORKS, type WorkListItem } from '../data/works'
import { getWorkDoc } from '../data/workDocs'
import ProjectArtifact from './ProjectArtifact'

function WorkDetail({ item, onClose }: { item: WorkListItem; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const doc = getWorkDoc(item.slug)
  const [bannerError, setBannerError] = useState(false)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog ref={dialog} className="wk-detail project-dialog" aria-labelledby="project-detail-title" onClose={onClose}>
      <form method="dialog"><button className="wk-detail-close" aria-label="Close case study">✕</button></form>
      {doc?.banner && !bannerError && (
        <div className="wk-detail-banner"><img src={doc.banner} alt="" onError={() => setBannerError(true)} /></div>
      )}
      <article className="wk-detail-article">
        <header className="wk-detail-head">
          <p className="exhibit-meta">{item.category}</p>
          <h2 className="wk-detail-title" id="project-detail-title">{doc?.title || item.name}</h2>
          <p className="wk-detail-sub">{item.summary}</p>
        </header>
        {doc?.body && (
          <div className="wk-md">
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>{doc.body}</ReactMarkdown>
          </div>
        )}
        <a className="wk-detail-link" href={doc?.link ?? item.link} target="_blank" rel="noreferrer">{item.publicSource ? 'Résumé repository' : 'Project repository'} ↗</a>
        {item.publicSource && <a className="wk-detail-link" href={item.publicSource} target="_blank" rel="noreferrer">Public team implementation ↗</a>}
      </article>
    </dialog>
  )
}

function Exhibit({ item, position, pageWidth, x, onFocus, onOpen }: {
  item: WorkListItem
  position: number
  pageWidth: number
  x: MotionValue<number>
  onFocus: (event: FocusEvent<HTMLElement>) => void
  onOpen: () => void
}) {
  const reduce = useReducedMotion()
  const drift = useTransform(x, (offset) => {
    const distance = (position + 1) * pageWidth + offset
    return Math.max(-90, Math.min(90, distance * 0.13))
  })
  const scale = useTransform(drift, [-90, 0, 90], [0.94, 1, 0.94])

  return (
    <article className="wk-card project-exhibit" id={'project-' + item.id} aria-labelledby={'title-' + item.id} onFocusCapture={onFocus}>
      <div className="exhibit-copy">
        <p className="exhibit-meta">{item.category}</p>
        <h3 id={'title-' + item.id}>{item.name}</h3>
        <p className="exhibit-summary">{item.summary}</p>
        <ul className="exhibit-tags" aria-label="Technology stack">{item.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
        <button className="exhibit-action" type="button" onClick={onOpen} aria-label={'Read case study: ' + item.name}>
          Read case study <span aria-hidden="true">↗</span>
        </button>
      </div>
      <motion.div className="exhibit-art" style={reduce ? undefined : { x: drift, scale }}>
        <ProjectArtifact id={item.id} />
      </motion.div>
    </article>
  )
}

export default function Works({ innerRef }: { innerRef: Ref<HTMLElement> }) {
  const [open, setOpen] = useState<WorkListItem | null>(null)
  const [pageWidth, setPageWidth] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)
  const [stacked, setStacked] = useState(false)
  const gallery = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: gallery, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -pageWidth * WORKS.length])

  useEffect(() => {
    const element = gallery.current
    if (!element) return
    const mode = window.matchMedia('(max-width: 760px), (prefers-reduced-motion: reduce)')
    const measure = () => {
      setPageWidth(element.clientWidth)
      setStacked(mode.matches)
    }
    mode.addEventListener('change', measure)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => {
      observer.disconnect()
      mode.removeEventListener('change', measure)
    }
  }, [])

  useMotionValueEvent(x, 'change', (offset) => {
    if (pageWidth > 0 && !stacked) {
      const index = Math.max(0, Math.min(WORKS.length - 1, Math.round(-offset / pageWidth) - 1))
      if (index !== activeIndex) setActiveIndex(index)
    }
  })

  useEffect(() => {
    const element = track.current
    if (!element || !stacked) return
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActiveIndex(Array.from(element.children).indexOf(entry.target))
      }
    }, { rootMargin: '-40% 0px -40% 0px' })
    Array.from(element.children).forEach((child) => observer.observe(child))
    return () => observer.disconnect()
  }, [stacked])

  function goTo(index: number) {
    const element = gallery.current
    if (!element || !track.current) return
    if (stacked) {
      track.current.children[index]?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' })
    } else {
      const start = element.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: start + (index + 1) * pageWidth, behavior: 'smooth' })
    }
  }

  return (
    <section className="works exhibit-gallery" ref={innerRef} id="projects" aria-labelledby="projects-title">
      <div className="wk-gallery" ref={gallery} style={{ height: 'calc(100vh + ' + pageWidth * WORKS.length + 'px)', '--exhibit-width': pageWidth ? pageWidth + 'px' : undefined } as CSSProperties}>
        <div className="wk-gallery-sticky">
          <header className="exhibit-index">
            <h2 id="projects-title">Selected work</h2>
            <nav aria-label="Projects">
              {WORKS.map((item, i) => (
                <button key={item.id} type="button" aria-current={i === activeIndex ? 'true' : undefined} onClick={() => goTo(i)}>
                  {item.shortName}
                </button>
              ))}
            </nav>
          </header>
          <motion.div className="wk-track" ref={track} style={stacked ? undefined : { x }}>
            {WORKS.map((item, position) => (
              <Exhibit key={item.id} item={item} position={position} pageWidth={pageWidth} x={x}
                onFocus={(event) => {
                  if (!stacked && activeIndex !== position && event.target.matches(':focus-visible')) goTo(position)
                }}
                onOpen={() => setOpen(item)} />
            ))}
          </motion.div>
          <div className="wk-progress" aria-hidden="true"><motion.div className="wk-progress-fill" style={{ scaleX: scrollYProgress }} /></div>
        </div>
      </div>
      {open && <WorkDetail item={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
