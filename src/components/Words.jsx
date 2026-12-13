import { Fragment } from 'react'
import { playThemeNote, playThemeChord } from '../lib/pentatonic'
import Swap from './Swap'

// each word is one note of the theme. The one being sung, or hovered, floats up
// like a feather (Wingardium Leviosa), letter by letter, and drifts back down after
const Words = ({ text, offset = 0, activeStep }) => {
  const words = text.split(' ')
  return words.map((w, i) => {
    const step = offset + i
    return (
      <Fragment key={i}>
        <span
          className={activeStep === step ? 'word sung' : 'word'}
          onMouseEnter={() => playThemeNote(step)}
          onClick={() => playThemeChord(step)}
        >
          <Swap split>{w}</Swap>
        </span>
        {i < words.length - 1 ? ' ' : null}
      </Fragment>
    )
  })
}

export default Words
