import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { WORKS, type WorkListItem } from '../data/works'
import { getWorkDoc } from '../data/workDocs'
import type { DemoReadout } from '../data/demoReadout'
import ProjectArtifact from './ProjectArtifact'
import ChapterVisual from './ChapterVisual'
import type { SceneName } from '../scene/story'

const CaseStudyMarkdown = lazy(() => import('./CaseStudyMarkdown').catch(() => ({
  default: () => <p role="status">The case study could not load. Its repository links are below.</p>,
})))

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
          <Suspense fallback={<p role="status">Loading case study…</p>}>
            <CaseStudyMarkdown body={doc.body} />
          </Suspense>
        )}
        <a className="wk-detail-link" href={doc?.link ?? item.link} target="_blank" rel="noreferrer">{item.publicSource ? 'Résumé repository' : 'Project repository'} ↗</a>
        {item.publicSource && <a className="wk-detail-link" href={item.publicSource} target="_blank" rel="noreferrer">Public team implementation ↗</a>}
      </article>
    </dialog>
  )
}

export default function Works({ active, reduced, onDemoChange }: {
  active?: SceneName
  reduced: boolean
  onDemoChange: (change: Partial<DemoReadout>) => void
}) {
  const [open, setOpen] = useState<WorkListItem | null>(null)

  return (
    <section className="setup-chapter work-chapter" id="projects" data-scene-cue="vision"
      aria-labelledby="projects-title" tabIndex={-1}>
      <header className="chapter-content chapter-intro">
        <h2 id="projects-title">Selected work</h2>
        <nav className="chapter-index project-index" aria-label="Projects">
          {WORKS.map((item) => (
            <a key={item.id} href={'#project-' + item.id} aria-current={item.id === active ? 'location' : undefined}>
              {item.shortName}
            </a>
          ))}
        </nav>
      </header>
      <div className="project-stack">
        {WORKS.map((item, index) => (
          <article className="work-exhibit" id={'project-' + item.id} key={item.id} data-project={item.id}
            data-scene-cue={index === 0 ? undefined : item.id}
            aria-labelledby={'title-' + item.id} tabIndex={-1}>
            <ChapterVisual scene={item.id} />
            <div className="chapter-content">
              <p className="exhibit-meta">{item.category}</p>
              <h3 id={'title-' + item.id}>{item.name}</h3>
              <p className="exhibit-summary">{item.summary}</p>
              <ul className="exhibit-tags" aria-label="Technology stack">{item.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
              <ProjectArtifact id={item.id} reduced={reduced} onChange={onDemoChange} />
              <button className="exhibit-action" type="button" onClick={() => setOpen(item)}
                aria-label={'Read case study: ' + item.name}>
                Read case study <span aria-hidden="true">↗</span>
              </button>
            </div>
          </article>
        ))}
      </div>
      {open && <WorkDetail item={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
