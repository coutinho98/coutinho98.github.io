import { use, useState } from 'react'
import { Ghost, swap } from '../lib/swap'

// translated text. When the language changes, a string that is different comes
// in letter by letter, each one rising into place. Strings that stay the same
// don't move. Once in, nothing is swapped back, so there is no jump at the end.
// With `split`, the text is always in letters (class "ch", index in --i), so each
// letter can move on its own (see the intro's floating words).

const Swap = ({ children, split = false }) => {
  const ghost = use(Ghost)
  const [state, setState] = useState({ text: children, rise: false, delay: 0, n: 0 })

  // the text changed (adjusting state during render)
  if (state.text !== children && !ghost) {
    setState({
      text: children,
      rise: swap.armed,
      delay: Math.min(swap.order++ * 14, 320),
      n: state.n + 1,
    })
  }

  if (ghost) return children
  if (split) {
    return (
      <span key={state.n}>
        <span className="sr-only">{state.text}</span>
        <span aria-hidden="true">
          {Array.from(state.text, (ch, c) => (
            <span
              key={c}
              className={state.rise ? 'ch rise' : 'ch'}
              style={{ '--i': c, '--d': `${state.delay + Math.min(c * 9, 260)}ms` }}
            >
              {ch}
            </span>
          ))}
        </span>
      </span>
    )
  }
  if (!state.rise) return state.text

  // letters grouped by word, so lines still only break between words
  let i = 0
  const words = state.text.split(' ')
  return (
    <span key={state.n}>
      <span className="sr-only">{state.text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <span key={w}>
            <span className="rise-word">
              {Array.from(word, (ch, c) => (
                <span key={c} className="rise" style={{ '--d': `${state.delay + Math.min(i++ * 9, 260)}ms` }}>
                  {ch}
                </span>
              ))}
            </span>
            {w < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </span>
  )
}

export default Swap
