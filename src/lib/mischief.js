import { useEffect, useState } from 'react'
import { getSound, subscribeSound } from './pentatonic'

// While the whole theme plays, the handwritten note swears the oath; when it
// ends it says "mischief managed" for a moment, then goes back to normal.
//   rest: never played · oath: playing · managed: just ended · back: normal again
const MANAGED_MS = 2800

export const useMischief = () => {
  const [phase, setPhase] = useState('rest')

  useEffect(() => {
    let playing = getSound().playing
    let timer = 0
    const off = subscribeSound(({ playing: now }) => {
      if (now === playing) return
      playing = now
      clearTimeout(timer)
      if (now) return setPhase('oath')
      setPhase('managed')
      timer = setTimeout(() => setPhase('back'), MANAGED_MS)
    })
    return () => {
      off()
      clearTimeout(timer)
    }
  }, [])

  return phase
}
