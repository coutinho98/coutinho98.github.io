let ctx = null
let master = null
const BASE = 523.25

// ---------- instruments ----------
// each partial: frequency ratio, relative volume, decay (s); `wave` is the oscillator type
export const INSTRUMENTS = [
  {
    id: 'chime',
    label: 'chime',
    wave: 'sine',
    gain: 0.75,
    attack: 0.025,
    partials: [
      { ratio: 1, vol: 1, decay: 2.4 },
      { ratio: 2, vol: 0.07, decay: 0.9 },
    ],
  },
  {
    id: 'musicbox',
    label: 'music box',
    wave: 'sine',
    gain: 0.9,
    attack: 0.002,
    octave: 1,
    partials: [
      { ratio: 1, vol: 1, decay: 1.2 },
      { ratio: 4, vol: 0.14, decay: 0.25 },
      { ratio: 6.3, vol: 0.05, decay: 0.12 },
    ],
  },
  {
    id: 'chip',
    label: '8-bit',
    wave: 'square',
    gain: 0.28,
    attack: 0.002,
    partials: [{ ratio: 1, vol: 1, decay: 0.32 }],
  },
  {
    id: 'flute',
    label: 'flute',
    wave: 'triangle',
    gain: 1.1,
    attack: 0.05,
    octave: -1,
    partials: [
      { ratio: 1, vol: 1, decay: 1.4 },
      { ratio: 2, vol: 0.08, decay: 0.9 },
    ],
  },
]

const read = (key, fallback) => {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* storage unavailable */
  }
}

const state = {
  muted: read('sound', 'on') === 'off',
  instrument: INSTRUMENTS[0], // chime: there is no picker on the page anymore
  heard: false,
  playing: false,
}

const listeners = new Set()
const emit = () => listeners.forEach((cb) => cb({ ...state }))

export const getSound = () => ({ ...state })

export const subscribeSound = (cb) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

// ---------- context ----------
let lastGesture = -Infinity

const ensureCtx = () => {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    // everything goes through a soft master: quieter, rounded off at the top,
    // with a faint echo so the notes ring instead of poking
    master = ctx.createGain()
    master.gain.value = 0.45
    const tone = ctx.createBiquadFilter()
    tone.type = 'lowpass'
    tone.frequency.value = 2200
    tone.Q.value = 0.4
    const echo = ctx.createDelay()
    echo.delayTime.value = 0.21
    const feedback = ctx.createGain()
    feedback.gain.value = 0.22
    const wet = ctx.createGain()
    wet.gain.value = 0.18
    master.connect(tone)
    tone.connect(ctx.destination)
    tone.connect(echo)
    echo.connect(feedback)
    feedback.connect(echo)
    echo.connect(wet)
    wet.connect(ctx.destination)
  }
  return ctx
}

// browsers only allow audio after a gesture: remember when one happened
// so a tap on a word (touch has no hover) can resume and still play
if (typeof window !== 'undefined') {
  const unlock = () => {
    lastGesture = performance.now()
    ensureCtx()?.resume().catch(() => {})
  }
  window.addEventListener('pointerdown', unlock, { capture: true })
  window.addEventListener('keydown', unlock, { capture: true })
}

const withCtx = (fn) => {
  if (state.muted) return false
  // before any click or key the browser won't let it sound anyway: don't pay
  // for starting the audio engine on a mere hover (it made the first one stutter)
  if (!ctx && performance.now() - lastGesture >= 1000) return false
  const c = ensureCtx()
  if (!c) return false
  const run = () => {
    fn(c)
    if (!state.heard) {
      state.heard = true
      emit()
    }
  }
  if (c.state === 'running') {
    run()
    return true
  }
  if (performance.now() - lastGesture < 1000) {
    c.resume().then(run, () => {})
    return true
  }
  return false
}

const note = (c, freq, vol, when = 0, inst = state.instrument, out = master) => {
  const t0 = c.currentTime + when
  const f = freq * Math.pow(2, inst.octave ?? 0)
  for (const p of inst.partials) {
    const gain = c.createGain()
    gain.gain.setValueAtTime(0, t0)
    gain.gain.linearRampToValueAtTime(vol * p.vol * inst.gain, t0 + inst.attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + p.decay)
    const osc = c.createOscillator()
    osc.type = inst.wave
    osc.frequency.value = f * p.ratio
    osc.connect(gain)
    gain.connect(out)
    osc.start(t0)
    osc.stop(t0 + p.decay + 0.05)
  }
}

const semi = (s) => BASE * Math.pow(2, s / 12)

