import { Fragment } from 'react'
import { playThemeNote, playThemeChord } from '../lib/pentatonic'
import Swap from './Swap'

// each word is one note of the theme; the one being sung gets the browser's own <mark>
const Words = ({ text, offset = 0, activeStep }) => {
  const words = text.split(' ')
  return words.map((w, i) => {
    const step = offset + i
    return (
      <Fragment key={i}>
        <span
          onMouseEnter={() => playThemeNote(step)}
          onClick={() => playThemeChord(step)}
        >
          {activeStep === step ? <mark>{w}</mark> : <Swap>{w}</Swap>}
        </span>
        {i < words.length - 1 ? ' ' : null}
      </Fragment>
    )
  })
}

export default Words
