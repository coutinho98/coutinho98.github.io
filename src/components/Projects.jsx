import { playThemeChord } from '../lib/pentatonic'

const featured = { id: 'sensei', href: 'https://sensei.app.br', label: 'Sensei', tint: 'indigo' }

const more = [
  { id: 'tk7', href: 'https://tk7.onrender.com/', label: 'TK7', tint: 'rose' },
  { id: 'viewer', href: 'https://viewer-ruddy.vercel.app/', label: 'Shadys Viewer', tint: 'green' },
  { id: 'downloader', href: 'https://github.com/coutinho98/ShadysDownloader', label: 'Shadys Downloader', tint: 'amber' },
]

const Name = ({ p, chord }) => (
  <span className="title">
    <span aria-hidden="true" className={`badge ${p.tint}`}>{p.id[0].toUpperCase()}</span>
    {p.href ? (
      <a className="link" href={p.href} target="_blank" rel="noreferrer" onMouseEnter={() => playThemeChord(chord)}>
        {p.label}
      </a>
    ) : (
      <span onMouseEnter={() => playThemeChord(chord)}>{p.label}</span>
    )}
  </span>
)

const jobs = [{ company: 'Kordsa Brasil', role: 'intern', from: '09/22', to: '09/24' }]

const Projects = ({ t }) => (
  <>
    <section aria-labelledby="worked" className="reveal">
      <h2 id="worked" className="note">{t.worked}</h2>
      <ul className="jobs">
        {jobs.map((job) => (
          <li key={job.company} className="row">
            <span>- {job.company}</span>
            <span className="muted">
              {t[job.role]} | {job.from} – {job.to}
            </span>
          </li>
        ))}
      </ul>
    </section>

    <section aria-labelledby="featured" className="reveal">
      <h2 id="featured" className="note">{t.featured}</h2>
      <div className="project">
        <div className="row">
          <Name p={featured} chord={0} />
          <span className="muted small">{t.projects.sensei.stack}</span>
        </div>
        <p className="desc">{t.projects.sensei.desc}</p>
        <ul className="bullets">
          {t.projects.sensei.points.map((point) => (
            <li key={point}>- {point}</li>
          ))}
        </ul>
      </div>
    </section>

    <section aria-labelledby="more" className="reveal">
      <h2 id="more" className="note">{t.more}</h2>
      <ul className="projects">
        {more.map((p, i) => (
          <li key={p.id} className="project">
            <Name p={p} chord={[5, 14, 21][i]} />
            <p className="desc">{t.projects[p.id].desc}</p>
          </li>
        ))}
      </ul>
    </section>
  </>
)

export default Projects
