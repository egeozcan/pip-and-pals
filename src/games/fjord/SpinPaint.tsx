import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import { ArrowLeft, Check, RotateCcw, RotateCw, Undo2 } from 'lucide-react'
import { type GameProps, sfx } from '../../kit'
import { at, clamp, colors, Hand, Mark, point, range, Scene, Sparkles, Tick, useAim, type Point } from './shared'
import './paint.css'

type Pour = { paint: number; points: Point[]; end: number }
const center = { x: 50, y: 50 }
const paints = ['pink', 'blue', 'orange', 'purple', 'green', 'berry red']
const lines = ['solid', 'dots', 'dashes']
const shapes = ['flower', 'heart', 'star', 'moon']
function onBand(p: Point) {
  const d = Math.hypot(p.x - 50, p.y - 50)
  const k = clamp(d, 17, 38) / (d || 1)
  return d ? { x: 50 + (p.x - 50) * k, y: 50 + (p.y - 50) * k } : { x: 75, y: 50 }
}
function spin(p: Point, degrees: number) {
  const a = (degrees * Math.PI) / 180
  return { x: 50 + (p.x - 50) * Math.cos(a) - (p.y - 50) * Math.sin(a), y: 50 + (p.x - 50) * Math.sin(a) + (p.y - 50) * Math.cos(a) }
}
function Streak({ pour, round }: { pour: Pour; round: number }) {
  const color = colors[(round * 2 + pour.paint) % 6]
  const points = pour.points.map(p => p.x + ',' + p.y).join(' ')
  const mode = (pour.paint + round) % 3
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={['none', '.15 7', '5 6'][mode]}>
      <polyline points={points} stroke={color} strokeWidth={mode === 1 ? 6.6 : 5} />
      <polyline points={points} stroke="white" opacity=".5" strokeWidth="1.3" transform="translate(-.6 -.7)" />
    </g>
  )
}
export function SpinPaint({ round, win }: GameProps) {
  const [history, save] = useState<Pour[]>([])
  const [draft, draw] = useState<Pour>()
  const [paint, pick] = useState(0)
  const [direction, reverse] = useState(1)
  const [copies, repeat] = useState(1)
  const patternId = useId()
  const angleOf = (i: number) => i * 360 / copies
  const [testing, test] = useState(false)
  const [top, launch] = useState<number>()
  const active = useRef<Pour | undefined>(undefined)
  const drawingId = useRef<number | undefined>(undefined)
  const tip = useRef(center)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => clearInterval(timer.current), [])
  const { cursor, move, steer } = useAim({ x: 76, y: 50 })
  const angle = history.at(-1)?.end ?? 0
  const turn = [90, 180, 270][round % 3]
  function add(p: Pour, steps: number) {
    for (let i = 0; i < steps; i++) {
      p.end += direction * 3
      p.points.push(spin(tip.current, -p.end))
    }
  }
  function finish(p: Pour) {
    clearInterval(timer.current)
    if (p.points.length < 14) add(p, turn / 3)
    sfx('sparkle', { vol: 0.55, pitch: 0.95 + (history.length % 5) * 0.08 })
    save([...history, p])
    active.current = undefined
    drawingId.current = undefined
    draw(undefined)
  }
  function pour(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || testing || (e.type === 'pointerdown' && e.button !== 0)) return
    if (drawingId.current !== undefined && drawingId.current !== e.pointerId) return
    const here = point(e)
    tip.current = onBand(here)
    if (e.type === 'pointerdown') {
      sfx('whoosh', { vol: 0.55, pitch: 0.95 + paint * 0.08 })
      drawingId.current = e.pointerId
      e.currentTarget.setPointerCapture(e.pointerId)
      move({ x: clamp(here.x, 5, 95), y: clamp(here.y, 5, 95) })
      const fresh = { paint, points: [spin(tip.current, -angle)], end: angle }
      active.current = fresh
      timer.current = window.setInterval(() => {
        if (fresh.points.length >= 2500) return
        add(fresh, 2)
        draw({ ...fresh })
      }, 26)
      draw(fresh)
    } else if (active.current && e.currentTarget.hasPointerCapture(e.pointerId)) {
      add(active.current, 1)
      if (e.type === 'pointerup') finish(active.current)
      else draw({ ...active.current })
    }
  }
  function cancel(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerId !== drawingId.current) return
    drawingId.current = undefined
    clearInterval(timer.current)
    active.current = undefined
    draw(undefined)
  }
  const aim = onBand(cursor)
  const marks = top === undefined ? [] : range(8)
  const example = range(16).map(i => spin({ x: 50, y: 21 }, (-direction * i * turn) / 15))
  const plate = (
    <svg viewBox="0 0 100 100" aria-hidden className="fj-shade" style={{ animationDirection: direction > 0 ? 'normal' : 'reverse' }}>
      <g className={!draft ? 'fj-painted' : ''} style={{ rotate: (draft?.end ?? angle) + 'deg', transformOrigin: '50% 50%' }}>
        <circle cx="50" cy="50" r="48" stroke="#61355a" strokeWidth="2" fill={['#15a493', '#ef9953', '#8e6dd2'][round % 3]} />
        <circle cx="50" cy="50" r="45" stroke="#ffe997" strokeDasharray="1 5" strokeLinecap="round" strokeWidth="2.5" fill="none" />
        <circle cx="50" cy="50" r="42" stroke="#5b3769" strokeWidth=".8" fill={['#fff9db', '#ffedf8', '#ecfffe'][round % 3]} />
        <g id={patternId}>
          {history.map((p, i) => (
            <Streak key={i} pour={p} round={round} />
          ))}
          {draft && <Streak pour={draft} round={round} />}
        </g>
        {range(copies).slice(1).map(i => (
          <use key={i} href={'#' + patternId} transform={`rotate(${angleOf(i)} 50 50)`} />
        ))}
      </g>
      {!draft && !history.length && range(copies).map(i => (
        <polyline
          key={i}
          transform={`rotate(${angleOf(i)} 50 50)`}
          points={example.map(p => p.x + ',' + p.y).join(' ')}
          fill="none"
          stroke={colors[(round * 2 + paint) % 6]}
          strokeDasharray="2 5"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
      <circle cx="50" cy="50" r="7" fill="#fdce58" stroke="#af703d" strokeWidth="2" />
      <circle cx="49" cy="48" r="3" fill="#ffffbf" />
    </svg>
  )
  return (
    <Scene id="spin-paint">
      {!testing ? (
        <>
          <button className="fj-at fj-tile" style={at(11, 25)} disabled={!!draft} aria-label="Reverse wheel" onClick={() => reverse(-direction)}>
            {direction === 1 ? <RotateCw /> : <RotateCcw />}
          </button>
          <button className="fj-at fj-tile" style={at(11, 53)} disabled={!!draft}
            aria-label={'Repeat pattern ' + copies} onClick={() => repeat(copies === 4 ? 1 : copies * 2)}>
            <svg viewBox="0 0 40 40" aria-hidden>
              <circle cx="20" cy="20" r="4" fill="#ffb332" />
              {range(4).map(i => (
                <path key={i} d="M20 15Q4 6 20 1Q36 6 20 15Z" transform={`rotate(${i * 90} 20 20)`}
                  stroke={i % (4 / copies) ? '#c29d82' : '#783155'} strokeWidth="1.5"
                  fill={i % (4 / copies) ? '#fff1cc' : colors[(round * 2 + paint) % 6]} />
              ))}
            </svg>
          </button>
          <button
            className="fj-at fj-plate fj-draw"
            style={at(57, 39)}
            aria-label="Paint a streak"
            onKeyDown={steer}
            onPointerDown={pour}
            onPointerMove={pour}
            onPointerUp={pour}
            onPointerCancel={cancel}
            onLostPointerCapture={cancel}
            onClick={e => {
              if (!e.detail && !active.current) {
                tip.current = aim
                finish({ paint, points: [], end: angle })
              }
            }}
          >
            {plate}
            <span className="fj-at fj-aim aim-cursor" style={at(aim.x, aim.y, 10)}>
              {' '}
              <Mark i={2} />
            </span>
            {!history.length && !draft && (
              <span className="fj-at" style={at(50, 21, 6)}>
                <Hand />
              </span>
            )}
          </button>
          <div className="fj-tray">
            <button className="fj-tile" aria-label="Undo pour" disabled={!history.length || !!draft} onClick={() => save(history.slice(0, -1))}>
              <Undo2 />
            </button>
            {range(3).map(i => (
              <button
                key={i}
                className="fj-tile"
                aria-label={`Paint ${i+1} ${paints[(round * 2 + i) % 6]} ${lines[(i + round) % 3]}`}
                disabled={!!draft}
                aria-pressed={i === paint}
                onClick={() => pick(i)}
              >
                <svg viewBox="0 0 40 48" aria-hidden>
                  <path d="M12 19L18 3Q20 0 22 3L28 19" fill="#fcb646" stroke="#8c4d2e" strokeWidth="2" />
                  <rect x="4" y="16" width="32" height="30" rx="8" fill={colors[(round * 2 + i) % 6]} stroke="#5c3c6b" strokeWidth="2" />
                  <path
                    d="M10 31H30"
                    strokeWidth="5"
                    stroke="white"
                    strokeLinecap="round"
                    strokeDasharray={['none', '.1 9', '4 9'][(i + round) % 3]}
                  />
                </svg>
                {i === paint && <Tick />}
              </button>
            ))}
            <button className="fj-tile fj-go" aria-label="Test spinner" disabled={!history.length || !!draft} onClick={() => test(true)}>
              <Check />
              {history.length > 0 && <span className={'fj-full' + (history.length < 3 ? ' fj-requested' : '')}><Hand left later /></span>}
            </button>
          </div>
        </>
      ) : (
        <>
          {marks.map(i => (
            <span key={i} className="fj-at fj-bob" style={at(50 + 41 * Math.sin((i * Math.PI) / 4), 50 + 39 * Math.cos((i * Math.PI) / 4), 10)}>
              <Mark i={top!} />
            </span>
          ))}
          <div className={'fj-at fj-plate fj-test' + (top === undefined ? '' : ' fj-loop')} style={at(50, top === undefined ? 39 : 50)}>
            {plate}
            {top !== undefined && (
              <span className="fj-at fj-knob" style={at(50, 50)}>
                <Mark i={top} />
                <Sparkles />
              </span>
            )}
          </div>
          {top === undefined && (
            <div className="fj-tray">
              <button className="fj-tile" aria-label="Paint more" onClick={() => test(false)}>
                <ArrowLeft />
              </button>
              {[0, 1].map(i => (
                <button
                  key={i}
                  className="fj-tile"
                  aria-label={`Launch top ${i+1} ${shapes[i + round % 3]}`}
                  onClick={() => {
                    launch(i + (round % 3))
                    win()
                  }}
                >
                  <Mark i={i + (round % 3)} />
                  {!i && <Hand />}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </Scene>
  )
}
