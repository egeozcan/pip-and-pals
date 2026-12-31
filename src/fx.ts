// Lightweight full-viewport canvas particle effects (sparkles, rings, puffs, hearts, confetti).
// Runs rAF only while particles are alive and respects prefers-reduced-motion.

type Shape = 'star' | 'puff' | 'dot' | 'ring' | 'paper' | 'heart'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  g: number
  drag: number
  r: number
  rot: number
  spin: number
  color: string
  shape: Shape
  age: number
  life: number
  fade?: 'late'
}

const BRIGHT = ['#FFC83D', '#FF5F5D', '#1FB9C4', '#9B84F8', '#52C478', '#FF8A3C', '#FFFFFF']

type Listener = (particles: Particle[]) => void
const listeners = new Set<Listener>()

function emit(list: Particle[]) {
  if (!listeners.size) return
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const batch = reduced ? list.slice(0, Math.max(1, Math.ceil(list.length / 4))) : list
  for (const fn of listeners) fn(batch)
}

function make(p: Partial<Particle> & { x: number; y: number; r: number; color: string; shape: Shape; life: number }): Particle {
  return {
    vx: 0,
    vy: 0,
    g: 0,
    drag: 0,
    rot: Math.random() * Math.PI * 2,
    spin: 0,
    age: 0,
    ...p,
  }
}

export const fx = {
  subscribe(fn: Listener) {
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  },

  sparkle(x: number, y: number, { color, n = 10, scale = 1 }: { color?: string; n?: number; scale?: number } = {}) {
    emit(
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.5
        const v = (95 + Math.random() * 165) * scale
        return make({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 25 * scale,
          g: 220,
          drag: 1.8,
          r: (6 + Math.random() * 7) * scale,
          shape: 'star',
          color: color || BRIGHT[i % BRIGHT.length],
          life: 520 + Math.random() * 340,
          spin: (Math.random() - 0.5) * 7,
        })
      }),
    )
  },

  puff(x: number, y: number, { color = '#FFFFFF', n = 7, scale = 1 }: { color?: string; n?: number; scale?: number } = {}) {
    emit(
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + Math.random()
        const v = (36 + Math.random() * 72) * scale
        return make({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 22 * scale,
          drag: 2.6,
          r: (9 + Math.random() * 9) * scale,
          shape: 'puff',
          color,
          life: 400 + Math.random() * 260,
        })
      }),
    )
  },

  ring(x: number, y: number, { color = '#FFC83D', r = 46 }: { color?: string; r?: number } = {}) {
    emit([make({ x, y, r, shape: 'ring', color, life: 420 })])
  },

  hearts(x: number, y: number, n = 5) {
    emit(
      Array.from({ length: n }, (_, i) => {
        const spread = (i - (n - 1) / 2) * 34
        return make({
          x: x + spread * 0.25,
          y,
          vx: spread + (Math.random() - 0.5) * 30,
          vy: -(90 + Math.random() * 65),
          g: 50,
          drag: 0.9,
          r: 8 + Math.random() * 5,
          shape: 'heart',
          color: i % 2 ? '#FF5F5D' : '#F68CB8',
          life: 760 + Math.random() * 260,
          rot: (Math.random() - 0.5) * 0.5,
          spin: (Math.random() - 0.5) * 1.4,
        })
      }),
    )
  },

  confetti() {
    if (typeof window === 'undefined') return
    const w = window.innerWidth
    emit(
      Array.from({ length: 105 }, (_, i) =>
        make({
          x: Math.random() * w,
          y: -24 - Math.random() * 140,
          vx: (Math.random() - 0.5) * 140,
          vy: 120 + Math.random() * 210,
          g: 210,
          drag: 0.35,
          r: 6 + Math.random() * 6,
          shape: i % 5 === 0 ? 'star' : i % 3 ? 'paper' : 'dot',
          color: BRIGHT[i % BRIGHT.length],
          life: 2400 + Math.random() * 1500,
          age: -Math.random() * 750,
          spin: (Math.random() - 0.5) * 11,
          fade: 'late',
        }),
      ),
    )
  },
}

export type { Particle }
