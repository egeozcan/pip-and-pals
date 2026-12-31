import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type PointerEvent,
  type KeyboardEvent,
} from 'react'
import { Check, Crosshair } from 'lucide-react'
import { Art, Backdrop, sfx } from '../../kit'

export const seq = (n: number) => Array.from({ length: n }, (_, i) => i)
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
export const at = (x: number, y: number, w?: number, h = w): CSSProperties => ({
  left: x + '%',
  top: y + '%',
  width: w ? w + '%' : undefined,
  height: h ? h + '%' : undefined,
})
export const pos = (x: number, y: number, w: number, h = w): CSSProperties => ({
  ...at(x, y, w, h),
  position: 'absolute',
  translate: '-50% -50%',
})
export const pals = [
  'koala',
  'rabbit-face',
  'tiger-face',
  'panda',
  'fox',
  'bear',
  'cat-face',
  'dog-face',
  'frog',
]
export const dyes = ['#f66164', '#ffc02b', '#1cbcae', '#8d65d9', '#529af5', '#ef78ab']
type Contents = { children: ReactNode }
export function Scene({ id, children }: Contents & { id: string }) {
  return (
    <div className={'hb-scene hb-' + id}>
      <Backdrop id={id} />
      <div className="hb-stage">{children}</div>
    </div>
  )
}
export function Hand({ later = false }: { later?: boolean }) {
  return (
    <span className={'hb-hand' + (later ? ' hb-later' : '')} aria-hidden>
      <Art name="backhand-index-pointing-up" />
    </span>
  )
}
export function Tick() {
  return (
    <span className="hb-tick">
      <Check strokeWidth={4} />
    </span>
  )
}
export function Dock({ children, y = 88 }: Contents & { y?: number }) {
  return (
    <div className="hb-dock" style={{ top: y + '%' }}>
      {children}
    </div>
  )
}
type KeyProps = {
  name: string
  act: () => void
  hint?: boolean
  selected?: boolean
  disabled?: boolean
  later?: boolean
  invite?: boolean
  go?: boolean
  children?: ReactNode
}
export function Tile({ name, act, hint, selected, disabled, later, invite, go, children }: KeyProps) {
  return (
    <button
      className={'hb-tile' + (go ? ' hb-go' : '') + (invite ? ' hb-invite' : '')}
      aria-label={name}
      onClick={() => {
        if (go) sfx('yay', { vol: 0.78 })
        act()
      }}
      disabled={disabled}
      aria-pressed={selected}
    >
      {children ?? <Check />}
      {selected && <Tick />}
      {hint && !disabled && <Hand later={later} />}
    </button>
  )
}
export function Face({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke="none" fill="#382943">
      {[-1, 1].map((d) => (
        <g key={d}>
          <g className="char-blink">
            <ellipse cx={d * 10} rx="3.1" ry="4" />
            <circle cx={d * 10 - 0.8} cy="-1.6" r="1.25" fill="white" />
          </g>
          <ellipse cx={d * 14} cy="5" rx="4" ry="2.4" fill="#f78078" />
        </g>
      ))}
      <path d="M-4 3 Q0 10 4 3" fill="none" stroke="#382943" strokeLinecap="round" strokeWidth="2" />
    </g>
  )
}
export function useDelay() {
  const timer = useRef<number>(undefined)
  const [busy, set] = useState(false)
  useEffect(() => () => clearTimeout(timer.current), [])
  function run(ms: number, end: () => void, stillMs = 30) {
    if (timer.current !== undefined) return
    set(true)
    timer.current = window.setTimeout(
      () => {
        timer.current = undefined
        set(false)
        end()
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? stillMs : ms,
    )
  }
  return { busy, run }
}
export type Point = { x: number; y: number }
export function point(e: PointerEvent<HTMLButtonElement>) {
  const b = e.currentTarget.getBoundingClientRect()
  return { x: (100 * (e.clientX - b.x)) / b.width, y: (100 * (e.clientY - b.y)) / b.height }
}
export function StampPad({
  name,
  style,
  children,
  stamp,
  snap,
  cls = '',
}: Contents & {
  name: string
  style: CSSProperties
  stamp: (p: Point) => void
  snap: (p: Point) => Point
  cls?: string
}) {
  const [aim, move] = useState({ x: 50, y: 50 })
  function steer(e: KeyboardEvent) {
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    move(
      snap({
        x: aim.x + (e.key === 'ArrowLeft' ? -7 : e.key === 'ArrowRight' ? 7 : 0),
        y: aim.y + (e.key === 'ArrowUp' ? -7 : e.key === 'ArrowDown' ? 7 : 0),
      }),
    )
  }
  return (
    <button
      className={'hb-pad ' + cls}
      aria-label={name}
      style={style}
      onKeyDown={steer}
      onPointerDown={(e) => {
        if (e.isPrimary && e.button === 0) {
          const p = snap(point(e))
          move(p)
          sfx('pop', { pitch: 0.94 + Math.random() * 0.18, vol: 0.7 })
          stamp(p)
        }
      }}
      onClick={(e) => {
        if (!e.detail) {
          sfx('pop', { pitch: 1.02, vol: 0.7 })
          stamp(snap(aim))
        }
      }}
    >
      {children}
      <span className="aim-cursor hb-aim" style={pos(aim.x, aim.y, 16)}>
        <Crosshair />
      </span>
    </button>
  )
}
