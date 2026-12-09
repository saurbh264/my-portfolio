import { RESUME } from '../data/profile'
import ChapterVisual from './ChapterVisual'

export default function Resume({ active }: { active: number }) {
  return (
    <section className="setup-chapter resume" id="resume" data-scene-cue="resume" aria-labelledby="resume-title" tabIndex={-1}>
      <ChapterVisual scene="resume" />
      <div className="chapter-content">
        <header className="chapter-intro">
          <p className="chapter-label">Career timeline</p>
          <h2 id="resume-title">{RESUME.title}</h2>
        </header>
        <ol className="career-timeline">
          {RESUME.entries.map((entry, index) => (
            <li className="tl-entry" id={entry.id} key={entry.id} data-chapter={entry.id} data-scene-item
              data-active={index === active}>
              <p className="tl-period">{entry.period}</p>
              <h3 className="tl-place">{entry.place}</h3>
              {entry.role && <p className="tl-role">{entry.role}</p>}
              {entry.points && <ul className="tl-points">{entry.points.map((point) => <li key={point}>{point}</li>)}</ul>}
              {index === RESUME.entries.length - 1 && (
                <a className="tl-contact" href="#contact">Contact <span aria-hidden="true">↓</span></a>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
