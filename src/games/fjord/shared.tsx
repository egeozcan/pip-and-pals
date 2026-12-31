import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { Check, Crosshair, Heart, Moon, Plus, Flower, Star, Triangle } from 'lucide-react'
import { Art, Backdrop, sfx } from '../../kit'

export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const at = (x: number, y: number, size?: number): CSSProperties => ({
  left: x + '%',
  top: y + '%',
  ...(size ? { width: size + 'cqmin', height: size + 'cqmin' } : {}),
})
export const pals = ['panda', 'rabbit-face', 'dog-face', 'bear', 'fox', 'koala', 'mouse-face', 'penguin', 'tiger-face']

export function Scene({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className={'fj-scene fj-' + id}>
      <Backdrop id={id} />
      <div className="fj-stage">{children}</div>
    </div>
  )
}

export function Hand({ later = false, left = false }: { later?: boolean; left?: boolean }) {
  return (
    <span aria-hidden className={'fj-hand' + (later ? ' fj-later' : '') + (left ? ' fj-left' : '')}>
      <Art name="backhand-index-pointing-up" />
    </span>
  )
}

export function Tick() {
  return (
    <span className="fj-tick">
      <Check strokeWidth={4} />
    </span>
  )
}

export const colors = ['#ea4180', '#2587dd', '#ee6724', '#9e55d5', '#07957f', '#cd3860']
export function Mark({ i }: { i: number }) {
  const Icon = [Flower, Heart, Star, Moon, Triangle, Plus][i % 6]
  return (
    <Icon
      className="fj-mark"
      fill={i % 6 === 5 ? 'none' : colors[i % 6]}
      stroke={i % 6 === 5 ? colors[5] : '#4b294f'}
      strokeWidth={i % 6 === 5 ? 6 : 1.75}
    />
  )
}

export function Face({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#312938">
      {[-1, 1].map(side => (
        <g key={side}>
          <g className="char-blink">
            <ellipse cx={10 * side} cy="0" rx="3.3" ry="4.3" />
            <circle cx={10 * side - 1} cy="-1.7" r="1.5" fill="#fff" />
          </g>
          <ellipse cx={14 * side} cy="5.5" rx="3.6" ry="2.1" fill="#fe8172" />
        </g>
      ))}
      <path d="M-4 3Q0 10 4 3" fill="none" stroke="#432638" strokeWidth="2" strokeLinecap="round" />
    </g>
  )
}

export function Sparkles() {
  useEffect(() => {
    sfx('sparkle', { vol: 0.6 })
  }, [])
  return (
    <span aria-hidden className="fj-sparkles">
      {range(9).map(i => (
        <i key={i} style={{ rotate: 40 * i + 'deg' }} />
      ))}
    </span>
  )
}

export function reduced() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches
}
// Only one animated transaction can run at a time. Cancel it on replay or exit.
export function useAction() {
  const [busy, setBusy] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  function run(ms: number, done: () => void, stillMs = 35) {
    if (timer.current !== undefined) return
    setBusy(true)
    timer.current = window.setTimeout(
      () => {
        timer.current = undefined
        setBusy(false)
        done()
      },
      reduced() ? stillMs : ms,
    )
  }
  return { busy, run }
}

export type Point = { x: number; y: number }
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max))
export function point(e: PointerEvent<HTMLButtonElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  return { x: ((e.clientX - r.left) * 100) / r.width, y: ((e.clientY - r.top) * 100) / r.height }
}

export function useAim(start: Point) {
  const [cursor, move] = useState(start)
  function steer(e: KeyboardEvent) {
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    const { key } = e
    move(p => ({
      x: clamp(p.x + (key === 'ArrowLeft' ? -5 : key === 'ArrowRight' ? 5 : 0), 3, 97),
      y: clamp(p.y + (key === 'ArrowUp' ? -5 : key === 'ArrowDown' ? 5 : 0), 3, 97),
    }))
  }
  const aim = (
    <span className="fj-at fj-aim aim-cursor" style={at(cursor.x, cursor.y, 11)}>
      <Crosshair />
    </span>
  )
  return { cursor, move, steer, aim }
}
