import { createContext } from 'react'

// shared by every <Swap>: whether the next text change should roll, and the
// reading order inside one language switch (for a small cascade)
export const swap = { armed: false, order: 0 }

export const startSwap = () => {
  swap.armed = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  swap.order = 0
}

// set inside the invisible copy a <Hold> keeps of the other language
export const Ghost = createContext(false)
