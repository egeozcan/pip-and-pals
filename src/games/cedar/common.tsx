import { Check, Hand, Undo2 } from 'lucide-react'
import { useState, type MouseEvent, type KeyboardEvent, type ReactNode } from 'react'
import { Backdrop, Done, sfx } from '../../kit'

export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const at = (x: number, y: number) => ({ left: x + '%', top: y + '%' })

export function Stage({ id, children }: { id: string, children: ReactNode }) {
  return <div className={'ce-stage ce-' + id}>
    <Backdrop id={id} />
    {children}
  </div>
}

export function Hint({ delay = 0 }: { delay?: number }) {
  return <span aria-hidden="true" className="ce-hint" style={{ animationDelay: delay + 's' }}>
    <Hand color="#683e33" fill="#ffdfa1" strokeWidth="2.2" />
  </span>
}

export function Tick() {
  return <span className="ce-tick" aria-hidden="true"><Check strokeWidth={4} /></span>
}

export function Announce({ children }: { children: ReactNode }) {
  return <span className="ce-announce" role="status" aria-atomic="true">{children}</span>
}

type FinishProps = { undo: () => void, empty: boolean, finish: () => void, ready: boolean, children: ReactNode }
export function Tools({ undo, empty, finish, ready, children }: FinishProps) {
  return <div className="ce-tools">
    <button className="ce-tile ce-undo" aria-label="Undo" onClick={() => { sfx('undo', { vol: 0.7 }); undo() }} disabled={empty}>
      <Undo2 strokeWidth={3} />
    </button>
    {children}
    <span className="ce-done">
      <Done onClick={finish} disabled={!ready} />
      {ready && <Hint delay={4} />}
    </span>
  </div>
}

export type Point = { x: number, y: number }

export function useStamp(place: (point: Point) => void, fit: (p: Point) => Point = p => p) {
  const [position, setCursor] = useState({ x: 50, y: 50 })
  const cursor = fit(position)
  function onClick(event: MouseEvent<HTMLButtonElement>) {
    sfx('pop', { pitch: 0.96 + Math.random() * 0.16, vol: 0.68 })
    if (!event.detail) return place(cursor)
    const box = event.currentTarget.getBoundingClientRect()
    const point = fit({ x: (event.clientX - box.x) / box.width * 100, y: (event.clientY - box.y) / box.height * 100 })
    setCursor(point)
    place(point)
  }
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    const vector = arrows[event.key]
    if (!vector) return
    event.preventDefault()
    const move = (coord: number, step: number) => Math.min(95, Math.max(5, coord + step * 6))
    setCursor(fit({ x: move(cursor.x, vector[0]), y: move(cursor.y, vector[1]) }))
  }
  return { cursor, onClick, onKeyDown }
}
