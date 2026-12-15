import { useState } from 'react'
import { playThemeChord } from '../lib/pentatonic'
import DotIcon from './DotIcon'
import Glitch from './Glitch'
import Hold from './Hold'
import Swap from './Swap'
import { swap } from '../lib/swap'

const shot = (name) => `${import.meta.env.BASE_URL}shots/${name}.webp`

const projects = [
  { id: 'sensei', href: 'https://sensei.app.br', label: 'Sensei', tint: 'indigo', shot: shot('sensei') },
  { id: 'mercado', href: 'https://2stecnologia.com.br/mercado/', label: 'Mercado', tint: 'green', shot: shot('mercado') },
  { id: 'tk7', href: 'https://tk7.onrender.com/', label: 'TK7', tint: 'rose', shot: shot('tk7') },
  { id: 'clips', href: 'https://github.com/coutinho98/clips', label: 'Clips', tint: 'amber', shot: shot('clips') },
]

// a chord of the theme per project
const chords = [0, 5, 14, 21]

// company and end date can be copy keys (translated) or plain text
// each hovers in its own tint, like a project
const jobs = [
  { company: '2S Tecnologia', href: 'https://2stecnologia.com.br/', role: 'partner', from: '07/26', to: 'present', tint: 'green' },
  { company: 'freelance', role: 'fullstack', from: '09/24', to: 'present', tint: 'amber' },
  { company: 'Kordsa Brasil', href: 'https://kordsa.com/', role: 'intern', from: '09/22', to: '09/24', tint: 'rose' },
]

// the whole row is the link: it sings a chord, shows a screenshot if there is
// one, and wakes the project's dotted icon
const Out = ({ p, chord, className, children }) => {
  const [on, setOn] = useState(false)
  return (
    <a
      className={className ? `out ${className}` : 'out'}
      href={p.href}
      target="_blank"
      rel="noreferrer"
      data-shot={p.shot}
      data-title={p.shot ? p.label : undefined}
      data-object={p.id}
      onMouseEnter={() => {
        playThemeChord(chord)
        setOn(true)
      }}
      onMouseLeave={() => setOn(false)}
      onFocus={() => setOn(true)}
      onBlur={() => setOn(false)}
    >
      {children}
      <DotIcon name={p.id} on={on} className="arrow" />
    </a>
  )
}

const Name = ({ p, delay }) => (
  <span className="title">
    <span className="link"><Glitch delay={delay}>{p.label}</Glitch></span>
  </span>
)

const Projects = ({ t }) => (
  <>
    <section aria-labelledby="worked" className="reveal">
      <h2 id="worked" className="note"><Swap>{t.worked}</Swap></h2>
      <ul className="jobs">
        {jobs.map((job) => (
          <Hold as="li" key={job.company} t={t}>
            {(l) => {
              // laid out like a project: the name, the role beside, the dates in
              // the corner; on hover the whole row glitches, one wave through it.
              // A new language glitches in (each part keyed by its text)
              const name = l[job.company] ?? job.company
              const role = l[job.role]
              const when = `${job.from} – ${l[job.to] ?? job.to}`
              const delay = swap.armed ? 0 : 380
              const inner = (
                <>
                  <span className="title">
                    <span className={job.href ? 'link' : undefined}>
                      <Glitch key={name} delay={delay}>{name}</Glitch>
                    </span>
                  </span>
                  <span className="what">
                    <Glitch key={role} delay={delay} offset={name.length + 1}>{role}</Glitch>
                  </span>
                  <span className="when">
                    <Glitch key={when} delay={delay} offset={name.length + role.length + 2}>{when}</Glitch>
                  </span>
                </>
              )
              return job.href ? (
                <a className={`item out ${job.tint}`} href={job.href} target="_blank" rel="noreferrer">
                  {inner}
                </a>
              ) : (
                <span className="item">{inner}</span>
              )
            }}
          </Hold>
        ))}
      </ul>
    </section>

    <section aria-labelledby="built" className="reveal">
      <h2 id="built" className="note"><Swap>{t.built}</Swap></h2>
      <ul className="projects">
        {projects.map((p, i) => (
          <li key={p.id}>
            <Out p={p} chord={chords[i]} className={`item ${p.tint}`}>
              <Name p={p} delay={440 + i * 60} />
              {/* glitches with the name on hover; a new language glitches in (keyed by text) */}
              <span className="what">
                <Glitch key={t.projects[p.id]} delay={swap.armed ? 0 : 440 + i * 60} offset={p.label.length + 1}>
                  {t.projects[p.id]}
                </Glitch>
              </span>
            </Out>
          </li>
        ))}
      </ul>
    </section>
  </>
)

export default Projects
