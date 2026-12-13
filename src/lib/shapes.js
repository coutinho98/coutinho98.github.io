// The projects' icons as strokes (viewBox 24), Lucide's. TK7's dumbbell is
// drawn on a grid instead (see DotIcon).
export const SHAPES = {
  // Sensei, math: a sigma
  sensei: [
    'M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2',
  ],
  // Shadys Viewer, JSON: a pair of braces
  viewer: [
    'M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1',
    'M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1',
  ],
  // Shadys Downloader: the tray, then the arrow head and its shaft
  downloader: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm7 10 5 5 5-5', 'M12 15V3'],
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
