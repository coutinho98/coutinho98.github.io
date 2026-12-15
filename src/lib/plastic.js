// Plastic objects in WebGL: flat outlines cut out with some depth and a
// bevelled front edge, balls and moulded shapes in the round, and tubes;
// lit from above. An object is a few such parts, some raised on others (a
// cassette's label, an eye's iris). Spun hard, it glitches: bands across it
// turn to an old monitor's green (or amber) phosphor, scanlines and all, and
// slide sideways with a green and a magenta copy split off.

const DISTANCE = 11
const BEVEL_DROP = 0.03 // how far the bevel drops toward the back
const FIT = 1 // the radius every object is scaled to
// the canvas runs past the corner box on every side (see .corner canvas), so
// the tilt and the glitch's sliding bands have room and are never cut
export const MARGIN = 0.2

// plastics: the face, its deep side, and the pale of what mirrors the floor;
// a fourth 1 makes one metal: it mirrors a studio instead
const PLASTIC = {
  blue: [[0.15, 0.45, 1.0], [0.02, 0.2, 0.85], [0.68, 0.8, 1.0]],
  indigo: [[0.38, 0.35, 0.98], [0.15, 0.1, 0.68], [0.8, 0.78, 1.0]],
  rose: [[0.96, 0.22, 0.4], [0.6, 0.03, 0.17], [1.0, 0.76, 0.82]],
  green: [[0.1, 0.74, 0.5], [0.02, 0.4, 0.27], [0.72, 0.97, 0.86]],
  amber: [[1.0, 0.68, 0.14], [0.78, 0.36, 0.02], [1.0, 0.92, 0.7]],
  cream: [[0.98, 0.95, 0.88], [0.74, 0.69, 0.6], [1.0, 1.0, 0.97]],
  mint: [[0.55, 0.95, 0.75], [0.2, 0.66, 0.46], [0.86, 1.0, 0.93]],
  forest: [[0.04, 0.4, 0.3], [0.0, 0.16, 0.12], [0.4, 0.7, 0.6]],
  duck: [[1.0, 0.84, 0.1], [0.9, 0.46, 0.0], [1.0, 0.9, 0.42]],
  beak: [[1.0, 0.48, 0.05], [0.75, 0.18, 0.0], [1.0, 0.64, 0.3]],
  bill: [[0.7, 0.22, 0.02], [0.35, 0.06, 0.0], [0.9, 0.42, 0.18]],
  frame: [[0.1, 0.1, 0.12], [0.01, 0.01, 0.015], [0.4, 0.42, 0.48]],
  shade: [[0.2, 0.21, 0.26], [0.01, 0.01, 0.02], [0.5, 0.55, 0.65], 1],
  charcoal: [[0.24, 0.24, 0.28], [0.06, 0.06, 0.08], [0.58, 0.58, 0.64]],
}
// the glitch's split copies: phosphor green and magenta
const SPLIT = [
  [0.15, 0.95, 0.35],
  [0.95, 0.15, 0.8],
]

// ---------- outlines, counterclockwise, within a radius of about 1 ----------

const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2))

const circle = (cx, cy, r, n = 64) => ring(n, (a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r])

const roundRect = (cx, cy, w, h, r, n = 8) => {
  const pts = []
  const corners = [
    [cx + w / 2 - r, cy - h / 2 + r, -Math.PI / 2],
    [cx + w / 2 - r, cy + h / 2 - r, 0],
    [cx - w / 2 + r, cy + h / 2 - r, Math.PI / 2],
    [cx - w / 2 + r, cy - h / 2 + r, Math.PI],
  ]
  for (const [x, y, a0] of corners)
    for (let k = 0; k <= n; k++) {
      const a = a0 + (k / n) * (Math.PI / 2)
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r])
    }
  return pts
}

// ten round petals with soft notches between
const flower = () =>
  ring(240, (a) => {
    const r = (1 + 0.11 * Math.cos(10 * a) + 0.015 * Math.cos(20 * a)) / 1.125
    return [Math.cos(a) * r, Math.sin(a) * r]
  })

// a line drawn with a round pen: the outline of a stroke along points, round
// at the ends and on the outside of each bend, sharp on the inside
const arc = (c, from, to, r, n) => {
  let d = to - from
  if (d > Math.PI) d -= 2 * Math.PI
  if (d < -Math.PI) d += 2 * Math.PI
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = from + (d * i) / n
    return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]
  })
}
const pen = (points, r) => {
  const dir = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
  }
  const ang = ([x, y]) => Math.atan2(y, x)
  const left = []
  const right = []
  const last = points.length - 1
  for (let i = 0; i <= last; i++) {
    const p = points[i]
    const d1 = dir(points[Math.max(0, i - 1)], points[Math.max(1, i)])
    const d2 = dir(points[Math.min(last - 1, i)], points[Math.min(last, i + 1)])
    const n1 = [-d1[1], d1[0]]
    const n2 = [-d2[1], d2[0]]
    if (i === 0 || i === last) {
      const n = i === 0 ? n2 : n1
      left.push([p[0] + n[0] * r, p[1] + n[1] * r])
      right.push([p[0] - n[0] * r, p[1] - n[1] * r])
      continue
    }
    const k = (2 * r) / ((n1[0] + n2[0]) ** 2 + (n1[1] + n2[1]) ** 2)
    const miter = [(n1[0] + n2[0]) * k, (n1[1] + n2[1]) * k]
    if (d1[0] * d2[1] - d1[1] * d2[0] > 0) {
      // turning left: the left side is inside
      left.push([p[0] + miter[0], p[1] + miter[1]])
      right.push(...arc(p, ang([-n1[0], -n1[1]]), ang([-n2[0], -n2[1]]), r, 10))
    } else {
      right.push([p[0] - miter[0], p[1] - miter[1]])
      left.push(...arc(p, ang(n1), ang(n2), r, 10))
    }
  }
  const end = points[last]
  const nEnd = ang([-dir(points[last - 1], end)[1], dir(points[last - 1], end)[0]])
  const start = points[0]
  const nStart = ang([-dir(start, points[1])[1], dir(start, points[1])[0]])
  const cap = (c, from, n) =>
    Array.from({ length: n - 1 }, (_, i) => {
      const a = from - (Math.PI * (i + 1)) / n
      return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]
    })
  return [...left, ...cap(end, nEnd, 12), ...right.reverse(), ...cap(start, nStart + Math.PI, 12)]
}

