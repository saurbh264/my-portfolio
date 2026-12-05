import { useState } from 'react'
import { motion, useReducedMotion, type Variants } from 'framer-motion'
import { CONTACT } from '../data/profile'

const scurry: Variants = {
  ready: { x: 0, y: 0, rotate: 0 },
  caught: {
    x: [0, -31, 24, -4, 0],
    y: [0, 4, -37, 6, 0],
    rotate: [0, -16, 24, -8, 0],
    transition: { duration: 0.72, times: [0, 0.19, 0.52, 0.81, 1], ease: 'easeInOut' },
  },
}

function FooterBug() {
  const reduce = useReducedMotion()
  const [caught, setCaught] = useState(false)

  return (
    <section className="footer-bug" aria-labelledby="footer-bug-title" data-phase={caught ? 'caught' : 'ready'}>
      <h3 id="footer-bug-title">One last bug.</h3>
      <div className="bug-stage" aria-hidden="true">
        <div className="bug-target" />
        <motion.div
          className="bug-entrance"
          initial={reduce ? false : { opacity: 0, x: -74, y: 10, rotate: -16 }}
          whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ type: 'spring', stiffness: 126, damping: 13 }}
        >
          <motion.div
            className="bug"
            initial={false}
            variants={scurry}
            animate={caught && !reduce ? 'caught' : 'ready'}
          >
            <div className="bug-legs"><i /><i /><i /></div>
            <div className="bug-head"><i /><i /></div>
            <div className="bug-shell"><i /><i /><i /><i /></div>
          </motion.div>
        </motion.div>
      </div>
      <div className="bug-controls">
        <button type="button" onClick={() => setCaught((value) => !value)}>
          {caught ? 'Let it go' : 'Catch the bug'} <span aria-hidden="true">{caught ? '↺' : '↗'}</span>
        </button>
        <p role="status">{caught ? 'Caught. Apparently it was a feature.' : ''}</p>
      </div>
    </section>
  )
}

export default function Footer() {
  return (
    <footer className="site-footer" id="contact" aria-labelledby="contact-title" tabIndex={-1}>
      <div className="footer-main">
        <div className="footer-contact">
          <h2 id="contact-title">Let’s talk.</h2>
          <a className="footer-email" href={'mailto:' + CONTACT.email}>
            {CONTACT.email} <span aria-hidden="true">↗</span>
          </a>
          <nav className="footer-social" aria-label="Professional profiles">
            <a href={CONTACT.github}>GitHub <span aria-hidden="true">↗</span></a>
            <a href={CONTACT.linkedin}>LinkedIn <span aria-hidden="true">↗</span></a>
          </nav>
        </div>
        <FooterBug />
      </div>
      <div className="footer-colophon">
        <a href="https://github.com/dayinji/sen-3d-resume">Original 3D experience by Sen Zheng <span aria-hidden="true">↗</span></a>
        <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  )
}
