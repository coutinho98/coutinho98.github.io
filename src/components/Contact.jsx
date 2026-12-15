import Glitch from './Glitch'
import Hold from './Hold'
import Swap from './Swap'
import Write from './Write'
import { use } from 'react'
import { getSound, playMelody, setMuted } from '../lib/pentatonic'
import { useMischief } from '../lib/mischief'
import { Ghost } from '../lib/swap'

// reaching out starts the theme: the page sings while the new tab or the mail app opens
const sing = () => {
  const { playing, muted } = getSound()
  if (playing) return
  if (muted) setMuted(false)
  playMelody()
}

const links = [
  { label: 'GitHub', href: 'https://github.com/coutinho98' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mateus-couto-027a2b220/' },
]

// the handwritten note over the email: while the theme plays it swears the
// oath, then says mischief managed, then writes itself back
const Note = ({ l, phase }) => {
  const ghost = use(Ghost)
  const text = phase === 'oath' ? l.oath : phase === 'managed' ? l.managed : l.inbox
  return (
    <p className={phase === 'oath' || phase === 'managed' ? 'note sworn' : 'note'}>
      {phase === 'rest' || ghost ? <Swap>{l.inbox}</Swap> : <Write key={text}>{text}</Write>}
    </p>
  )
}

// the way to reach out, closing the page: a handwritten note, then one line
// with the email and the other places to find me
const Contact = ({ t }) => {
  const phase = useMischief()

  return (
    <Hold as="section" className="contact reveal" layer="contact-in" t={t}>
      {(l) => (
        <>
          <Note l={l} phase={phase} />
          <nav aria-label={l.contact} className="row-inline">
            <Hold as="span" className="muted" t={l}>
              {(m) => <Swap>{m.dm}</Swap>}
            </Hold>
            <a className="link" href="mailto:mateuscouto98@outlook.com" onClick={sing}>
              <Glitch key={l.email} delay={680}>{l.email}</Glitch>
            </a>
            {links.map(({ label, href }, i) => (
              <a key={label} className="link" href={href} target="_blank" rel="noreferrer" onClick={sing}>
                <Glitch delay={740 + i * 60}>{label}</Glitch>
              </a>
            ))}
          </nav>
        </>
      )}
    </Hold>
  )
}

export default Contact