// a sigma, as the icon in the list draws it: a top bar with its end turned
// down, a fold to the middle and back, and a bottom bar with its end turned up
const sigma = () =>
  pen(
    [[18, 7], [18, 4], [6.5, 4], [11.2, 12], [6.5, 20], [18, 20], [18, 17]].map(([x, y]) => [(x - 12.25) / 8.6, (12 - y) / 8.6]),
    1.45 / 8.6,
  )

// the cart, in the round: a deep basket narrowing to its bottom, the same
// wires and frame on both its sides, a handle bar across, and four wheels
const CART = 0.3 // half the basket's depth
const basket = () => [[-0.52, -0.24], [0.74, -0.24], [1.0, 0.56], [-0.76, 0.56]]
const cartFrame = () => pen([[-1.0, 0.82], [-0.78, 0.82], [-0.5, -0.46], [0.74, -0.46]], 0.06)
// the basket's wires: thin slats leaning with its sides, and one across
const slats = () => [
  ...[-0.4, -0.06, 0.28, 0.62].map((x) => {
    const lean = x * 0.2
    return [[x - 0.035, -0.14], [x + 0.035, -0.14], [x + 0.035 + lean, 0.46], [x - 0.035 + lean, 0.46]]
  }),
  roundRect(0.11, 0.17, 1.4, 0.05, 0.02),
]
const WHEELS = [-0.34, 0.56]
// a part on both sides of the cart: [from, to] out from the middle, mirrored
const bothSides = (outline, plastic, from, to) => [
  [outline, plastic, from, to],
  [outline, plastic, -to, -from],
]

// a polygon turned by a (radians) about [cx, cy]
const turned = (pts, a, cx = 0, cy = 0) => {
  const c = Math.cos(a)
  const n = Math.sin(a)
  return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c])
}

// the clapperboard: a slate, a striped band across its top, and the clapstick
// hinged at the left, lifted open; the stripes lean like a real one's
const SLATE_TOP = 0.2
const HINGE = [-0.9, SLATE_TOP + 0.24]
const stripes = (y0, h) =>
  [-0.66, -0.22, 0.22, 0.66].map((x) => [[x - 0.13, y0], [x + 0.09, y0], [x + 0.25, y0 + h], [x + 0.03, y0 + h]])
const clapstick = (pts) => turned(pts, 0.32, ...HINGE)

// ---------- the rubber duck: ellipsoids, in the round ----------

// a ball, stretched to radii [rx, ry, rz] and leant by tilt about the view axis
const blob = (cx, cy, cz, radii, tilt = 0) => ({ sphere: [cx, cy, cz, Math.max(...radii)], radii, tilt })

// the duck faces right; both its sides are made, as it turns all the way round
const ease = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// a ball moulded by f, which takes a point on the unit ball to one on the
// shape: one smooth piece, where blobs would show their seams
const warp = (f, reach) => ({ warp: f, reach })

// the body: a little boat, its bottom flattened, its breast full, and the
// back sweeping up into a pointed tail
const duckBody = ([ux, uy, uz]) => {
  const tail = ease(-0.15, -1, ux)
  const up = Math.max(0, uy)
  let x = ux * 0.7
  let y = uy * (uy < 0 ? 0.3 : 0.38)
  let z = uz * 0.47
  y += tail * tail * (0.22 + 0.38 * up)
  x -= 0.1 * tail * up
  z *= 1 - 0.6 * tail * (0.4 + 0.6 * up)
  y += 0.1 * ease(0, 1, ux) * up // the breast rising to the neck
  return [x - 0.04, y - 0.2, z]
}
// a wing, on the side s: a flat oval tapering and lifting to its tip at
// the back
const duckWing = (s) => ([ux, uy, uz]) => {
  const tip = ease(0.1, -1, ux)
  const x = ux * 0.34
  const y = uy * 0.19 * (1 - 0.55 * tip) + 0.13 * tip * tip
  const z = uz * 0.085 * (1 - 0.4 * tip)
  const c = Math.cos(0.18)
  const n = Math.sin(0.18)
  return [c * x - n * y - 0.12, n * x + c * y - 0.08, s * 0.4 + z - s * 0.04 * tip]
}

// ---------- the duck's sunglasses: square black frames, dark glossy lenses ----------

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit3 = (a) => norm(a[0], a[1], a[2])
// a tube of radius r along a path of points; closed, it joins up into a ring
const tube = (points, r, closed = false) => ({ tube: points, r, closed })

