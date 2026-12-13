import { Fragment } from 'react'

// text that writes itself in, letter by letter, like ink from a quill.
// Remount it (key) to write again.
const Write = ({ children: text, pace = 32 }) => {
  let k = 0
  const words = text.split(' ')
  return (
    <span className="write">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <Fragment key={w}>
            <span className="w-word">
              {Array.from(word, (ch, c) => (
                <span key={c} style={{ '--d': `${k++ * pace}ms` }}>{ch}</span>
              ))}
            </span>
            {w < words.length - 1 ? (k++, ' ') : null}
          </Fragment>
        ))}
      </span>
    </span>
  )
}

export default Write
