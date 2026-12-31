// Zero-dependency WebAudio cartoon synthesizer for expressive, kid-friendly feedback.
// Works offline (including portable builds) and respects mute + tab visibility.

let ctx: AudioContext | null = null
let master: GainNode | null = null
let noiseBuffer: AudioBuffer | null = null
let muted = false
let lastSfxAt = 0

const SEMITONE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

export function freq(pitch: number | string): number {
  if (typeof pitch === 'number') return pitch
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(pitch)
  if (!m) return 440
  const n = SEMITONE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12
  return 440 * 2 ** ((n - 69) / 12)
}

function ensure(): AudioContext | null {
  if (ctx) return ctx
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  try {
    ctx = new AC()
  } catch {
    return null
  }
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -16
  comp.ratio.value = 8
  master = ctx.createGain()
  master.gain.value = muted ? 0 : 0.78
  master.connect(comp).connect(ctx.destination)

  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = noiseBuffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return ctx
}

export function unlockAudio() {
  const c = ensure()
  if (c && c.state !== 'running') void c.resume().catch(() => {})
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) void ctx.suspend().catch(() => {})
    else if (!muted) unlockAudio()
  })
}

export function setAudioMuted(value: boolean) {
  muted = value
  if (master && ctx) {
    master.gain.setTargetAtTime(value ? 0 : 0.78, ctx.currentTime, 0.02)
  }
}

export function isAudioMuted() {
  return muted
}

function noise(c: AudioContext) {
  const src = c.createBufferSource()
  src.buffer = noiseBuffer!
  src.loop = true
  return src
}

function synth(fn: (c: AudioContext, out: GainNode, t: number) => void) {
  if (muted) return
  const c = ensure()
  if (!c || !master) return
  if (c.state !== 'running') void c.resume().catch(() => {})
  if (c.state !== 'running') return
  try {
    fn(c, master, c.currentTime + 0.004)
  } catch {
    // Audio errors must never interrupt play.
  }
}

function env(c: AudioContext, t: number, peak: number, attack: number, decay: number) {
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  return g
}

type ToneOpts = {
  type?: OscillatorType
  from: number
  to?: number
  dur?: number
  vol?: number
  attack?: number
  vibrato?: number
  rate?: number
}

function tone(c: AudioContext, out: GainNode, t: number, o: ToneOpts) {
  const { type = 'sine', from, to = from, dur = 0.2, vol = 0.4, attack = 0.005, vibrato = 0, rate = 6 } = o
  const osc = c.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(Math.max(from, 1), t)
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t + dur)
  if (vibrato) {
    const lfo = c.createOscillator()
    const lg = c.createGain()
    lfo.frequency.value = rate
    lg.gain.value = vibrato
    lfo.connect(lg).connect(osc.frequency)
    lfo.start(t)
    lfo.stop(t + dur + attack + 0.05)
  }
  osc.connect(env(c, t, vol, attack, dur)).connect(out)
  osc.start(t)
  osc.stop(t + dur + attack + 0.05)
}

type HissOpts = {
  type?: BiquadFilterType
  from: number
  to?: number
  q?: number
  dur?: number
  vol?: number
  attack?: number
}

function hiss(c: AudioContext, out: GainNode, t: number, o: HissOpts) {
  const { type = 'bandpass', from, to = from, q = 1, dur = 0.2, vol = 0.4, attack = 0.005 } = o
  const n = noise(c)
  const f = c.createBiquadFilter()
  f.type = type
  f.Q.value = q
  f.frequency.setValueAtTime(from, t)
  if (to !== from) f.frequency.exponentialRampToValueAtTime(Math.max(to, 20), t + dur)
  n.connect(f).connect(env(c, t, vol, attack, dur)).connect(out)
  n.start(t, Math.random() * 0.5)
  n.stop(t + dur + attack + 0.05)
}

function horn(c: AudioContext, out: GainNode, t: number, f: number, dur: number, vol: number) {
  const o = c.createOscillator()
  const lp = c.createBiquadFilter()
  const g = c.createGain()
  o.type = 'sawtooth'
  o.frequency.setValueAtTime(f * 0.96, t)
  o.frequency.linearRampToValueAtTime(f, t + 0.04)
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(f, t)
  lp.frequency.linearRampToValueAtTime(f * 4.5, t + 0.07)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.03)
  g.gain.setValueAtTime(vol, t + Math.max(dur - 0.02, 0.04))
  g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.08)
  o.connect(lp).connect(g).connect(out)
  o.start(t)
  o.stop(t + dur + 0.12)
}

