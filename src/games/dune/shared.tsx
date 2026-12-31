import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Art, Backdrop, sfx } from '../../kit'

type BoardProps = { id: string; children: ReactNode; className?: string }

export function Stage({ id, children, className = '' }: BoardProps) {
  return (
    <div className={'du-scene du-' + id}>
      <Backdrop id={id} />
      <div className={'du-stage ' + className}>{children}</div>
    </div>
  )
}

// Positions are measured to the centre of a toy in percent of its stage.
export function at(x: number, y: number, size?: number): CSSProperties {
  return { left: x + '%', top: y + '%', ...(size ? { width: size + 'cqmin', height: size + 'cqmin' } : {}) }
}

export function Hand({ left = false }: { left?: boolean }) {
  return <span aria-hidden className={'du-hand' + (left ? ' du-left' : '')}><Art name="backhand-index-pointing-up" /></span>
}

export function Burst({ color = '#ffcb36' }: { color?: string }) {
  useEffect(() => {
    sfx('sparkle', { vol: 0.6 })
  }, [])
  return <span className="du-burst" aria-hidden>{Array.from({ length: 10 }, (_, n) =>
    <i key={n} style={{ rotate: n * 36 + 'deg', background: n % 2 ? 'white' : color }} />)}</span>
}

export function Face({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="#243150">
      {[-1, 1].map(side => <g key={side}>
        <g className="char-blink">
          <ellipse cx={side * 10} cy="0" rx="3.1" ry="4.3" />
          <circle cx={side * 10 - 1} cy="-1.7" r="1.25" fill="white" />
        </g>
        <ellipse cx={side * 15} cy="5" rx="4" ry="2.3" fill="#ff827f" />
      </g>)}
      <path d="M-4 4 Q0 10 4 4" stroke="#243150" strokeLinecap="round" strokeWidth="2.2" fill="none" />
    </g>
  )
}

export const pals = ['panda', 'koala', 'dog-face', 'rabbit-face', 'tiger-face', 'fox', 'bear', 'mouse-face', 'penguin']

// Keep hints available in reduced motion without relying on animation delays.
export function useIdleHint(step: string) {
  const [shown, show] = useState('')
  useEffect(() => {
    show('')
    const timer = window.setTimeout(() => show(step), 4200)
    return () => window.clearTimeout(timer)
  }, [step])
  return shown === step
}

// Let physical actions finish before moving to the next state. No input
// deadline, and unmounting on Home, Restart or Next cancels every callback.
export function useMotion() {
  const timers = useRef(new Set<number>())
  useEffect(() => {
    const active = timers.current
    return () => active.forEach(timer => window.clearTimeout(timer))
  }, [])
  return (ms: number, finish: () => void) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const id = window.setTimeout(() => {
      timers.current.delete(id)
      finish()
    }, reduced ? 35 : ms)
    timers.current.add(id)
  }
}
