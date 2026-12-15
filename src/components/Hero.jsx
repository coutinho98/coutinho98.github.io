import Glitch from './Glitch'
import Hold from './Hold'
import Swap from './Swap'
import Words from './Words'
import { useActiveStep } from '../lib/useSound'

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

// the intro as sentences, each with the theme step of its first word
const sentencesOf = (t) => {
  let offset = 0
  return t.intro.flat().map((text) => {
    const start = offset
    offset += text.split(' ').length
    return { text, start }
  })
}

const Hero = ({ t, langSwitch }) => {
  const activeStep = useActiveStep()

  return (
    <header className="hero">
      <div className="reveal">
        <div className="row">
          <h1>
            <span className="first">
              <Glitch key={t.greeting} delay={60}>{t.greeting[0]}</Glitch>
              {december ? <SantaHat /> : null}
            </span>
            <Glitch key={t.greeting} delay={75}>{t.greeting.slice(1)}</Glitch>
          </h1>
          {langSwitch}
        </div>
        <Hold className="sub" layer="row" t={t}>
          {(l) => (
            <>
              <p className="muted"><Swap>{l.role}</Swap></p>
              <p className="soft"><Swap>{l.location}</Swap></p>
            </>
          )}
        </Hold>
      </div>

      <Hold as="p" className="intro reveal" t={t}>
        {(l) =>
          sentencesOf(l).map(({ text, start }, i, all) => (
            <span key={i}>
              <Words text={text} offset={start} activeStep={activeStep} />
              {i < all.length - 1 ? ' ' : null}
            </span>
          ))
        }
      </Hold>
    </header>
  )
}

export default Hero
