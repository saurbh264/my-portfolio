import { CONTACT } from '../data/profile'
import mountainPhoto from '../assets/mountain-photo.webp'
import DeskControls, { type DeskControlsProps } from './DeskControls'

export default function Footer({ settings, showPhoto, onSeatChange }: {
  settings: DeskControlsProps
  showPhoto: boolean
  onSeatChange: (open: boolean) => void
}) {
  return (
    <footer className="setup-chapter site-footer" id="contact" data-scene-cue="contact"
      aria-labelledby="contact-title" tabIndex={-1}>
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
        {showPhoto && (
          <img className="footer-photo" src={mountainPhoto} loading="lazy" decoding="async" width="864" height="502"
            alt="A group of friends with two dogs in front of snowy mountains." />
        )}
        <details className="footer-seat" onToggle={(event) => onSeatChange(event.currentTarget.open)}>
          <summary>Pull up a chair</summary>
          <p>There’s room for one more. What are you building?</p>
        </details>
        <DeskControls {...settings} />
        <div className="footer-colophon">
          <small>Fuji intro artwork inspired by Studio Ghibli</small>
          <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  )
}
