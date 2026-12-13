import { useEffect, useRef, useState } from 'react'
import { MELODY_STEPS, getSound, subscribeSound, subscribeSteps } from '../lib/pentatonic'

// While the whole theme plays, someone walks across the page, one step per
// note, like on the Marauder's Map: from under the contact links, through the
// intro, up to the name. The prints are inked, and fade as they dry.

// one shoe print in ink, pointing up, in px around its center: a sole that
// narrows at the waist, and the heel apart behind it. Drawn as a right foot;
// the left one is mirrored.
const SOLE =
  'M0.3,-9.2 C2.9,-9.2 4,-6.8 3.9,-4.2 C3.8,-1.8 2.7,-0.3 2.4,1.2 C2.2,2.4 -1.5,2.5 -1.8,1.3 ' +
  'C-2.1,-0.1 -3.3,-1.5 -3.4,-4 C-3.5,-6.7 -2.3,-9.2 0.3,-9.2 Z'
const HEEL = 'M-1.9,4.4 C-1.6,3.7 2.1,3.7 2.3,4.4 L2.3,7.4 C2.3,9 -1.9,9 -1.9,7.4 Z'

const cubic = (p, t) => {
  const u = 1 - t
  return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k])
}

// MELODY_STEPS evenly spaced spots along an S through the hero, with the angle
// of the walk and alternating feet
const walk = (host) => {
  const name = host.querySelector('h1')
  const intro = host.querySelector('.intro')
  const contact = host.querySelector('.contact')
  if (!name || !intro || !contact) return null
  const o = host.getBoundingClientRect()
  const r = (el) => {
    const b = el.getBoundingClientRect()
    return { left: b.left - o.left, right: b.right - o.left, top: b.top - o.top, bottom: b.bottom - o.top }
  }
  const n = r(name)
  const i = r(intro)
  const c = r(contact)
  const curve = [
    [c.left + 12, c.bottom + 6],
    [i.right + 10, c.top + 10],
    [i.left - 30, i.top - 10],
    [n.right + 22, (n.top + n.bottom) / 2 + 2],
  ]
  const samples = Array.from({ length: 241 }, (_, s) => cubic(curve, s / 240))
  const lengths = [0]
  for (let s = 1; s < samples.length; s++) {
    const [x0, y0] = samples[s - 1]
    const [x1, y1] = samples[s]
    lengths.push(lengths[s - 1] + Math.hypot(x1 - x0, y1 - y0))
  }
  const total = lengths.at(-1)
  return Array.from({ length: MELODY_STEPS }, (_, k) => {
    const at = (k / (MELODY_STEPS - 1)) * total
    const s = Math.max(1, lengths.findIndex((l) => l >= at))
    const [x0, y0] = samples[s - 1]
    const [x1, y1] = samples[s]
    const angle = Math.atan2(y1 - y0, x1 - x0)
    const side = k % 2 ? 1 : -1
    return {
      x: x1 - Math.sin(angle) * 5.5 * side,
      y: y1 + Math.cos(angle) * 5.5 * side,
      turn: (angle * 180) / Math.PI + 90 + side * 7,
      side,
    }
  })
}

const Footprints = ({ host }) => {
  const [prints, setPrints] = useState([])
  const path = useRef(null)

  useEffect(() => {
    let playing = getSound().playing
    let clear = 0
    const offSound = subscribeSound(({ playing: now }) => {
      if (now === playing) return
      playing = now
      clearTimeout(clear)
      if (now) {
        path.current = host.current ? walk(host.current) : null
        setPrints([])
      } else {
        // the last prints fade on their own; then the layer is emptied
        clear = setTimeout(() => setPrints([]), 4000)
      }
    })
    const offSteps = subscribeSteps((step) => {
      const spot = step >= 0 && path.current?.[step]
      if (spot) setPrints((p) => [...p, { step, ...spot }])
    })
    return () => {
      offSound()
      offSteps()
      clearTimeout(clear)
    }
  }, [host])

  return (
    <div className="prints" aria-hidden="true">
      {prints.map(({ step, x, y, turn, side }) => (
        <svg
          key={step}
          className="print"
          width="12"
          height="22"
          viewBox="-6 -11 12 22"
          style={{ translate: `${x - 6}px ${y - 11}px`, rotate: `${turn}deg` }}
        >
          <g transform={side < 0 ? 'scale(-1 1)' : undefined}>
            <path d={SOLE} />
            <path d={HEEL} />
          </g>
        </svg>
      ))}
    </div>
  )
}

export default Footprints
