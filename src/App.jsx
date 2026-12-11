import { useEffect, useState } from 'react'
import content from './content'
import Hero from './components/Hero'
import Projects from './components/Projects'

const initialLang = () => {
  const hash = location.hash.slice(1)
  if (Object.hasOwn(content, hash)) return hash
  try {
    const saved = localStorage.getItem('lang')
    if (Object.hasOwn(content, saved ?? '')) return saved
  } catch {
    /* storage unavailable */
  }
  return navigator.language?.toLowerCase().startsWith('pt') ? 'pt' : 'en'
}

function App() {
  const [lang, setLang] = useState(initialLang)
  const t = content[lang]

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'
    history.replaceState(null, '', `#${lang}`)
    try {
      localStorage.setItem('lang', lang)
    } catch {
      /* storage unavailable */
    }
  }, [lang])

  const langSwitch = (
    <nav aria-label="Language" className="lang">
      {Object.entries(content).map(([code, { name, short }], i) => (
        <span key={code}>
          {i > 0 ? <span aria-hidden="true"> / </span> : null}
          {code === lang ? (
            <span aria-current="true" title={name}>{short}</span>
          ) : (
            <a
              href={`#${code}`}
              hrefLang={code}
              title={name}
              onClick={(e) => {
                e.preventDefault()
                setLang(code)
              }}
            >
              {short}
            </a>
          )}
        </span>
      ))}
    </nav>
  )

  return (
    <main>
      <div className="stack">
        <Hero t={t} langSwitch={langSwitch} />
        <Projects t={t} />
      </div>
    </main>
  )
}

export default App
