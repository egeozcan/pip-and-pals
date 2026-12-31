import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Check, Undo2 } from 'lucide-react'
import { Art, Backdrop, sfx } from '../../kit'

export const seq = (n: number) => Array.from({ length: n }, (_, i) => i)
export const midway = (i: number, n: number, step: number) => 50 + (i - (n - 1) / 2) * step
export const palette = ['#fa7078', '#4bcbb6', '#ffbe38', '#9b84f8', '#55b8ee', '#ff8a45']
export const ink = '#412b47'
export const dark = '#8b452f'
export const flip = 'translate(100 0) scale(-1 1)'
export const at = (x: number, y: number, w: number, h = w): CSSProperties => ({
  left: x + '%',
  top: y + '%',
  width: w + '%',
  height: h + '%',
})

export function Stage({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className={'gr-scene gr-' + id}>
      <Backdrop id={id} />
      <div className="gr-stage">{children}</div>
    </div>
  )
}

type Spot = {
  x: number
  y: number
  w: number
  h?: number
  c?: string
  style?: CSSProperties
  children?: ReactNode
}
export function At({ x, y, w, h, c = '', style, children }: Spot) {
  return (
    <span aria-hidden className={'gr-at ' + c} style={{ ...at(x, y, w, h), ...style }}>
      {children}
    </span>
  )
}
export function Piece({ name, ...spot }: Spot & { name: string }) {
  return (
    <At {...spot}>
      <Art name={name} />
    </At>
  )
}

type Tap = Omit<Spot, 'w'> & {
  w?: number
  label: string
  act?: () => void
  on?: boolean
  bare?: boolean
  go?: boolean
  hand?: boolean
  later?: boolean
}
export function B({ x, y, w = 18, h, c = '', style, children, label, act, on, bare, go, hand, later }: Tap) {
  return (
    <button
      aria-label={label}
      aria-pressed={on}
      onClick={
        act
          ? () => {
              if (go) sfx('yay', { vol: 0.78 })
              act()
            }
          : undefined
      }
      disabled={!act}
      className={'gr-at ' + (bare ? '' : 'gr-btn ') + (go ? 'gr-go ' : '') + c}
      style={{ ...at(x, y, w, h), ...style }}
    >
      {children}
      {on && <Tick />}
      {hand && (
        <span aria-hidden className={'gr-hand' + (x > 75 ? ' gr-left' : '') + (later ? ' gr-delay' : '')}>
          <Art name="backhand-index-pointing-up" />
        </span>
      )}
    </button>
  )
}
export function Tick() {
  return (
    <span className="gr-tick" aria-hidden>
      <Check strokeWidth={4} />
    </span>
  )
}
export function Undo({ x = 11, y = 88, act, label = 'Undo' }: Partial<Tap>) {
  return (
    <B
      {...{ x, y, label }}
      act={
        act
          ? () => {
              sfx('undo', { vol: 0.7 })
              act()
            }
          : undefined
      }
    >
      <Undo2 />
    </B>
  )
}
export function Finish({
  win,
  x = 89,
  y = 88,
  label = 'Finish',
  later,
  children,
}: {
  win: () => void
  x?: number
  y?: number
  label?: string
  later?: boolean
  children?: ReactNode
}) {
  return (
    <B go hand later={later} x={x} y={y} label={label} act={win}>
      {children || <Check />}
      {children && <Tick />}
    </B>
  )
}
export function useSteps<T>(initial: T) {
  const [steps, set] = useState<T[]>([initial])
  return {
    value: steps[steps.length - 1],
    add: (item: T) => set((old) => [...old, item]),
    undo: steps.length > 1 ? () => set((old) => old.slice(0, -1)) : undefined,
    reset: (item: T) => set([item]),
  }
}

export function Svg({
  children,
  view = '0 0 100 100',
  stretch = false,
  c = '',
}: {
  children: ReactNode
  view?: string
  stretch?: boolean
  c?: string
}) {
  return (
    <svg
      aria-hidden
      className={'gr-svg ' + c}
      viewBox={view}
      preserveAspectRatio={stretch ? 'none' : 'xMidYMid meet'}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {children}
    </svg>
  )
}

export function Eyes({
  x = 50,
  y = 50,
  gap = 16,
  sleep = false,
  wink = 0,
  k = 1,
}: {
  x?: number
  y?: number
  gap?: number
  sleep?: boolean
  wink?: number
  k?: number
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'} fill={ink}>
      {[-1, 1].map((side) => (
        <g key={side} transform={'translate(' + side * gap + ' 0)'}>
          <ellipse cx={side * 6} cy="9" rx="8" ry="5" fill="#ff7a86" opacity=".8" />
          {sleep || wink === side ? (
            <path d="M-6 0q6 8 12 0" fill="none" stroke={ink} strokeWidth="3.5" />
          ) : (
            <g className="char-blink">
              <ellipse rx="6.3" ry="8.5" />
              <circle cx="-2" cy="-3.3" r="2.7" fill="white" />
              <circle cx="2.3" cy="3" r="1.3" fill="#ffdae5" />
            </g>
          )}
        </g>
      ))}
    </g>
  )
}
export function Smile({ y = 61 }: { y?: number }) {
  return (
    <g transform={'translate(50 ' + y + ')'}>
      <path d="M-10 0Q0 3 10 0C11 15-11 15-10 0" fill={ink} stroke={ink} strokeWidth="2" />
      <path d="M-6 7Q0 3 6 7Q0 14-6 7" fill="#ff6a8a" />
    </g>
  )
}
export function Spark({ color = '#ffc13a' }: { color?: string }) {
  useEffect(() => {
    sfx('sparkle', { vol: 0.58 })
  }, [])
  return (
    <span aria-hidden className="gr-spark">
      {seq(10).map((i) => (
        <i key={i} style={{ rotate: i * 36 + 'deg', background: i % 2 ? color : 'white' }} />
      ))}
    </span>
  )
}
