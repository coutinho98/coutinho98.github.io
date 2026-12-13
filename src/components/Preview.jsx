import { useEffect, useRef } from 'react'

// Hovering a project throws its screenshot, as a little browser window, in from
// the left edge, up high: it arcs down to the bottom, bounces once and lands
// beside the list, stamping a trail of copies on the way (like a won game of
// solitaire). Leaving lets the window and its whole trail carry on along the
// path, faster, bouncing off the bottom of the screen; the windows let go stay
// over the newer ones, the oldest in front.

const STEP = 30 // ms per step of the flight
const FLY = 19 // steps from the left edge, up high, down to the floor
const BOUNCE = 13 // steps from the floor up to the resting place
const STAY = FLY + BOUNCE
const LIGHTS = ['#ff5f57', '#febc2e', '#28c840']

const canvasOf = (w, h) => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}

const rounded = (g, x, y, w, h, r) => {
  g.beginPath()
  if (g.roundRect) g.roundRect(x, y, w, h, r)
  else g.rect(x, y, w, h)
}

// the screenshot inside a window frame with a title bar, drawn once per show
const makeWindow = (img, title, w, dpr) => {
  const root = getComputedStyle(document.documentElement)
  const ink = root.getPropertyValue('--ink').trim() || '#111'
  const paper = root.getPropertyValue('--bg').trim() || '#fff'
  const bar = w >= 300 ? 24 : 20
  const ih = Math.round((w * img.naturalHeight) / img.naturalWidth)
  const h = ih + bar
  const c = canvasOf(w * dpr, h * dpr)
  const g = c.getContext('2d')
  g.scale(dpr, dpr)
  g.save()
  rounded(g, 0, 0, w, h, 12)
  g.clip()
  g.imageSmoothingQuality = 'high'
  g.drawImage(img, 0, bar, w, ih)
  g.fillStyle = paper
  g.fillRect(0, 0, w, bar)
  g.fillStyle = ink
  g.globalAlpha = 0.13
  g.fillRect(0, bar - 1, w, 1)
  g.globalAlpha = 1
  LIGHTS.forEach((color, i) => {
    g.fillStyle = color
    g.beginPath()
    g.arc(bar * 0.55 + i * bar * 0.62, bar / 2, bar * 0.2, 0, Math.PI * 2)
    g.fill()
  })
  g.font = `500 ${Math.round(bar * 0.46)}px Geist, system-ui, sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = ink
  g.globalAlpha = 0.55
  g.fillText(title, w / 2, bar / 2 + 0.5)
  g.restore()
  g.strokeStyle = ink
  g.globalAlpha = 0.22
  g.lineWidth = 1
  rounded(g, 0.5, 0.5, w - 1, h - 1, 11.5)
  g.stroke()
  return { bitmap: c, w, h }
}

// Two layers keep it light: the trail is stamped once into a canvas of its own
// and left alone, and only the windows that move are drawn each frame, on a
// second canvas where just the spots they covered last frame are cleared.
const Preview = () => {
  const overRef = useRef(null)
  const backRef = useRef(null)
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const trail = backRef.current
    let tctx = trail.getContext('2d')
    // the windows let go go on a layer over the window in flight
    const over = overRef.current
    const octx = over.getContext('2d')
    const fit = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const images = new Map()
    const windows = new Map() // windows already drawn, by image, size and colors
    let dpr = 1
    let dirty = [] // rects drawn on the moving layer last frame, to clear
    let odirty = [] // and on the layer over
    let vw = 0
    let vh = 0
    let cur = null // the window in flight or at rest
    let falling = [] // windows let go, with their trails
    let hovered = null
    let raf = 0

    const image = (src) => {
      if (!images.has(src)) {
        const img = new Image()
        img.decoding = 'async'
        img.src = src
        images.set(src, img.decode().then(() => img, () => null))
      }
      return images.get(src)
    }

    const resize = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      vh = window.innerHeight
      // the trail only ever sits in the margin left of the text, so its layer
      // covers just that strip; the moving layer spans the whole width, as
      // windows let go keep drifting right while they fall
      const column = document.querySelector('main')?.getBoundingClientRect()
      const strip = Math.min(window.innerWidth, Math.round((column ? column.left : window.innerWidth / 2) + 40))
      vw = window.innerWidth
      for (const [c, w] of [[canvas, vw], [over, vw], [trail, strip]]) {
        c.width = Math.round(w * dpr)
        c.height = Math.round(vh * dpr)
        c.style.width = `${w}px`
      }
      tctx = trail.getContext('2d')
      cur = null
      falling = []
      dirty = []
      odirty = []
      kick()
    }

    const visible = (win, [x, y]) => x + win.w > 0 && x < vw && y + win.h > 0 && y < vh

    const stamp = (g, win, [x, y]) => {
      if (!visible(win, [x, y])) return
      const px = Math.round(x * dpr) / dpr
      const py = Math.round(y * dpr) / dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.drawImage(win.bitmap, px, py, win.w, win.h)
      if (g === ctx) dirty.push([px, py, win.w, win.h])
      if (g === octx) odirty.push([px, py, win.w, win.h])
    }

    // the flight: a throw from the left edge, up high, down to the floor,
    // then one bounce up to the resting place; past it the window keeps falling
    const flight = (win, list) => {
      const floor = vh - win.h
      if (floor < 160) return null
      const restX = Math.max(0, list.left - 24 - win.w)
      const restY = Math.min(Math.max(0, list.top + list.height / 2 - win.h / 2), floor - 120)
      const g = (2 * (floor - restY)) / (BOUNCE * (BOUNCE + 1))
      const startX = -win.w - 40
      const vx = (restX - startX) / (FLY + 0.6 * BOUNCE)
      // thrown in from the left edge, about a fifth of the way down the screen
      const startY = vh * 0.2 - win.h / 2
      const vy = (floor - startY - (g * FLY * (FLY - 1)) / 2) / FLY
      return (s) => {
        if (s <= FLY) return [startX + vx * s, startY + vy * s + (g * s * (s - 1)) / 2]
        const t = s - FLY
        return [startX + vx * FLY + 0.6 * vx * t, floor - (t * g * BOUNCE - (g * t * (t - 1)) / 2)]
      }
    }

    const stampsOf = (win, path, upTo) => {
      const stamps = []
      for (let s = 0; s <= upTo; s++) {
        if (visible(win, path(s))) stamps.push(s)
      }
      return stamps
    }
    const fall = (win, path, stamps, t0) => {
      if (stamps.length) falling.push({ win, path, stamps, t0 })
      falling = falling.slice(-16)
    }

    // the window and every copy of its trail, and those still moving, carry
    // on along the path
    const letGo = () => {
      if (!cur) return
      if (!still) {
        const stamps = stampsOf(cur.win, cur.path, cur.stamped)
        for (const t of cur.moving) if (visible(cur.win, cur.path(t))) stamps.push(t)
        fall(cur.win, cur.path, stamps, performance.now())
      }
      cur = null
      tctx.setTransform(1, 0, 0, 1, 0, 0)
      tctx.clearRect(0, 0, trail.width, trail.height)
      kick()
    }

    // the window for a project, drawn once and kept (per size and theme)
    const windowFor = (el, img) => {
      const w = Math.round(Math.min(350, Math.max(220, window.innerWidth * 0.22)))
      const root = getComputedStyle(document.documentElement)
      const key = [el.dataset.shot, w, dpr, root.getPropertyValue('--ink'), root.getPropertyValue('--bg')].join()
      if (!windows.has(key)) windows.set(key, makeWindow(img, el.dataset.title ?? '', w, dpr))
      return windows.get(key)
    }

    const show = async (el) => {
      const src = el.dataset.shot
      const list = el.closest('ul') ?? el.closest('section') ?? el
      letGo()
      const img = await image(src)
      if (!img || hovered !== el) return
      const win = windowFor(el, img)
      const path = flight(win, list.getBoundingClientRect())
      if (!path) return
      cur = { win, path, stamped: -1, moving: [], t0: performance.now() }
      kick()
    }

    const draw = (now) => {
      raf = 0
      let busy = false
      // clear only where the moving windows were
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      for (const [x, y, w, h] of dirty) ctx.clearRect(x - 2, y - 2, w + 4, h + 4)
      dirty = []
      octx.setTransform(dpr, 0, 0, dpr, 0, 0)
      for (const [x, y, w, h] of odirty) octx.clearRect(x - 2, y - 2, w + 4, h + 4)
      odirty = []

      if (cur && still) {
        // reduced motion: no flight, just the window where it rests
        while (cur.stamped < STAY) stamp(tctx, cur.win, cur.path(++cur.stamped))
      } else if (cur) {
        const t = Math.max(0, (now - cur.t0) / STEP)
        const reached = Math.floor(t)
        while (cur.stamped < Math.min(reached, STAY)) stamp(tctx, cur.win, cur.path(++cur.stamped))
        // past the resting place, the last few copies carry on, down and off
        // the screen, while the window stays
        const moving = []
        if (t > STAY) for (let s = Math.max(STAY + 1, reached - 4); s <= reached; s++) moving.push(s)
        moving.push(t)
        if (t > STAY && moving.every((s) => cur.path(s)[1] >= vh)) {
          cur.moving = []
        } else {
          cur.moving = moving
          moving.forEach((s) => stamp(ctx, cur.win, cur.path(s)))
          busy = true
        }
      }

      // the windows let go, over the one in flight: newest first, so the
      // oldest stays in front
      falling = falling.filter((f) => {
        const ahead = (1.5 * Math.max(0, now - f.t0)) / STEP
        f.spots = f.stamps.map((s) => f.path(s + ahead))
        return !f.spots.every(([, y]) => y >= vh)
      })
      for (let i = falling.length - 1; i >= 0; i--) falling[i].spots.forEach((spot) => stamp(octx, falling[i].win, spot))
      if (falling.length) busy = true

      if (busy) kick()
    }

    function kick() {
      if (!raf) raf = requestAnimationFrame(draw)
    }

    const target = (e) => e.target.closest?.('[data-shot]') ?? null

    const onMove = (e) => {
      if (!fit.matches || e.pointerType !== 'mouse') return
      const el = target(e)
      if (el === hovered) return
      hovered = el
      if (el) show(el)
      else letGo()
    }
    const onLeave = () => {
      hovered = null
      letGo()
    }
    const onFocus = (e) => {
      const el = target(e)
      if (!fit.matches || !el || !e.target.matches(':focus-visible')) return
      hovered = el
      show(el)
    }
    const onBlur = (e) => {
      if (target(e) && target(e) === hovered) onLeave()
    }

    resize()
    // after the page settles, decode the screenshots and draw their windows
    // ahead of time, so the first hover has nothing to prepare
    const warm = window.setTimeout(() => {
      if (!fit.matches) return
      document.querySelectorAll('[data-shot]').forEach((el) => {
        image(el.dataset.shot).then((img) => {
          if (img) (window.requestIdleCallback ?? setTimeout)(() => windowFor(el, img))
        })
      })
    }, 1500)

    window.addEventListener('resize', resize)
    document.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.addEventListener('focusin', onFocus)
    document.addEventListener('focusout', onBlur)
    window.addEventListener('blur', onLeave)
    return () => {
      window.clearTimeout(warm)
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('focusin', onFocus)
      document.removeEventListener('focusout', onBlur)
      window.removeEventListener('blur', onLeave)
    }
  }, [])

  return (
    <>
      <canvas ref={backRef} className="shots" aria-hidden="true" />
      <canvas ref={ref} className="shots" aria-hidden="true" />
      <canvas ref={overRef} className="shots" aria-hidden="true" />
    </>
  )
}

export default Preview
