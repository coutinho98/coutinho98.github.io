import { useEffect, useRef, useState } from 'react'
import { createPlastic } from '../lib/plastic'

// A big plastic object posed in the bottom right corner, bobbing as if
// afloat: a rubber duck at first, then the object of the last project hovered
// (a sigma, a cart, a cassette, a clapperboard), which stays. It spins with a drag
// or the scroll wheel and eases back to its pose; spun hard, it glitches. It
// arrives spinning fast, the glitch fading as it slows down, and every swap
// goes through a burst of glitch.

const FRICTION = 1.3 // how fast a spin settles, per second
const IDLE_FPS = 24 // at rest it barely moves: fewer frames are plenty
const WHEEL = 0.012 // rad/s of spin per pixel scrolled
const MAX_SPIN = 22
const SWAP_MS = 520 // a swap's burst of glitch; the object changes halfway

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

const Corner = () => {
  const canvasRef = useRef(null)
  const gripRef = useRef(null)
  const [flat, setFlat] = useState(false) // no WebGL: a flat flower instead

  useEffect(() => {
    const canvas = canvasRef.current
    const grip = gripRef.current
    const wide = window.matchMedia('(min-width: 1024px)')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let stage = null
    try {
      stage = createPlastic(canvas)
    } catch {
      stage = null
    }
    if (!stage) {
      setFlat(true)
      return
    }

    let turn = 0
    let speed = still ? 0 : 14 // rad/s: it arrives spinning
    let drag = null // { x, time } of the last pointer move
    let last = 0
    let drawn = 0
    let raf = 0
    let shown = 'duck'
    let next = null // { name, at }: the object to swap in, and when the swap began

    const resize = () => {
      if (!wide.matches) return
      const dpr = Math.min(1.5, window.devicePixelRatio || 1) // the canvas is big: plenty sharp
      const size = canvas.getBoundingClientRect().width
      canvas.width = canvas.height = Math.round(size * dpr)
      stage.resize()
    }

    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      if (!wide.matches) return
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      if (!drag) {
        speed *= Math.exp(-dt * FRICTION)
        turn += speed * dt
        // once slow, it eases back round to its pose
        if (Math.abs(speed) < 1.5) turn += wrap(-turn) * (1 - Math.exp(-dt * 2.2))
      }
      let glitch = still ? 0 : Math.min(1, Math.max(0, (Math.abs(speed) - 3) / 10))
      if (next) {
        // the burst rises to full, the object swaps at the peak, and it fades
        const k = (now - next.at) / SWAP_MS
        if (k >= 0.5 && shown !== next.name) shown = next.name
        if (k >= 1) next = null
        else if (!still) glitch = Math.max(glitch, Math.sin(Math.PI * Math.min(1, k)) * 0.9)
      }
      // calm: no need for every frame
      if (glitch === 0 && !next && !drag && Math.abs(speed) < 0.05 && now - drawn < 1000 / IDLE_FPS) return
      drawn = now
      stage.draw(shown, turn, glitch, now / 1000)
    }

    // dragging sideways spins it, as a hand flicks a toy round
    const onDown = (e) => {
      grip.setPointerCapture(e.pointerId)
      drag = { x: e.clientX, time: performance.now() }
      speed = 0
      grip.classList.add('grabbing')
    }
    const onMove = (e) => {
      if (!drag) return
      const now = performance.now()
      const da = (e.clientX - drag.x) * 0.012
      const dt = Math.max(0.001, (now - drag.time) / 1000)
      turn += da
      speed = speed * 0.6 + (da / dt) * 0.4
      drag = { x: e.clientX, time: now }
    }
    const onUp = () => {
      if (!drag) return
      // let go after holding still: no fling
      if (performance.now() - drag.time > 80) speed = 0
      drag = null
      grip.classList.remove('grabbing')
    }

    // hovering a project brings its object in, and it stays
    const onOver = (e) => {
      const name = e.target.closest?.('[data-object]')?.dataset.object
      const target = next?.name ?? shown
      if (!name || name === target) return
      if (still) {
        shown = name
        drawn = 0
        return
      }
      next = { name, at: performance.now() }
      speed = Math.sign(speed || 1) * Math.max(Math.abs(speed), 7) // a kick as it swaps
    }

    // scrolling spins it, either way, and hard enough to glitch
    const onWheel = (e) => {
      if (still || !wide.matches) return
      const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
      speed = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, speed - px * WHEEL))
    }

    if (import.meta.env.DEV) {
      // for checking by hand: window.__corner() reads the spin, __corner.spin(n)
      // and __corner.turn(a) set it
      window.__corner = () => ({ speed, turn, drag: !!drag })
      window.__corner.spin = (n) => (speed = n)
      window.__corner.turn = (t) => (turn = t)
    }
    resize()
    raf = requestAnimationFrame(frame)
    window.addEventListener('resize', resize)
    wide.addEventListener('change', resize)
    grip.addEventListener('pointerdown', onDown)
    grip.addEventListener('pointermove', onMove)
    grip.addEventListener('pointerup', onUp)
    grip.addEventListener('pointercancel', onUp)
    document.addEventListener('pointerover', onOver)
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => {
      document.removeEventListener('pointerover', onOver)
      window.removeEventListener('wheel', onWheel)
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      wide.removeEventListener('change', resize)
      grip.removeEventListener('pointerdown', onDown)
      grip.removeEventListener('pointermove', onMove)
      grip.removeEventListener('pointerup', onUp)
      grip.removeEventListener('pointercancel', onUp)
      stage.destroy()
    }
  }, [])

  return (
    <div className="corner" aria-hidden="true">
      {flat ? <div className="flower" /> : <canvas ref={canvasRef} />}
      <span ref={gripRef} className="grip" />
    </div>
  )
}

export default Corner
