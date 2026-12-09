import { ACHIEVEMENTS, SKILLS } from '../data/credentials'
import ChapterVisual from './ChapterVisual'

function Skills({ active }: { active: number }) {
  return (
    <section className="setup-chapter hardware-chapter" id="skills" data-scene-cue="skills"
      aria-labelledby="skills-title" tabIndex={-1}>
      <ChapterVisual scene="skills" />
      <div className="chapter-content">
        <header className="chapter-intro">
          <h2 id="skills-title">Technical skills</h2>
          <nav className="chapter-index" aria-label="Skill areas">
            {SKILLS.map(({ area }, i) => (
              <a key={area} href={'#skill-' + i} aria-current={i === active ? 'location' : undefined}>{area}</a>
            ))}
          </nav>
        </header>
        <div className="hardware-list">
          {SKILLS.map(({ area, tools, practice }, i) => (
            <article className="hardware-skill" id={'skill-' + i} key={area} data-scene-item data-active={active === i} tabIndex={-1}>
              <h3>{area}</h3>
              <p>{practice}</p>
              <ul aria-label="Tools">{tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
            </article>
          ))}
        </div>
        <a className="chapter-next" href="#achievements">Competition results <span aria-hidden="true">↓</span></a>
      </div>
    </section>
  )
}

function Achievements() {
  const [featured, ...other] = ACHIEVEMENTS

  return (
    <section className="setup-chapter awards-chapter" id="achievements" data-scene-cue="achievements"
      aria-labelledby="achievements-title" tabIndex={-1}>
      <ChapterVisual scene="achievements" />
      <div className="chapter-content">
        <header className="chapter-intro"><h2 id="achievements-title">Competition results</h2></header>
        <article className="awards-feature">
          <p className="chapter-label">{featured.qualifier}</p>
          <strong>{featured.rank}</strong>
          <h3>{featured.event}</h3>
          <p>{featured.context}</p>
        </article>
        <ul className="awards-list">
          {other.map(({ rank, qualifier, event, context }) => (
            <li key={event}>
              <div className="awards-rank"><strong>{rank}</strong><small>{qualifier}</small></div>
              <div>
                <h3>{event}</h3>
                {context && <p>{context}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function Credentials({ active }: { active: number }) {
  return <div className="credentials"><Skills active={active} /><Achievements /></div>
}