const HEAD_AT = [0.3, 0.34, 0]
// which way an eye looks out of the head: forward, over the beak, a little
// apart, as a character's would
const eyeLook = (side) => unit3([0.72, 0.3, side * 0.5])
const LENS = [0.15, 0.115] // a lens's half width and half height
// a rounded square, as how far out its edge lies at angle a (1 at the sides)
const SQUARE = 5
const squareAt = (a) => 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), SQUARE) + Math.pow(Math.abs(Math.sin(a)), SQUARE), 1 / SQUARE)
const glasses = () => {
  const parts = []
  const rims = [-1, 1].map((side) => {
    const look = eyeLook(side)
    const c = add(HEAD_AT, look, 0.335)
    const u = unit3(cross3(look, [0, 1, 0]))
    const v = cross3(u, look)
    const at = (a) => add(add(c, u, Math.cos(a) * squareAt(a) * LENS[0]), v, Math.sin(a) * squareAt(a) * LENS[1])
    parts.push([tube(Array.from({ length: 72 }, (_, i) => at((i / 72) * Math.PI * 2)), 0.024, true), 'frame'])
    // the lens: a thin rounded square filling the rim, bulging a touch outward
    parts.push([warp(([x, y, z]) => {
      const k = squareAt(Math.atan2(y, x))
      return add(add(add(c, u, x * k * LENS[0]), v, y * k * LENS[1]), look, z * 0.022 + 0.01)
    }, 1), 'shade'])
    // the points on the rim nearest the other eye, and farthest back
    const toward = (d) => {
      let best = 0
      let bestDot = -Infinity
      for (let i = 0; i < 96; i++) {
        const p = at((i / 96) * Math.PI * 2)
        const dot = p[0] * d[0] + p[1] * d[1] + p[2] * d[2]
        if (dot > bestDot) {
          bestDot = dot
          best = p
        }
      }
      return best
    }
    return { side, inner: toward([0.3, 0.15, -side]), outer: toward([-1, 0.1, side * 0.6]) }
  })
  // the bridge, arching over the top of the beak
  const [l, r] = rims
  const mid = [(l.inner[0] + r.inner[0]) / 2 + 0.06, (l.inner[1] + r.inner[1]) / 2 + 0.05, 0]
  const arch = Array.from({ length: 17 }, (_, i) => {
    const t = i / 16
    const u = 1 - t
    return [0, 1, 2].map((k) => u * u * l.inner[k] + 2 * u * t * mid[k] + t * t * r.inner[k])
  })
  parts.push([tube(arch, 0.02), 'frame'])
  // the arms, back along the head to its sides
  for (const rim of rims) {
    const end = [0.13, 0.45, rim.side * 0.28]
    parts.push([tube(Array.from({ length: 9 }, (_, i) => {
      const t = i / 8
      return [0, 1, 2].map((k) => rim.outer[k] + (end[k] - rim.outer[k]) * t)
    }), 0.017), 'frame'])
  }
  return parts
}

// the beak: one smooth piece, thick where it grows out of the face, flat and
// spreading to a broad rounded tip that turns up a little; flatter beneath
const duckBeak = ([ux, uy, uz]) => {
  const s = (ux + 1) / 2 // 0 at the face, 1 at the tip
  const x = ux * 0.2
  let y = uy * 0.066 * (1.5 - 0.7 * s)
  if (uy < 0) y *= 0.75
  y += 0.045 * s * s - 0.02 // turning up toward the tip
  const z = uz * 0.165 * (0.78 + 0.34 * s)
  return [x + 0.67, y + 0.25, z]
}
const onBeak = (u, out = 1) => {
  const p = duckBeak(unit3(u))
  return [p[0] + (p[0] - 0.6) * (out - 1), p[1], p[2] * out]
}
// the mouth: a line along the beak's sides and round its tip, a little below
// its middle, curving up at the corners into a smile
const mouth = () =>
  Array.from({ length: 41 }, (_, i) => {
    const a = -1.75 + (3.5 * i) / 40
    const corner = Math.pow(Math.abs(a) / 1.75, 3)
    return onBeak([Math.cos(a), -0.12 + 0.35 * corner, Math.sin(a)], 1.012)
  })

const duck = () => {
  const parts = [
    [warp(duckBody, 1.0), 'duck'],
    [blob(0.24, 0.1, 0, [0.3, 0.2, 0.28]), 'duck'], // a short neck, sunk in the body
    [blob(0.3, 0.34, 0, [0.33, 0.31, 0.31]), 'duck'], // the head, set down on it
    [blob(0.18, 0.64, 0, [0.075, 0.06, 0.03], -0.5), 'duck'], // a tuft on top
    [warp(duckBeak, 1.0), 'beak'],
    [tube(mouth(), 0.009), 'bill'], // the mouth
    // and two nostrils on top, near the face
    [blob(...onBeak([-0.25, 0.96, -0.32], 1.0), [0.016, 0.012, 0.016]), 'bill'],
    [blob(...onBeak([-0.25, 0.96, 0.32], 1.0), [0.016, 0.012, 0.016]), 'bill'],
  ]
  for (const side of [-1, 1]) {
    parts.push([warp(duckWing(side), 0.7), 'duck'])
    const look = eyeLook(side)
    parts.push([blob(...add(HEAD_AT, look, 0.255), [0.085, 0.085, 0.085]), 'cream']) // an eye's white
    parts.push([blob(...add(HEAD_AT, look, 0.3), [0.05, 0.05, 0.05]), 'charcoal']) // its pupil
    parts.push([blob(...add(HEAD_AT, unit3(add(look, [0, 0.25, 0])), 0.335), [0.017, 0.017, 0.017]), 'cream']) // its glint
  }
  parts.push(...glasses())
  return parts
}

