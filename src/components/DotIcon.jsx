import { useEffect, useRef } from 'react'

// Icons made of dots, brought over from TK7's dock: one per project. The strokes are Lucide's,
// with a dot every ~2.8 units along each one. When `on`, the dots animate in a
// way that suits the icon (see MOTION), easing in and out so nothing jumps.
const SHAPES = {
  // Sensei, math: a sigma (Lucide's)
  sensei: [
    'M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2',
  ],
  tk7: null, // drawn straight on a grid (see GRID)
  // Shadys Viewer, JSON: a pair of braces (Lucide's)
  viewer: [
    'M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1',
    'M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1',
  ],
  // Shadys Downloader: the tray, then the arrow head and its shaft (Lucide's download)
  downloader: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm7 10 5 5 5-5', 'M12 15V3'],
}

// TK7, workouts: Lucide's dumbbell is diagonal and turns to mush in dots, so this
// one (the same as TK7's dock) is drawn on a grid: lying down, the bar in the
// middle and two plates on each side, one column of dots each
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
// dots along the strokes: { x, y, p (which stroke), f (0 to 1 along it) }
const iconPoints = (name) => {
  if (cache[name]) return cache[name]
  if (GRID[name]) return (cache[name] = GRID[name])
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const pts = []
  SHAPES[name].forEach((d, p) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', d)
    svg.appendChild(path)
    const len = path.getTotalLength()
    const n = Math.max(1, Math.round(len / SPACING))
    const count = len < 0.5 ? 1 : /z$/i.test(d) ? n : n + 1
    for (let i = 0; i < count; i++) {
      const q = path.getPointAtLength((len * i) / n)
      pts.push({ x: q.x, y: q.y, p, f: count > 1 ? i / n : 0 })
    }
  })
  return (cache[name] = pts)
}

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
  // the braces open and close, like a JSON object being expanded
  viewer(pt, t, a) {
    const k = (1 - Math.cos(t * 3.2)) / 2
    return [(pt.p === 0 ? -1.6 : 1.6) * k * a, 0, 1, 1]
  },
  // the arrow drops into the tray, again and again
  downloader(pt, t, a) {
    if (pt.p === 0) return [0, 0, 1, 1]
    const ph = mod(t, 1.1) / 1.1
    const dy = (-3 + 6 * smooth(Math.min(1, ph / 0.75))) * a
    const fade = ph < 0.15 ? ph / 0.15 : ph > 0.8 ? 1 - (ph - 0.8) / 0.2 : 1
    return [0, dy, 1 - a * (1 - fade), 1]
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