const SFX = {
  pop: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    tone(c, o, t, { from: 320 * p, to: 900 * p, dur: 0.09, vol: 0.42 * v }),
  tap: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    tone(c, o, t, { type: 'triangle', from: 620 * p, to: 420 * p, dur: 0.07, vol: 0.32 * v }),
  grab: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    tone(c, o, t, { from: 380 * p, to: 620 * p, dur: 0.1, vol: 0.34 * v }),
  drop: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    tone(c, o, t, { from: 520 * p, to: 240 * p, dur: 0.14, vol: 0.38 * v }),
  boing: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    tone(c, o, t, { type: 'triangle', from: 170 * p, to: 330 * p, dur: 0.38, vol: 0.38 * v, vibrato: 42 * p, rate: 14 }),
  whoosh: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    hiss(c, o, t, { from: 350 * p, to: 1900 * p, q: 1.4, dur: 0.28, vol: 0.36 * v, attack: 0.06 }),
  ding: (c: AudioContext, o: GainNode, t: number, p: number, v: number) => {
    tone(c, o, t, { from: 1318 * p, dur: 0.55, vol: 0.26 * v })
    tone(c, o, t, { from: 2637 * p, dur: 0.26, vol: 0.1 * v })
  },
  sparkle: (c: AudioContext, o: GainNode, t: number, p: number, v: number) => {
    ;[1568, 1976, 2349, 3136].forEach((f, i) =>
      tone(c, o, t + i * 0.055, { from: f * p, dur: 0.22, vol: 0.13 * v }),
    )
  },
  splash: (c: AudioContext, o: GainNode, t: number, p: number, v: number) => {
    hiss(c, o, t, { type: 'lowpass', from: 2600 * p, to: 500 * p, dur: 0.38, vol: 0.45 * v })
    ;[0.07, 0.15, 0.24].forEach((d, i) =>
      tone(c, o, t + d, { from: (420 + i * 160) * p, to: (900 + i * 160) * p, dur: 0.08, vol: 0.15 * v }),
    )
  },
  chomp: (c: AudioContext, o: GainNode, t: number, p: number, v: number) => {
    ;[0, 0.16].forEach((d) => {
      hiss(c, o, t + d, { from: 900 * p, to: 350 * p, q: 1.2, dur: 0.08, vol: 0.52 * v })
      tone(c, o, t + d, { type: 'square', from: 170 * p, to: 90 * p, dur: 0.07, vol: 0.12 * v })
    })
  },
  giggle: (c: AudioContext, o: GainNode, t: number, p: number, v: number) => {
    ;[0, 0.1, 0.2, 0.31].forEach((d, i) =>
      tone(c, o, t + d, { type: 'triangle', from: (760 - i * 45) * p, to: (560 - i * 45) * p, dur: 0.085, vol: 0.3 * v }),
    )
  },
  squeak: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    tone(c, o, t, { from: 1100 * p, to: 1900 * p, dur: 0.11, vol: 0.22 * v }),
  thud: (c: AudioContext, o: GainNode, t: number, p: number, v: number) => {
    tone(c, o, t, { from: 150 * p, to: 48 * p, dur: 0.2, vol: 0.65 * v })
    hiss(c, o, t, { type: 'lowpass', from: 420 * p, dur: 0.07, vol: 0.35 * v })
  },
  slide: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    tone(c, o, t, { from: 320 * p, to: 1180 * p, dur: 0.38, vol: 0.2 * v, attack: 0.025 }),
  undo: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    tone(c, o, t, { type: 'triangle', from: 660 * p, to: 360 * p, dur: 0.16, vol: 0.28 * v }),
  click: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    tone(c, o, t, { type: 'square', from: 1400 * p, to: 900 * p, dur: 0.022, vol: 0.18 * v }),
  snip: (c: AudioContext, o: GainNode, t: number, p: number, v: number) => {
    hiss(c, o, t, { type: 'highpass', from: 3200 * p, dur: 0.045, vol: 0.36 * v })
    tone(c, o, t + 0.02, { type: 'triangle', from: 1650 * p, to: 920 * p, dur: 0.04, vol: 0.2 * v })
  },
  bubble: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    tone(c, o, t, { from: 260 * p, to: 1150 * p, dur: 0.12, vol: 0.3 * v, attack: 0.015 }),
  yay: (c: AudioContext, o: GainNode, t: number, p: number, v: number) => {
    ;[523, 659, 784, 1047].forEach((f, i) =>
      tone(c, o, t + i * 0.085, { type: 'triangle', from: f * p, dur: i === 3 ? 0.45 : 0.16, vol: 0.26 * v }),
    )
  },
  toot: (c: AudioContext, o: GainNode, t: number, p: number, v: number) => {
    ;[
      [523, 0, 0.12],
      [523, 0.16, 0.12],
      [784, 0.32, 0.42],
    ].forEach(([f, d, l]) => horn(c, o, t + d, f * p, l, 0.28 * v))
  },
  munch: (c: AudioContext, o: GainNode, t: number, p: number, v: number) => {
    ;[0, 0.11, 0.22].forEach((d, i) =>
      hiss(c, o, t + d, { from: (700 + i * 120) * p, q: 2, dur: 0.06, vol: 0.36 * v }),
    )
  },
  pluck: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    tone(c, o, t, { type: 'triangle', from: 440 * p, dur: 0.3, vol: 0.36 * v }),
  shaker: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    hiss(c, o, t, { type: 'highpass', from: 5200 * p, dur: 0.075, vol: 0.3 * v }),
  drum: (c: AudioContext, o: GainNode, t: number, p: number, v: number) => {
    tone(c, o, t, { from: 210 * p, to: 75 * p, dur: 0.22, vol: 0.65 * v })
    hiss(c, o, t, { from: 1200 * p, dur: 0.045, vol: 0.18 * v })
  },
  hum: (c: AudioContext, o: GainNode, t: number, p: number, v: number) =>
    tone(c, o, t, { type: 'triangle', from: 262 * p, to: 330 * p, dur: 0.45, vol: 0.2 * v, attack: 0.08, vibrato: 5 }),
  rustle: (c: AudioContext, o: GainNode, t: number, p: number, v: number) => {
    ;[0, 0.065, 0.14].forEach((d) =>
      hiss(c, o, t + d, { type: 'highpass', from: (2300 + d * 6000) * p, dur: 0.055, vol: 0.18 * v }),
    )
  },
}