// parts: [outline, plastic, back z, front z]
const BODY = 0.17
const OBJECTS = {
  flower: () => [[flower(), 'blue', -BODY, BODY]],
  duck: () => duck(),
  sensei: () => [[sigma(), 'indigo', -BODY, BODY]],
  // TK7, your workouts on tape: a cassette with its label, and in its window
  // a dumbbell where the reels would be
  tk7: () => [
    [roundRect(0, 0, 1.86, 1.2, 0.12), 'rose', -BODY, BODY],
    [roundRect(0, 0.12, 1.46, 0.7, 0.07), 'cream', BODY, BODY + 0.05],
    [roundRect(0, 0.1, 0.96, 0.3, 0.15), 'charcoal', BODY + 0.05, BODY + 0.08],
    [roundRect(0, 0.1, 0.84, 0.05, 0.02), 'cream', BODY + 0.08, BODY + 0.11],
    ...[-1, 1].flatMap((s) => [
      [roundRect(s * 0.17, 0.1, 0.035, 0.11, 0.012), 'cream', BODY + 0.08, BODY + 0.12],
      [roundRect(s * 0.25, 0.1, 0.09, 0.38, 0.03), 'rose', BODY + 0.08, BODY + 0.15],
      [roundRect(s * 0.345, 0.1, 0.07, 0.26, 0.025), 'rose', BODY + 0.08, BODY + 0.14],
    ]),
    [[[-0.5, -0.6], [0.5, -0.6], [0.4, -0.34], [-0.4, -0.34]], 'charcoal', BODY, BODY + 0.05],
  ],
  // Mercado: a shopping cart
  mercado: () => [
    [basket(), 'green', -CART, CART],
    ...slats().flatMap((sl) => bothSides(sl, 'forest', CART, CART + 0.04)),
    ...bothSides(cartFrame(), 'charcoal', CART - 0.04, CART + 0.05),
    [tube([[-0.97, 0.82, -CART], [-0.97, 0.82, CART]], 0.055), 'charcoal'],
    ...WHEELS.flatMap((x) => [
      ...bothSides(circle(x, -0.68, 0.15, 40), 'charcoal', CART - 0.06, CART + 0.04),
      ...bothSides(circle(x, -0.68, 0.055, 24), 'cream', CART + 0.04, CART + 0.08),
      [tube([[x, -0.68, -CART], [x, -0.68, CART]], 0.03), 'charcoal'],
    ]),
  ],
  // Clips: a clapperboard, for the cuts
  clips: () => [
    [roundRect(0, -0.36, 1.8, 1.12, 0.08), 'charcoal', -BODY, BODY],
    [roundRect(0, SLATE_TOP + 0.01, 1.8, 0.2, 0.02), 'cream', -BODY - 0.01, BODY + 0.01],
    ...stripes(SLATE_TOP - 0.09, 0.2).map((st) => [st, 'amber', BODY + 0.01, BODY + 0.03]),
    ...[-0.46, -0.66].map((y) => [roundRect(0, y, 1.4, 0.035, 0.015), 'cream', BODY, BODY + 0.02]),
    [clapstick(roundRect(0, SLATE_TOP + 0.24, 1.8, 0.2, 0.02)), 'cream', -BODY, BODY],
    ...stripes(SLATE_TOP + 0.14, 0.2).map((st) => [clapstick(st), 'amber', BODY, BODY + 0.02]),
  ],
}

// ---------- meshes ----------

const area = (pts) => pts.reduce((s, [x, y], i) => {
  const [x2, y2] = pts[(i + 1) % pts.length]
  return s + x * y2 - x2 * y
}, 0) / 2

const inTriangle = ([px, py], [ax, ay], [bx, by], [cx, cy]) => {
  const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by)
  const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy)
  const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay)
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))
}

// ear clipping, for a simple counterclockwise outline
const triangulate = (pts) => {
  const idx = pts.map((_, i) => i)
  const tris = []
  let guard = 0
  while (idx.length > 3 && guard++ < 20000) {
    let cut = false
    for (let k = 0; k < idx.length; k++) {
      const a = idx[(k - 1 + idx.length) % idx.length]
      const b = idx[k]
      const c = idx[(k + 1) % idx.length]
      const [ax, ay] = pts[a]
      const [bx, by] = pts[b]
      const [cx, cy] = pts[c]
      if ((bx - ax) * (cy - ay) - (by - ay) * (cx - ax) <= 1e-9) continue // reflex
      if (idx.some((p) => p !== a && p !== b && p !== c && inTriangle(pts[p], pts[a], pts[b], pts[c]))) continue
      tris.push([a, b, c])
      idx.splice(k, 1)
      cut = true
      break
    }
    if (!cut) break
  }
  if (idx.length === 3) tris.push([...idx])
  return tris
}

const norm = (x, y, z) => {
  const l = Math.hypot(x, y, z) || 1
  return [x / l, y / l, z / l]
}

