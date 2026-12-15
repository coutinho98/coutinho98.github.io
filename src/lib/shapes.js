// The projects' icons as strokes (viewBox 24), Lucide's. TK7's dumbbell is
// drawn on a grid instead (see DotIcon).
export const SHAPES = {
  // Sensei, math: a sigma
  sensei: [
    'M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2',
  ],
  // Mercado, point of sale: a cart, its wheels a dot each, then the basket
  mercado: ['M8 21h.01', 'M19 21h.01', 'M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12'],
  // Clips, cutting livestreams: scissors; the upper handle and the lower
  // blade are one piece, the lower handle and the upper blade the other
  clips: [
    'M9 6a3 3 0 1 1-6 0a3 3 0 1 1 6 0z',
    'M8.12 8.12 12 12',
    'M14.8 14.8 20 20',
    'M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0z',
    'M20 4 8.12 15.88',
  ],
}

// dots along the strokes, one every `spacing` units:
// { x, y, p (which stroke), f (0 to 1 along it) }
export const strokeDots = (paths, spacing) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const dots = []
  paths.forEach((d, p) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', d)
    svg.appendChild(path)
    const len = path.getTotalLength()
    const n = Math.max(1, Math.round(len / spacing))
    const count = len < 0.5 ? 1 : /z$/i.test(d) ? n : n + 1
    for (let i = 0; i < count; i++) {
      const q = path.getPointAtLength((len * i) / n)
      dots.push({ x: q.x, y: q.y, p, f: count > 1 ? i / n : 0 })
    }
  })
  return dots
}
