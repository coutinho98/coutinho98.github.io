import { Fragment } from 'react'

// text whose letters flash in color as they arrive, and again when their link
// is hovered. The letters arrive slightly out of order, so it reads as a glitch.
// offset: the letters before this text in the same link, so one glitch runs on
// through both
const Glitch = ({ children: text, delay = 0, offset = 0 }) => {
  let k = offset
  const words = text.split(' ')
  return (
    <span className="glitch">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <Fragment key={w}>
            <span className="g-word">
              {Array.from(word, (ch, c) => {
                const n = k++
                const style = {
                  '--d': `${delay + n * 4 + ((n * 7) % 3) * 8}ms`,
                  '--h': `${(n * 37) % 360}deg`,
                  '--r': n,
                }
                return <span key={c} style={style}>{ch}</span>
              })}
            </span>
            {w < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </span>
  )
}

export default Glitch