// one part: face, bevel, wall and back, as [x y z, nx ny nz, edge] per vertex
const buildPart = (outline, back, front) => {
  const pts = area(outline) < 0 ? [...outline].reverse() : outline
  const n = pts.length
  const bevelIn = Math.min(0.045, (front - back) * 0.4)
  const drop = Math.min(BEVEL_DROP, (front - back) * 0.3)
  const v = []
  const push = (p, nn, e) => v.push(p[0], p[1], p[2], nn[0], nn[1], nn[2], e)

  // outward normal of each edge, and at each corner the two blended unless
  // the corner is sharp
  const edgeN = pts.map(([x, y], i) => {
    const [x2, y2] = pts[(i + 1) % n]
    return norm(y2 - y, -(x2 - x), 0)
  })
  const avg = pts.map((_, i) => {
    const a = edgeN[(i - 1 + n) % n]
    const b = edgeN[i]
    return norm(a[0] + b[0], a[1] + b[1], 0)
  })
  const sharp = pts.map((_, i) => {
    const a = edgeN[(i - 1 + n) % n]
    const b = edgeN[i]
    return a[0] * b[0] + a[1] * b[1] < 0.82
  })
  const inner = pts.map(([x, y], i) => {
    const a = edgeN[(i - 1 + n) % n]
    const m = avg[i]
    const len = Math.min(bevelIn * 2.5, bevelIn / Math.max(0.2, m[0] * a[0] + m[1] * a[1]))
    return [x - m[0] * len, y - m[1] * len]
  })

  // a thin point can fold the inset outline over itself: then the face takes
  // the outline as it is
  let faceTris = triangulate(inner)
  let face = inner
  if (faceTris.length < n - 2) {
    faceTris = triangulate(pts)
    face = pts
  }
  for (const [a, b, c] of faceTris) {
    for (const k of [a, b, c]) push([face[k][0], face[k][1], front], [0, 0, 1], 0)
  }
  for (const [a, b, c] of triangulate(pts)) {
    for (const k of [a, c, b]) push([pts[k][0], pts[k][1], back], [0, 0, -1], 3)
  }
  const top = front - drop
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    const ni = sharp[i] ? edgeN[i] : avg[i]
    const nj = sharp[j] ? edgeN[i] : avg[j]
    const bi = norm(ni[0] * drop, ni[1] * drop, bevelIn)
    const bj = norm(nj[0] * drop, nj[1] * drop, bevelIn)
    const I = [inner[i][0], inner[i][1], front]
    const J = [inner[j][0], inner[j][1], front]
    const Pi = [pts[i][0], pts[i][1], top]
    const Pj = [pts[j][0], pts[j][1], top]
    const Bi = [pts[i][0], pts[i][1], back]
    const Bj = [pts[j][0], pts[j][1], back]
    push(I, bi, 0.5); push(Pi, bi, 1); push(Pj, bj, 1)
    push(I, bi, 0.5); push(Pj, bj, 1); push(J, bj, 0.5)
    push(Pi, ni, 1); push(Bi, ni, 2); push(Bj, nj, 2)
    push(Pi, ni, 1); push(Bj, nj, 2); push(Pj, nj, 1)
  }
  return v
}

// a ball, stretched to radii and leant by tilt about the view axis, as
// [x y z, nx ny nz, edge] per vertex
const buildSphere = ([cx, cy, cz], [rx, ry, rz], tilt, lat, lon) => {
  const v = []
  const c = Math.cos(tilt)
  const s = Math.sin(tilt)
  const at = (i, j) => {
    const th = (i / lat) * Math.PI
    const ph = (j / lon) * Math.PI * 2
    const u = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]
    const p = [u[0] * rx, u[1] * ry, u[2] * rz]
    const n = norm(u[0] / rx, u[1] / ry, u[2] / rz)
    return [
      cx + c * p[0] - s * p[1], cy + s * p[0] + c * p[1], cz + p[2],
      c * n[0] - s * n[1], s * n[0] + c * n[1], n[2], 0,
    ]
  }
  for (let i = 0; i < lat; i++)
    for (let j = 0; j < lon; j++) {
      const a = at(i, j)
      const b = at(i + 1, j)
      const d = at(i + 1, j + 1)
      const e = at(i, j + 1)
      v.push(...a, ...d, ...b, ...a, ...e, ...d)
    }
  return v
}

// a moulded ball (see warp), its normals taken from the surface itself
const buildWarp = (f, k, lat, lon) => {
  const v = []
  const unit = (th, ph) => [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]
  const pos = (th, ph) => f(unit(th, ph)).map((x) => x * k)
  const e = 1e-3
  const at = (i, j) => {
    // keep off the poles, where the sideways step vanishes
    const th = Math.min(Math.PI - e * 2, Math.max(e * 2, (i / lat) * Math.PI))
    const ph = (j / lon) * Math.PI * 2
    const p = pos(th, ph)
    const a = pos(th + e, ph)
    const b = pos(th, ph + e)
    const da = [a[0] - p[0], a[1] - p[1], a[2] - p[2]]
    const db = [b[0] - p[0], b[1] - p[1], b[2] - p[2]]
    // across the two steps, turned to face outward
    const n = norm(da[2] * db[1] - da[1] * db[2], da[0] * db[2] - da[2] * db[0], da[1] * db[0] - da[0] * db[1])
    return [...p, ...n, 0]
  }
  for (let i = 0; i < lat; i++)
    for (let j = 0; j < lon; j++) {
      const a = at(i, j)
      const b = at(i + 1, j)
      const d = at(i + 1, j + 1)
      const g = at(i, j + 1)
      v.push(...a, ...d, ...b, ...a, ...g, ...d)
    }
  return v
}

