import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ACHIEVEMENTS, SKILLS } from '../data/credentials'

const EASE = [0.22, 1, 0.36, 1] as const

function Skills() {
  const [active, setActive] = useState(0)
  const section = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: section, offset: ['start center', 'end end'] })

  return (
    <section className="skill-chapter" id="skills" ref={section} aria-labelledby="skills-title">
      <div className="skill-sticky">
        <h2 id="skills-title">Technical<br /> skills</h2>
        <nav className="skill-index" aria-label="Skill areas">
          <span className="skill-index-track" aria-hidden="true">
            {!reduce && <motion.span style={{ scaleY: scrollYProgress }} />}
          </span>
          {SKILLS.map(({ area }, i) => (
            <a key={area} href={'#skill-' + i} onClick={() => setActive(i)} aria-current={i === active ? 'location' : undefined}>{area}</a>
          ))}
        </nav>
        <a className="chapter-next" href="#achievements">Competition results <span aria-hidden="true">↓</span></a>
      </div>
      <div className="skill-list">
        {SKILLS.map(({ area, tools, practice }, i) => (
          <motion.article className="skill-panel" id={'skill-' + i} key={area}
            data-active={active === i}
            viewport={{ margin: '-33% 0px -43% 0px' }} onViewportEnter={() => setActive(i)}>
            <header>
              <h3>{area}</h3>
              <span className="skill-panel-mark" aria-hidden="true"><i /><i /><i /></span>
            </header>
            <p>{practice}</p>
            <ul>{tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
          </motion.article>
        ))}
      </div>
    </section>
  )
}

function Achievements() {
  const section = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'center center'] })
  const rotation = useTransform(scrollYProgress, [0, 1], [-24, 10])
  const size = useTransform(scrollYProgress, [0, 1], [0.8, 1.12])
  const [featured, ...other] = ACHIEVEMENTS

  return (
    <section className="honors-chapter" id="achievements" ref={section} aria-labelledby="achievements-title">
      <header><h2 id="achievements-title">Competition<br /> results</h2></header>
      <div className="honors-layout">
        <article className="honors-feature">
          <motion.div className="honors-orbits" aria-hidden="true" style={reduce ? undefined : { rotate: rotation, scale: size }}>
            <i /><i /><i /><i /><i />
          </motion.div>
          <div className="honors-feature-copy">
            <span>{featured.qualifier}</span>
            <strong>{featured.rank}</strong>
            <h3>{featured.event}</h3>
            <p>{featured.context}</p>
          </div>
        </article>
        <ul className="honors-list">
          {other.map(({ rank, qualifier, event, context }) => (
            <li key={event}>
              <motion.span className="honors-line" aria-hidden="true" initial={reduce ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 0.65, ease: EASE }} />
              <div className="honors-rank"><strong>{rank}</strong><small>{qualifier}</small></div>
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

export default function Credentials() {
  return <div className="credentials"><Skills /><Achievements /></div>
}
