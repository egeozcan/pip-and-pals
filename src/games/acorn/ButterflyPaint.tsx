import { Circle, Flower2, Heart, Moon, Star } from 'lucide-react'
import { useId, useRef, useState, type PointerEvent } from 'react'
import { Done, type GameProps } from '../../kit'
import { HintHand, Meadow, Sticker, Undo } from './common'

const palette = [
  ['#ee4f75', '#367ada', '#ffb629', '#8d58d8', '#099e89'],
  ['#6445ca', '#0facbf', '#eb5070', '#3c9559', '#f9812e'],
  ['#0476af', '#ed7ac1', '#ec6129', '#36afa2', '#a765d0'],
]
const names = [
  ['Pink', 'Blue', 'Yellow', 'Purple', 'Teal'],
  ['Purple', 'Turquoise', 'Pink', 'Green', 'Orange'],
  ['Blue', 'Pink', 'Orange', 'Teal', 'Purple'],
]
const shapes = ['heart', 'moon', 'star', 'flower', 'circle']
const marks = [Heart, Moon, Star, Flower2, Circle]
const wing = 'M304 178C352 71 516 -2 557 47C606 104 544 199 471 214C554 272 480 373 401 336Q321 300 304 235Z'
const spots = [[427, 135], [380, 172], [493, 105], [420, 270], [477, 155], [388, 232]]
type Stroke = { color: string, d: string, x: number, y: number, mark?: number }

export function ButterflyPaint({ round, win }: GameProps) {
  const shape = useRef<SVGPathElement>(null)
  const clip = useId()
  const [ink, setInk] = useState<Stroke[]>([])
  const [swatch, select] = useState(0)
  const [stamp, setStamp] = useState(false)
  const [cursor, move] = useState(0)
  const [flutter, finish] = useState(false)
  const [tip, nudge] = useState(0)
  const current = useRef<number | null>(null)
  const colors = palette[round % 3]

  function paint(x: number, y: number, start: boolean) {
    // Fold the drawing coordinates once, then reflect the entire painted wing.
    const point = [300 + Math.abs(x - 300), y]
    const line = point.map(Math.round).join(' ')
    if (start) {
      if (point[0] < 328 || Math.hypot(point[0] - 300, y - 153) < 45 || !shape.current?.isPointInFill(new DOMPoint(...point))) {
        nudge(v => v + 1)
        return false
      }
      setInk(old => [...old, { color: colors[swatch], d: 'M' + line + 'l.1 0',
        x: point[0], y, mark: stamp ? swatch : undefined }])
      nudge(0)
    } else {
      setInk(old => {
        if (!old.length) return old
        const last = old[old.length - 1]
        if (last.mark !== undefined) return old
        return [...old.slice(0, -1), { ...last, d: last.d + 'L' + line }]
      })
    }
    return true
  }
  function draw(event: PointerEvent<HTMLButtonElement>, start: boolean) {
    if (flutter || (!start && current.current !== event.pointerId) || (start && current.current !== null)) return
    const box = event.currentTarget.getBoundingClientRect()
    if (paint((event.clientX - box.left) * 600 / box.width, (event.clientY - box.top) * 360 / box.height, start) && start) {
      event.currentTarget.setPointerCapture(event.pointerId)
      current.current = event.pointerId
    }
  }

  return <div className="ac-stage ac-paint">
    <Meadow />
    <button className={'ac-paint-board' + (flutter ? ' ac-flutter' : '')} aria-label="Paint wings" disabled={flutter}
      onPointerDown={e => draw(e, true)} onPointerMove={e => draw(e, false)}
      onLostPointerCapture={e => { if (current.current === e.pointerId) current.current = null }}
      onClick={e => { if (e.detail === 0) paint(spots[cursor][0], spots[cursor][1], true) }}
      onKeyDown={e => {
        if (!e.key.startsWith('Arrow')) return
        e.preventDefault()
        move((cursor + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1) + spots.length) % spots.length)
      }}>
      <svg viewBox="0 0 600 360" width="100%" aria-hidden="true">
        <defs><clipPath id={clip}><path ref={shape} d={wing} /></clipPath></defs>
        {[false, true].map(reflect => <g key={String(reflect)} transform={reflect ? 'translate(600 0) scale(-1 1)' : undefined}>
          <path d={wing} fill={['#fff9de', '#fbe7fe', '#e3fffd'][round % 3]} stroke="#6d497d" strokeWidth={11} />
          <g clipPath={'url(#' + clip + ')'}>
            {!flutter && [0, 1, 2].map(i => {
              const [x, y] = spots[(i * 2 + round) % spots.length]
              return <circle key={i} cx={x} cy={y} r={29} stroke="#ba96cb" fill="white" strokeWidth="4" strokeDasharray="9 6" />
            })}
            {ink.map(({ color, d, x, y, mark }, i) => {
              if (mark === undefined) return <path key={i} d={d} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth="27" />
              const Mark = marks[mark]
              return <Mark key={i} x={x - 30} y={y - 30} size={60} fill={color} stroke="white" strokeWidth={1.6} />
            })}
            {!flutter && (!ink.length || tip > 0) && <circle key={tip} cx={427} cy={135} r={19} fill={colors[swatch]} className="ac-sample" />}
            <circle className="ac-cursor aim-cursor" cx={spots[cursor][0]} cy={spots[cursor][1]} r={21} fill="none" stroke="#283759" strokeWidth="6" />
          </g>
        </g>)}
        <g stroke="#634170" strokeWidth="7" strokeLinecap="round" fill="none">
          <path d="M296 152Q282 58 256 73M304 152Q318 58 344 73" />
          <circle cx="255" cy="73" r="8" fill="#fd9c60" />
          <circle cx="345" cy="73" r="8" fill="#fd9c60" />
          <ellipse cx="300" cy="216" rx="26" ry="81" fill="#a589d3" />
          <path d="M277 215h46M278 240h44M284 265h32" />
          <circle cx="300" cy="153" r="41" fill="#d8bcfa" />
          <path d="M284 147v4M316 147v4M292 165Q300 175 308 165" />
        </g>
      </svg>
      {!flutter && (!ink.length || tip > 0) && <span className="ac-paint-help"><HintHand /></span>}
    </button>
    {flutter && [8, 24, 76, 91].map((x, i) => <Sticker key={x} x={x} y={i % 2 ? 52 : 18} width={8} effect="ac-hop" name={['blossom', 'cherry-blossom', 'hibiscus'][round % 3]} />)}
    <div className="ac-action-row ac-palette">
      {marks.map((Mark, i) => <button key={i} className="ac-tile" disabled={flutter} aria-label={names[round % 3][i] + ' ' + shapes[i]}
        aria-pressed={i === swatch} onClick={() => select(i)} style={{ backgroundColor: colors[i] }}>
        <Mark color="#fff" strokeWidth="3" />
      </button>)}
    </div>
    <div className="ac-action-row">
      <Undo disabled={flutter || !ink.length} onClick={() => setInk(ink.slice(0, -1))} />
      <button className="ac-tile ac-tool" aria-pressed={!stamp} aria-label="Brush" onClick={() => setStamp(false)}>
        <Sticker x={50} y={50} width={78} name="paintbrush"/>
      </button>
      <button className="ac-tile ac-tool" aria-pressed={stamp} aria-label="Stamp shape" onClick={() => setStamp(true)}>
        {marks.map((Mark, i) => i === swatch && <Mark key={i} size="68%" color={colors[i]} fill={colors[i]} />)}
      </button>
      <Done disabled={flutter || !ink.length} onClick={() => { finish(true); win() }} />
    </div>
  </div>
}
