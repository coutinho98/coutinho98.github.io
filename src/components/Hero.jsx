import Words from './Words'
import { getSound, playMelody, setMuted } from '../lib/pentatonic'
import { useActiveStep } from '../lib/useSound'

// reaching out starts the theme: the page sings while the new tab or the mail app opens
const sing = () => {
  const { playing, muted } = getSound()
  if (playing) return
  if (muted) setMuted(false)
  playMelody()
}

const links = [
  { label: 'github', href: 'https://github.com/coutinho98' },
  { label: 'linkedin', href: 'https://www.linkedin.com/in/mateus-couto-027a2b220/' },
]

// in december the first letter of the greeting wears a santa hat
const december = new Date().getMonth() === 11

const SantaHat = () => (
  <svg className="hat" width="17" height="14" viewBox="0 0 17 14" fill="none" aria-hidden="true">
    <path d="M2.5 10.5C3 5 6.5 1.2 11.5 1.5c2 .1 3.3 1.4 3.6 3.6-1.3-1.3-2.7-1.6-4-.9 1 2 1.3 4 1.2 6.3z" fill="#d42f2f" />
    <path d="M5 3.4c1.4-1.2 3.5-1.6 5.6-1" stroke="#ff6b6b" strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
    <rect x="1.2" y="9.6" width="12.6" height="3.4" rx="1.7" fill="#fafafa" stroke="#e5e5e5" strokeWidth="0.5" />
    <circle cx="15" cy="5.6" r="1.8" fill="#fafafa" stroke="#e5e5e5" strokeWidth="0.5" />
  </svg>
)

const Hero = ({ t, langSwitch }) => {
  const activeStep = useActiveStep()
  const sentences = t.intro.flat()
  let offset = 0
  const starts = sentences.map((sentence) => {
    const start = offset
    offset += sentence.split(' ').length
    return start
  })

  return (
    <header className="hero">
      <div className="reveal">
        <div className="row">
          <h1>
            <span className="first">
              {t.greeting[0]}
              {december ? <SantaHat /> : null}
            </span>
            {t.greeting.slice(1)}
          </h1>
          {langSwitch}
        </div>
        <div className="row">
          <p className="muted">{t.role}</p>
          <p className="soft">{t.location}</p>
        </div>
      </div>

      <p className="intro reveal">
        {sentences.map((sentence, i) => (
          <span key={i}>
            <Words text={sentence} offset={starts[i]} activeStep={activeStep} />
            {i < sentences.length - 1 ? ' ' : null}
          </span>
        ))}
      </p>

      <div className="contact reveal">
        <div>
          <p className="note">{t.inbox}</p>
          <a className="link" href="mailto:mateuscouto98@outlook.com" onClick={sing}>{t.email}</a>
        </div>
        <nav aria-label={t.contact} className="row-inline">
          <span className="muted">{t.dm}</span>
          {links.map(({ label, href }) => (
            <a key={label} className="link" href={href} target="_blank" rel="noreferrer" onClick={sing}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}

export default Hero
