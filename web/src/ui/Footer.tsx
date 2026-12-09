import { CONTACT } from '../data/profile'
import ChapterVisual from './ChapterVisual'
import DeskControls, { type DeskControlsProps } from './DeskControls'

export default function Footer({ settings }: { settings: DeskControlsProps }) {
  return (
    <footer className="setup-chapter site-footer" id="contact" data-scene-cue="contact"
      aria-labelledby="contact-title" tabIndex={-1}>
      <ChapterVisual scene="contact" />
      <div className="chapter-content">
        <header className="footer-contact chapter-intro">
          <h2 id="contact-title">Let’s talk.</h2>
          <a className="footer-email" href={'mailto:' + CONTACT.email}>
            {CONTACT.email} <span aria-hidden="true">↗</span>
          </a>
          <nav className="footer-social" aria-label="Professional profiles">
            <a href={CONTACT.github}>GitHub <span aria-hidden="true">↗</span></a>
            <a href={CONTACT.linkedin}>LinkedIn <span aria-hidden="true">↗</span></a>
          </nav>
        </header>
        <DeskControls {...settings} />
        <div className="footer-colophon">
          <small>Fuji intro artwork inspired by Studio Ghibli</small>
          <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  )
}