// a tube along points, as [x y z, nx ny nz, edge] per vertex: a ring of
// sides carried along the path, kept from twisting
const buildTube = (pts, r, closed, sides = 14) => {
  const n = pts.length
  const tangent = (i) => {
    const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)]
    const b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]
    return norm(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  }
  const frames = []
  let side = null
  for (let i = 0; i < n; i++) {
    const t = tangent(i)
    if (!side) {
      const ref = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
      side = norm(...cross3(t, ref))
    } else {
      // carry the last frame on: drop what now lies along the path
      const d = side[0] * t[0] + side[1] * t[1] + side[2] * t[2]
      side = norm(side[0] - t[0] * d, side[1] - t[1] * d, side[2] - t[2] * d)
    }
    frames.push([side, cross3(t, side)])
  }
  const ringAt = (i) =>
    Array.from({ length: sides }, (_, j) => {
      const a = (j / sides) * Math.PI * 2
      const [u, w] = frames[i]
      const nn = add([0, 0, 0], add(u.map((x) => x * Math.cos(a)), w, Math.sin(a)))
      return [...add(pts[i], nn, r), ...nn, 0]
    })
  const rings = pts.map((_, i) => ringAt(i))
  const v = []
  const segs = closed ? n : n - 1
  for (let i = 0; i < segs; i++) {
    const A = rings[i]
    const B = rings[(i + 1) % n]
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides
      v.push(...A[j], ...B[j], ...B[k], ...A[j], ...B[k], ...A[k])
    }
  }
  // round off the open ends
  if (!closed)
    for (const [i, dir] of [[0, -1], [n - 1, 1]]) {
      const t = tangent(i).map((x) => x * dir)
      const tip = [...add(pts[i], t, r * 0.6), ...t, 0]
      const R = rings[i]
      for (let j = 0; j < sides; j++) v.push(...R[j], ...tip, ...R[(j + 1) % sides])
    }
  return v
}

const meshes = {}
// every part of an object in one buffer: [{ first, count, plastic }]
const meshOf = (name) => {
  if (meshes[name]) return meshes[name]
  const data = []
  const parts0 = OBJECTS[name]()
  // every object fits the same circle, so no corner reaches the canvas's edge
  const reachOf = ([shape]) =>
    shape.tube ? shape.tube.map((p) => Math.hypot(...p) + shape.r) : shape.warp ? [shape.reach] : shape.sphere ? [Math.hypot(...shape.sphere.slice(0, 3)) + shape.sphere[3]] : shape.map(([x, y]) => Math.hypot(x, y))
  const reach = Math.max(...parts0.flatMap(reachOf))
  const k = FIT / reach
  // parts of one plastic share a draw: the depth test sorts out what is in
  // front, so the order does not matter
  const groups = new Map()
  for (const [shape, plastic, back, front] of parts0) {
    if (!groups.has(plastic)) groups.set(plastic, [])
    const v = shape.tube
      ? buildTube(shape.tube.map((p) => p.map((x) => x * k)), shape.r * k, shape.closed)
      : shape.warp
      ? buildWarp(shape.warp, k, 48, 64)
      : shape.sphere
      ? buildSphere(
          shape.sphere.slice(0, 3).map((x) => x * k),
          (shape.radii ?? [shape.sphere[3], shape.sphere[3], shape.sphere[3]]).map((x) => x * k),
          shape.tilt ?? 0,
          28,
          40,
        )
      : buildPart(shape.map(([x, y]) => [x * k, y * k]), back, front)
    groups.get(plastic).push(v)
  }
  const parts = [...groups].map(([plastic, vs]) => {
    const first = data.length / 7
    for (const v of vs) for (const x of v) data.push(x)
    return { first, count: data.length / 7 - first, plastic: PLASTIC[plastic] }
  })
  return (meshes[name] = { data: new Float32Array(data), parts })
}

// ---------- shaders ----------

const VERT = `
attribute vec3 aPos;
attribute vec3 aNor;
attribute float aEdge;
uniform mat4 uMV;
uniform mat4 uP;
uniform vec2 uShift;
varying vec3 vPos;
varying vec3 vNor;
varying float vEdge;
varying float vZ;
void main() {
  vec4 p = uMV * vec4(aPos, 1.0);
  vPos = p.xyz;
  vNor = mat3(uMV) * aNor;
  vEdge = aEdge;
  vZ = clamp(aPos.z / ${BODY.toFixed(3)}, -1.0, 1.0);
  gl_Position = uP * p;
  gl_Position.xy += uShift * gl_Position.w; // the glitch slides bands sideways
}`

