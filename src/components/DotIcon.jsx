import { useEffect, useRef } from 'react'
import { SHAPES, strokeDots } from '../lib/shapes'

// Icons made of dots, brought over from TK7's dock: one per project (strokes in
// lib/shapes), with a dot every ~2.8 units along each one. When `on`, the dots animate in a
// way that suits the icon (see MOTION), easing in and out so nothing jumps.

// TK7, workouts: in a small icon the dumbbell is drawn straight on a grid
// (as in TK7's dock): the bar in the middle and two plates on each side, one
// column of dots each
const G = 3
const column = (x, n) => Array.from({ length: n }, (_, k) => ({ x, y: 12 + (k - (n - 1) / 2) * G, p: 0, f: 0 }))
const GRID = {
  tk7: [
    ...column(12 - 3 * G, 3), ...column(12 - 2 * G, 5),
    ...column(12 - G, 1), ...column(12, 1), ...column(12 + G, 1),
    ...column(12 + 2 * G, 5), ...column(12 + 3 * G, 3),
  ],
}

const SPACING = 2.8 // icon units (viewBox 24) between dots
const IN_MS = 450
const DOT = 0.72 // dot radius, px
const ease = (t) => 1 - Math.pow(2, -10 * t)
const mod = (a, n) => ((a % n) + n) % n
const smooth = (k) => k * k * (3 - 2 * k)

const cache = {}
const iconPoints = (name) => (cache[name] ??= GRID[name] ?? strokeDots(SHAPES[name], SPACING))

// per dot: [dx, dy (icon units), opacity, size (1 = normal)]; `a` (0 to 1) is
// how much of the motion applies
const MOTION = {
  // a glint runs along the sigma, as if it were being written
  sensei(pt, t, a) {
    const head = (mod(t, 1.6) / 1.6) * 1.3 - 0.15
    const glow = Math.exp(-(((pt.f - head) / 0.12) ** 2))
    return [0, 0, 1 - a * 0.55 * (1 - glow), 1 + a * 0.5 * glow]
  },
  // the dumbbell goes up and down like a rep (up fast, hold, down slow); the
  // plates trail the bar a little, as if it bent under the weight
  tk7(pt, t, a) {
    const ph = mod(t - Math.abs(pt.x - 12) * 0.012, 1.9)
    const up = ph < 0.45 ? smooth(ph / 0.45) : ph < 0.7 ? 1 : ph < 1.35 ? 1 - smooth((ph - 0.7) / 0.65) : 0
    return [0, -2.2 * up * a, 1, 1]
  },
  // the cart rolls forward and back, the basket jiggling over the wheels
  mercado(pt, t, a) {
    const dx = Math.sin(t * 4.2) * 1.3 * a
    const jiggle = pt.p === 2 ? Math.abs(Math.sin(t * 8.4)) * -0.6 * a : 0
    return [dx, jiggle, 1, 1]
  },
  // the scissors snip: the two pieces close on the pivot and open again
  clips(pt, t, a) {
    const ph = mod(t, 0.8) / 0.8
    const snip = ph < 0.35 ? smooth(ph / 0.35) : 1 - smooth((ph - 0.35) / 0.65)
    const th = (pt.p < 3 ? 1 : -1) * 0.22 * snip * a
    const x = pt.x - 12
    const y = pt.y - 12
    const c = Math.cos(th)
    const n = Math.sin(th)
    return [x * c - y * n - x, x * n + y * c - y, 1, 1]
  },
}

const DotIcon = ({ name, on = false, size = 20, icon = 16, className }) => {
  const ref = useRef(null)
  const state = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 3)
    canvas.width = size * dpr
    canvas.height = size * dpr
    ctx.scale(dpr, dpr)

    const dots = iconPoints(name)
    const move = MOTION[name]
    const unit = icon / 24
    const off = (size - 24 * unit) / 2
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const s = (state.current = { amt: 0, from: 0, target: 0, start: 0, time: 0, last: 0, raf: 0, until: 0 })

    const draw = (t) => {
      const dt = s.last ? Math.min(0.05, (t - s.last) / 1000) : 0
      s.last = t
      if (!reduce) s.time += dt
      if (s.amt !== s.target) {
        const k = reduce ? 1 : ease(Math.min(1, Math.max(0, (t - s.start) / IN_MS)))
        s.amt = k >= 0.999 ? s.target : s.from + (s.target - s.from) * k
      }
      const a = reduce ? 0 : s.amt

      ctx.clearRect(0, 0, size, size)
      // reading the color is a style lookup: only while it may be changing
      if (!s.color || t < s.until) s.color = getComputedStyle(canvas).color
      ctx.fillStyle = s.color
      for (const pt of dots) {
        const [dx, dy, alpha, r] = move(pt, s.time, a)
        if (alpha <= 0.01) continue
        ctx.globalAlpha = Math.min(1, alpha)
        ctx.beginPath()
        ctx.arc(off + (pt.x + dx) * unit, off + (pt.y + dy) * unit, DOT * r, 0, Math.PI * 2)
        ctx.fill()
      }
      // at rest there is nothing to animate: draw again only when something changes
      if ((s.target && !reduce) || s.amt !== s.target || t < s.until) s.raf = requestAnimationFrame(draw)
      else s.raf = 0
    }
    s.wake = (ms = 0) => {
      s.until = Math.max(s.until, performance.now() + ms)
      if (!s.raf) {
        s.last = 0
        s.raf = requestAnimationFrame(draw)
      }
    }
    s.wake(300)

    // the color follows the theme
    const dark = window.matchMedia('(prefers-color-scheme: dark)')
    const recolor = () => s.wake(300)
    dark.addEventListener('change', recolor)
    return () => {
      cancelAnimationFrame(s.raf)
      dark.removeEventListener('change', recolor)
    }
  }, [name, size, icon])

  useEffect(() => {
    const s = state.current
    if (!s || s.target === (on ? 1 : 0)) return
    s.from = s.amt
    s.target = on ? 1 : 0
    s.start = performance.now()
    if (on) s.time = 0
    s.wake(400) // the color eases too
  }, [on])

  return (
    <canvas
      ref={ref}
      className={className ? `dot-icon ${className}` : 'dot-icon'}
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  )
}

export default DotIcon