// ---------- the theme ----------
// Hedwig's Theme, 30 melody notes as [semitones from C5, start time in s]
// B E G F# E B A F# | E G F# D# F B | B E G F# E B D C# C G# | C B A# A# G E
const THEME = [
  [-1, 0], [4, 0.34], [7, 0.84], [6, 1.01], [4, 1.34], [11, 2.02], [9, 2.35], [6, 3.36],
  [4, 4.37], [7, 4.87], [6, 5.04], [3, 5.38], [5, 6.05], [-1, 6.38],
  [-1, 8.06], [4, 8.4], [7, 8.9], [6, 9.07], [4, 9.41], [11, 10.08], [14, 10.42], [13, 11.09], [12, 11.42], [8, 12.1],
  [12, 12.43], [11, 12.94], [10, 13.1], [-2, 13.44], [7, 14.11], [4, 14.45],
]

// harmony and bass under the melody, as [semitones, time, volume]
const ACCOMPANIMENT = [[-8,0.34,0.05],[-8,1.34,0.05],[-8,2.35,0.05],[-8,3.36,0.05],[-8,4.37,0.05],[-2,5.38,0.13],[-13,6.05,0.05],[-8,6.38,0.05],[-13,8.06,0.05],[-8,8.4,0.05],[-8,9.41,0.05],[-10,10.42,0.05],[-5,10.42,0.13],[-2,10.42,0.13],[2,10.42,0.13],[7,10.42,0.13],[-12,11.42,0.05],[-7,11.42,0.13],[-4,11.42,0.13],[0,11.42,0.13],[5,11.42,0.13],[-12,12.43,0.05],[-8,12.43,0.05],[-3,12.43,0.13],[0,12.43,0.13],[4,12.43,0.13],[-11,13.44,0.05],[-8,13.44,0.05],[-6,13.44,0.13],[-8,14.45,0.05]]

export const MELODY_STEPS = THEME.length

const themeStep = (step) =>
  THEME[((step % THEME.length) + THEME.length) % THEME.length]

export const playThemeNote = (step) =>
  withCtx((c) => note(c, semi(themeStep(step)[0]), 0.14))

export const playThemeChord = (step) =>
  withCtx((c) => {
    const freq = semi(themeStep(step)[0])
    note(c, freq, 0.14)
    note(c, freq * Math.pow(2, 7 / 12), 0.09, 0.08)
  })

// a quick rising arpeggio, used to audition an instrument
export const playArpeggio = (inst = state.instrument) =>
  withCtx((c) => [-1, 4, 7, 11].forEach((s, i) => note(c, semi(s), 0.12, i * 0.09, inst)))

// ---------- step sync ----------
const stepListeners = new Set()
let stepTimers = []
let melodyBus = null

export const subscribeSteps = (cb) => {
  stepListeners.add(cb)
  return () => stepListeners.delete(cb)
}

const emitStep = (step) => stepListeners.forEach((cb) => cb(step))

const clearMelody = () => {
  stepTimers.forEach(clearTimeout)
  stepTimers = []
}

export const stopMelody = () => {
  clearMelody()
  emitStep(-1)
  state.playing = false
  emit()
  // the melody is scheduled ahead on its own bus: fade it out and drop it
  if (melodyBus && ctx) {
    const bus = melodyBus
    melodyBus = null
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.04)
    setTimeout(() => bus.disconnect(), 300)
  }
}

export const playMelody = () =>
  withCtx((c) => {
    clearMelody()
    melodyBus?.disconnect()
    melodyBus = c.createGain()
    melodyBus.connect(master)
    for (const [s, when] of THEME) note(c, semi(s), 0.13, 0.1 + when, state.instrument, melodyBus)
    for (const [s, when, vol] of ACCOMPANIMENT) note(c, semi(s), vol, 0.1 + when, state.instrument, melodyBus)
    THEME.forEach(([, t], step) => {
      stepTimers.push(setTimeout(() => emitStep(step), (0.1 + t) * 1000))
    })
    const end = THEME[THEME.length - 1][1] + 1.6
    stepTimers.push(
      setTimeout(() => {
        emitStep(-1)
        state.playing = false
        emit()
      }, (0.1 + end) * 1000)
    )
    state.playing = true
    emit()
  })

// ---------- settings ----------
export const setMuted = (muted) => {
  if (muted && state.playing) stopMelody()
  state.muted = muted
  write('sound', muted ? 'off' : 'on')
  emit()
}

export const setInstrument = (id) => {
  const inst = INSTRUMENTS.find((i) => i.id === id)
  if (!inst) return
  state.instrument = inst
  write('instrument', id)
  emit()
}
