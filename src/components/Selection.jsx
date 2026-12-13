import { useEffect, useState } from 'react'

// where a range starts or ends, as a caret: the collapsed range has a box when
// it sits in text, otherwise fall back to the first or last box of the range
const caret = (range, atStart) => {
  const r = range.cloneRange()
  r.collapse(atStart)
  const box = r.getBoundingClientRect()
  if (box.height > 0) return box
  const boxes = [...range.getClientRects()].filter((b) => b.width > 1.5 && b.height > 0)
  const b = atStart ? boxes[0] : boxes.at(-1)
  return b && { left: atStart ? b.left : b.right, top: b.top, height: b.height }
}

// phone-style selection: the browser paints the highlight, this adds a handle
// with a round knob at each end of it
const Selection = ({ host }) => {
  const [ends, setEnds] = useState(null)

  useEffect(() => {
    const update = () => {
      const el = host.current
      const sel = document.getSelection()
      if (!el || !sel || sel.isCollapsed || !sel.rangeCount) return setEnds(null)
      const range = sel.getRangeAt(0)
      if (!el.contains(range.commonAncestorContainer)) return setEnds(null)
      const a = caret(range, true)
      const b = caret(range, false)
      if (!a || !b) return setEnds(null)
      const o = el.getBoundingClientRect()
      setEnds({
        start: { x: a.left - o.left, y: a.top - o.top, h: a.height },
        end: { x: b.left - o.left, y: b.top - o.top, h: b.height },
      })
    }
    document.addEventListener('selectionchange', update)
    window.addEventListener('resize', update)
    return () => {
      document.removeEventListener('selectionchange', update)
      window.removeEventListener('resize', update)
    }
  }, [host])

  if (!ends) return null
  return (
    <div className="handles" aria-hidden="true">
      {['start', 'end'].map((side) => {
        const { x, y, h } = ends[side]
        return <span key={side} className={`handle ${side}`} style={{ translate: `${x}px ${y}px`, height: h }} />
      })}
    </div>
  )
}

export default Selection
