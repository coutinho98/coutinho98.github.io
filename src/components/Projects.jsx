import { useState } from 'react'
import { playThemeChord } from '../lib/pentatonic'
import DotIcon from './DotIcon'
import Glitch from './Glitch'
import Hold from './Hold'
import Swap from './Swap'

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
const jobs = [
  { company: '2S Tecnologia', href: 'https://2stecnologia.com.br/', role: 'partner', from: '07/26', to: 'present' },
  { company: 'freelance', role: 'fullstack', from: '09/24', to: 'present' },
  { company: 'Kordsa Brasil', href: 'https://kordsa.com/', role: 'intern', from: '09/22', to: '09/24' },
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
    <span aria-hidden="true" className={`badge ${p.tint}`}>{p.id[0].toUpperCase()}</span>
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
              const role = (
                <span className="muted">
                  <Swap>{l[job.role]}</Swap> | {job.from} – <Swap>{l[job.to] ?? job.to}</Swap>
                </span>
              )
              return job.href ? (
                <a className="row out" href={job.href} target="_blank" rel="noreferrer">
                  <span className="link"><Glitch delay={380}>{job.company}</Glitch></span>
                  {role}
                </a>
              ) : (
                <span className="row">
                  <span><Swap>{l[job.company] ?? job.company}</Swap></span>
                  {role}
                </span>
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
              <span className="what"><Swap>{t.projects[p.id]}</Swap></span>
            </Out>
          </li>
        ))}
      </ul>
    </section>
  </>
)

export default Projects