const FRAG = `
precision highp float;
varying vec3 vPos;
varying vec3 vNor;
varying float vEdge;
varying float vZ;
uniform vec3 uFace;
uniform vec3 uDeep;
uniform vec3 uPale;
uniform float uMetal;
uniform vec4 uFill;
uniform float uGlitch;
uniform float uBeat;
uniform float uTurn;
uniform vec2 uSize;

float hash(float n) {
  return fract(sin(n * 91.3458 + 47.853) * 24634.6345);
}

// an old monitor's phosphor: what is lit, from black up through the green
// to near white, in a few hard steps, as a low-resolution screen shows it
vec3 phosphor(float lum, float levels) {
  float v = floor(clamp(lum, 0.0, 1.0) * levels + 0.5) / levels;
  vec3 c = mix(vec3(0.0, 0.05, 0.02), vec3(0.05, 0.78, 0.22), smoothstep(0.0, 0.8, v));
  return mix(c, vec3(0.6, 1.0, 0.62), smoothstep(0.85, 1.0, v));
}
// and the amber of the other kind of monitor
vec3 amber(float lum, float levels) {
  float v = floor(clamp(lum, 0.0, 1.0) * levels + 0.5) / levels;
  vec3 c = mix(vec3(0.05, 0.02, 0.0), vec3(1.0, 0.6, 0.06), smoothstep(0.0, 0.75, v));
  return mix(c, vec3(1.0, 0.92, 0.65), smoothstep(0.75, 1.0, v));
}

void main() {
  if (uFill.w > 0.5) { // a flat copy, for the colour split behind
    gl_FragColor = vec4(uFill.rgb, 1.0);
    return;
  }
  vec3 N = normalize(vNor);
  vec3 V = normalize(-vPos);
  vec3 L = normalize(vec3(0.35, 0.8, 0.55)); // light from above, to the right
  // what faces the light takes the face's colour; the rest deepens, more so
  // toward the back
  float lit = dot(N, L) + 0.1 * vZ;
  vec3 col = mix(uDeep, uFace, smoothstep(-0.15, 0.7, lit));
  // gloss: what mirrors the bright floor below goes pale
  vec3 R = reflect(-V, N);
  col = mix(col, uPale, smoothstep(0.3, 0.85, -R.y) * 0.7);
  col += vec3(pow(max(dot(R, L), 0.0), 36.0) * 0.3);
  // a thin light line where the bevel meets the wall
  float d = (vEdge - 1.0) / 0.12;
  col += vec3(exp(-d * d) * 0.16);

  // metal mirrors a studio: a bright sky with a dark line at the horizon, a
  // softbox to the right, a faint floor, a hard glint of the key light, and
  // edges catching more as they turn away
  if (uMetal > 0.5) {
    float y = R.y;
    float e = 0.06 + 0.98 * smoothstep(-0.05, 0.55, y);
    e *= 1.0 - 0.8 * exp(-pow((y - 0.04) / 0.07, 2.0));
    e += 0.3 * (1.0 - smoothstep(-0.95, -0.35, y));
    e += 0.75 * smoothstep(0.78, 0.96, R.x);
    float glint = pow(max(dot(R, L), 0.0), 90.0);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    col = mix(uDeep, uFace, clamp(e, 0.0, 1.0));
    col += uPale * (glint * 1.3 + max(e - 1.0, 0.0) * 0.6);
    col += uFace * rim * 0.3;
  }

  if (uGlitch > 0.0) {
    vec2 q = gl_FragCoord.xy / uSize;
    float band = floor(q.y * (8.0 + floor(hash(uBeat) * 26.0)));
    float h = hash(band + uBeat * 5.17);
    float hit = step(1.0 - uGlitch * 0.75, h);
    // the bands hit show the object as an old monitor would: in green
    // phosphor, a few in amber, in coarse steps of brightness, with the
    // scanlines across; spun harder, all of it goes to the screen
    float lum = smoothstep(0.25, 1.05, dot(col, vec3(0.3, 0.55, 0.15)));
    float levels = mix(9.0, 4.0, hit);
    vec3 screen = h > 0.82 ? amber(lum, levels) : phosphor(lum, levels);
    float on = max(hit, smoothstep(0.45, 0.95, uGlitch));
    float scan = 0.72 + 0.28 * step(0.5, fract(gl_FragCoord.y / 3.0));
    col = mix(col, screen * scan, on);
  }
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`

// ---------- 4x4 matrices, column-major ----------
const mul = (a, b) => {
  const r = new Float32Array(16)
  for (let c = 0; c < 4; c++)
    for (let row = 0; row < 4; row++)
      r[c * 4 + row] = a[row] * b[c * 4] + a[4 + row] * b[c * 4 + 1] + a[8 + row] * b[c * 4 + 2] + a[12 + row] * b[c * 4 + 3]
  return r
}
const rotX = (a) => {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1])
}
const rotY = (a) => {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1])
}
const rotZ = (a) => {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
}
const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1])
const moveZ = (z) => move(0, 0, z)
const perspective = (fov, near, far) => {
  const f = 1 / Math.tan(fov / 2)
  return new Float32Array([f, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0])
}

const hash = (n) => {
  const t = Math.sin(n * 91.3458 + 47.853) * 24634.6345
  return t - Math.floor(t)
}

export const OBJECT_NAMES = Object.keys(OBJECTS)
// every object is posed like a toy on a table: lifted into view in the
// corner, seen from a little above, turned three quarters toward the page on
// the left, and bobbing gently as if afloat. It turns about the upright axis
// (a coin's flip, for the flat ones). Each leans its own way (roll, in
// radians), and is sized to sit in the corner much as the others do.
const POSE = { yaw: -0.45, tilt: [14, 0], roll: 0, lift: [-0.36, 0.66], size: 0.7 }
const POSES = {
  duck: { yaw: -1.92, tilt: [20, 0], lift: [-0.3, 0.6], size: 1 },
  sensei: { roll: 0.12 },
  tk7: { roll: -0.18 },
  mercado: { roll: 0.08 },
  clips: { roll: 0.1 },
}
const poseOf = (name) => ({ ...POSE, ...POSES[name] })