export type SfxName = keyof typeof SFX

export function sfx(name: SfxName, { pitch = 1, vol = 1 } = {}) {
  if (vol <= 0 || muted) return
  lastSfxAt = performance.now()
  synth((c, o, t) => SFX[name](c, o, t, pitch, vol))
}

/** True if a specific semantic sound just played during this click event. */
export function recentSfx(windowMs = 60) {
  return performance.now() - lastSfxAt < windowMs
}

const VOICES = {
  bell: (c: AudioContext, o: GainNode, t: number, f: number, d: number, v: number) => {
    tone(c, o, t, { from: f, dur: d + 0.45, vol: v * 0.5 })
    tone(c, o, t, { from: f * 3, dur: d * 0.55, vol: v * 0.12 })
    tone(c, o, t, { from: f * 5.4, dur: 0.1, vol: v * 0.05 })
  },
  marimba: (c: AudioContext, o: GainNode, t: number, f: number, d: number, v: number) => {
    tone(c, o, t, { from: f, dur: d + 0.14, vol: v * 0.7 })
    tone(c, o, t, { from: f * 4, dur: 0.07, vol: v * 0.18 })
  },
  flute: (c: AudioContext, o: GainNode, t: number, f: number, d: number, v: number) => {
    tone(c, o, t, { type: 'triangle', from: f, dur: d + 0.1, vol: v * 0.45, attack: 0.04, vibrato: f * 0.008 })
    hiss(c, o, t, { from: f * 2, q: 6, dur: d, vol: v * 0.07, attack: 0.04 })
  },
  pluck: (c: AudioContext, o: GainNode, t: number, f: number, d: number, v: number) => {
    tone(c, o, t, { type: 'sawtooth', from: f, dur: d * 0.45, vol: v * 0.14 })
    tone(c, o, t, { type: 'triangle', from: f, dur: d + 0.1, vol: v * 0.46 })
  },
  bass: (c: AudioContext, o: GainNode, t: number, f: number, d: number, v: number) => {
    tone(c, o, t, { type: 'triangle', from: f, dur: d + 0.1, vol: v * 0.8 })
    tone(c, o, t, { from: f * 2, dur: d * 0.45, vol: v * 0.18 })
  },
  brass: (c: AudioContext, o: GainNode, t: number, f: number, d: number, v: number) =>
    horn(c, o, t, f, d, v * 0.4),
}

export type VoiceName = keyof typeof VOICES

export function note(
  pitch: number | string,
  { ms = 280, type = 'bell' as VoiceName, vol = 0.45, delay = 0 } = {},
) {
  if (vol <= 0 || muted) return
  lastSfxAt = performance.now()
  synth((c, o, t) => VOICES[type](c, o, t + delay / 1000, freq(pitch), ms / 1000, vol))
}

const PENTATONIC = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6']

/** Plays a cheerful ascending pentatonic note for step/counting progress. */
export function playScale(step: number, type: VoiceName = 'marimba', vol = 0.46) {
  note(PENTATONIC[((step % PENTATONIC.length) + PENTATONIC.length) % PENTATONIC.length], {
    type,
    vol,
    ms: 260,
  })
}

/** Celebratory win fanfare layered cleanly over win sound. */
export function playFanfare() {
  ;['C5', 'E5', 'G5', 'C6'].forEach((n, i) => note(n, { delay: i * 95, type: 'bell', vol: 0.34, ms: 340 }))
}