// sets up the stage on a canvas; returns { draw(name, turn, glitch, time),
// resize(), destroy() }, or null when WebGL is not there
export const createPlastic = (canvas) => {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!gl) return null

  const shader = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)

  const loc = {
    pos: gl.getAttribLocation(prog, 'aPos'),
    nor: gl.getAttribLocation(prog, 'aNor'),
    edge: gl.getAttribLocation(prog, 'aEdge'),
  }
  Object.values(loc).forEach((at) => gl.enableVertexAttribArray(at))

  // one buffer per object, made on first use
  const buffers = {}
  const bind = (name) => {
    if (!buffers[name]) {
      const mesh = meshOf(name)
      const buf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW)
      buffers[name] = { buf, parts: mesh.parts }
    }
    const b = buffers[name]
    gl.bindBuffer(gl.ARRAY_BUFFER, b.buf)
    gl.vertexAttribPointer(loc.pos, 3, gl.FLOAT, false, 28, 0)
    gl.vertexAttribPointer(loc.nor, 3, gl.FLOAT, false, 28, 12)
    gl.vertexAttribPointer(loc.edge, 1, gl.FLOAT, false, 28, 24)
    return b.parts
  }

  const u = {}
  for (const name of ['uMV', 'uP', 'uShift', 'uFace', 'uDeep', 'uPale', 'uMetal', 'uFill', 'uGlitch', 'uBeat', 'uTurn', 'uSize'])
    u[name] = gl.getUniformLocation(prog, name)
  // an object (radius about 1, a bit more with the tilt) fills the canvas
  gl.uniformMatrix4fv(u.uP, false, perspective(2 * Math.atan((1.14 * (1 + 2 * MARGIN)) / DISTANCE), 1, 30))
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  gl.clearColor(0, 0, 0, 0)

  const view = moveZ(-DISTANCE)

  const resize = () => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(u.uSize, canvas.width, canvas.height)
  }

  let model = null // the object's turn, this frame
  const pass = (parts, shift, fill) => {
    gl.uniform2f(u.uShift, shift, 0)
    gl.uniform4f(u.uFill, fill?.[0] ?? 0, fill?.[1] ?? 0, fill?.[2] ?? 0, fill ? 1 : 0)
    gl.uniformMatrix4fv(u.uMV, false, model)
    for (const { first, count, plastic } of parts) {
      gl.uniform3fv(u.uFace, plastic[0])
      gl.uniform3fv(u.uDeep, plastic[1])
      gl.uniform3fv(u.uPale, plastic[2])
      gl.uniform1f(u.uMetal, plastic[3] ?? 0)
      gl.drawArrays(gl.TRIANGLES, first, count)
    }
  }

  const draw = (name, turn, glitch, time) => {
    const parts = bind(name)
    const pose = poseOf(name)
    const bob = Math.sin(time * 1.3)
    const lean = mul(rotY((pose.tilt[1] * Math.PI) / 180), rotX((pose.tilt[0] * Math.PI) / 180))
    const k = pose.size
    const float = mul(move(pose.lift[0], pose.lift[1] + 0.025 * bob, 0), mul(lean, new Float32Array([k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1])))
    const rock = mul(rotZ(pose.roll + 0.05 * Math.sin(time * 0.9)), rotX(0.04 * bob))
    model = mul(view, mul(float, mul(rock, rotY(pose.yaw + turn + 0.12 * Math.sin(time * 0.6)))))
    gl.uniform1f(u.uTurn, turn)
    gl.uniform1f(u.uGlitch, glitch < 0.04 ? 0 : glitch) // a trace of glitch would leave a stray band
    const beat = Math.floor(time * 12) // the bands are re-cut a dozen times a second
    gl.uniform1f(u.uBeat, beat)
    gl.disable(gl.SCISSOR_TEST)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    if (glitch < 0.04) return pass(parts, 0, null)

    // bands across the canvas, some slid sideways with the colour split behind
    gl.enable(gl.SCISSOR_TEST)
    const bands = 6 + Math.floor(hash(beat) * 9)
    const h = canvas.height
    for (let b = 0; b < bands; b++) {
      const y0 = Math.floor((b / bands) * h)
      const y1 = Math.floor(((b + 1) / bands) * h)
      gl.scissor(0, y0, canvas.width, y1 - y0)
      const r = hash(b * 13.1 + beat * 3.7)
      const shift = r > 1 - glitch * 0.6 ? (hash(b + beat * 1.9) - 0.5) * glitch * 0.18 : 0
      const split = glitch * 0.035
      pass(parts, shift + split, SPLIT[0])
      gl.clear(gl.DEPTH_BUFFER_BIT)
      pass(parts, shift - split, SPLIT[1])
      gl.clear(gl.DEPTH_BUFFER_BIT)
      pass(parts, shift, null)
    }
  }

  const destroy = () => {
    Object.values(buffers).forEach(({ buf }) => gl.deleteBuffer(buf))
    gl.deleteProgram(prog)
  }

  return { draw, resize, destroy }
}
