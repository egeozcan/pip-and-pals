import { useRef, useState, type PointerEvent } from 'react'
import { RotateCw, Undo2, Waves } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, clamp, Face, Hand, point, range, Scene, Sparkles, useAim, type Point } from './shared'
import './worm.css'

const gardens = [
  { depths: [37, 37, 37], crops: ['sunflower', 'hibiscus', 'tulip'] },
  { depths: [51, 37, 47], crops: ['strawberry', 'cherries', 'grapes'] },
  { depths: [39, 55, 36], crops: ['mushroom', 'mushroom', 'mushroom'] },
]
const prizes = ['fallen-leaf', 'spiral-shell', 'four-leaf-clover', 'maple-leaf', 'blossom']
const start = { x: 50, y: 84 }
function Worm() {
  return (
    <svg viewBox="0 0 100 90" aria-hidden className="fj-shade">
      {range(4).map(n => (
        <g key={n}>
          <circle
            cx={13 + n * 13}
            cy={[70, 64, 69, 55][n]}
            r={10 + n * 2}
            stroke="#953855"
            strokeWidth="3"
            fill={n % 2 ? '#ff8b89' : '#ffc4ac'}
          />
          <circle cx={10 + n * 13} cy={[66, 60, 62, 49][n]} r={3} fill="#ffdad9" />
        </g>
      ))}
      <circle cx="64" cy="36" r="31" fill="#ff938d" stroke="#923251" strokeWidth="3" />
      <path d="M46 23Q55 13 61 14" stroke="#ffc2b3" strokeWidth="5" strokeLinecap="round" fill="none" />
      <Face x={65} y={35} s={1.6} />
    </svg>
  )
}
// Sample the entire segment, including the leap from the last tunnel to a new tap.
// The order of samples decides which hat was on the worm as it touched each root.
function extend(path: Point[], to: Point) {
  const from = path.at(-1)!
  const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 2)
  for (let i = 1; i <= steps; i++) path.push({ x: from.x + ((to.x - from.x) * i) / steps, y: from.y + ((to.y - from.y) * i) / steps })
}
export function WormWorld({ round, win }: GameProps) {
  const [paths, save] = useState<Point[][]>([])
  const [draft, setDraft] = useState<Point[]>([])
  const active = useRef<Point[]>([])
  const [done, flood] = useState(false)
  const { cursor, move, steer, aim } = useAim({ x: 50, y: 55 })
  const garden = gardens[round % 3]
  const [choices, plant] = useState([0, 0, 0])
  const crops = choices.map((offset, i) => gardens[(round + offset) % gardens.length].crops[i])
  const roots = garden.depths.map((y, i) => ({ x: [16, 50, 84][i], y }))
  const treasures = range(3).map(i => ({ x: [17, 72, 37][i], y: [78, 74, 55 + (round % 3) * 7][i], name: prizes[(i + round) % prizes.length] }))
  const tracks = [start, ...paths.flat(), ...draft]
  const head = tracks.at(-1)!
  const atRoot = roots.some(p => Math.hypot(p.x-head.x, p.y-head.y) < 15)
  const restingY = done && atRoot ? Math.min(87, head.y + 24) : head.y
  const hats = new Map<number, string | undefined>()
  const taken = new Set<number>()
  let hat: string | undefined
  for (const p of tracks) {
    const near = (q: Point) => Math.hypot(p.x - q.x, p.y - q.y) < 10
    treasures.forEach((v, i) => {
      if (!taken.has(i) && near(v)) {
        taken.add(i)
        hat = v.name
      }
    })
    roots.forEach((v, i) => {
      if (!hats.has(i) && near(v)) hats.set(i, hat)
    })
  }
  const next = roots.find((_, i) => !hats.has(i))
  function dig(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button > 0 || done) return
    const here = point(e)
    const p = { x: clamp(here.x, 9, 91), y: clamp(here.y, 14, 88) }
    if (e.type === 'pointerdown') {
      e.currentTarget.setPointerCapture(e.pointerId)
      move(p)
      active.current = [head]
    }
    const route = active.current
    if (!route.length || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    if (route.length < 3500) extend(route, p)
    if (e.type === 'pointerup') {
      save([...paths, route])
      active.current = []
      setDraft([])
    } else setDraft([...route])
  }
  const line = tracks.map(p => p.x + ',' + p.y).join(' ')
  return (
    <Scene id="worm-world">
      <button
        className={'fj-full fj-draw fj-soil' + (done ? ' fj-bloom' : '')}
        aria-label="Dig a tunnel"
        onPointerDown={dig}
        onPointerMove={dig}
        onPointerUp={dig}
        onPointerCancel={() => {
          setDraft([])
          active.current = []
        }}
        onKeyDown={steer}
        onClick={e => {
          if (e.detail || active.current.length) return
          const route = [head]
          extend(route, { x: clamp(cursor.x, 9, 91), y: clamp(cursor.y, 14, 88) })
          save([...paths, route])
        }}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="fj-full" aria-hidden>
          <ellipse cx="50" cy="85" rx="13" ry="7" stroke="#bceff0" strokeWidth="1.5" fill="#25bbfa" />
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points={line} stroke="#fdd080" strokeWidth="9" />
            <polyline points={line} stroke="#763c34" strokeWidth="7.5" />
            <polyline points={line} stroke={done ? '#36c4fd' : '#73e4e6'} strokeWidth={done ? 6 : 1.9} />
            <polyline points={line} stroke="white" strokeWidth="1" strokeDasharray="1 5" className="fj-flow" />
            {next && <line x1={head.x} y1={head.y} x2={next.x} y2={next.y} stroke="#ffd26f" strokeWidth="1.4" strokeDasharray="1 4" />}
          </g>
        </svg>
        {treasures.map((v, i) =>
          taken.has(i) ? null : <Art key={i} name={v.name} size="13cqmin" className="fj-at fj-shade" style={at(v.x, v.y)} />,
        )}
        {roots.map(({ x, y }, i) => {
          const reached = hats.has(i)
          const prize = hats.get(i)
          return (
            <span
              key={i}
              className={'fj-at fj-root' + (reached ? ' fj-watered' : '')}
              style={at(x, y, 19)}
              role="img"
              aria-label={'Root ' + (i + 1) + (reached ? ' wet' : ' dry')}
            >
              <svg viewBox="0 0 60 60" aria-hidden>
                <circle
                  cx="30"
                  cy="30"
                  r="29"
                  fill={reached ? '#c2fff5c7' : '#6134259a'}
                  stroke={reached ? '#41dfed' : '#ffdc6b'}
                  strokeWidth="3"
                  strokeDasharray={reached ? '' : '6 5'}
                />
                <path
                  d="M30 14V33L41 49M30 30L15 42M32 36L24 48M30 24L44 36"
                  stroke={reached ? '#12738d' : '#fff6b8'}
                  strokeLinecap="round"
                  strokeWidth="4"
                  fill="none"
                />
                <ellipse cx="30" cy="16" rx="10" ry="7" fill="#ffc261" stroke="#9e552a" strokeWidth="2" />
              </svg>
              {reached && (
                <Art name={done ? crops[i] : 'seedling'} size={done ? '140%' : '108%'} className="fj-at fj-bob" style={at(50, -11)} />
              )}
              {reached && !done && <Art key={crops[i]} name={crops[i]} size="58%" className="fj-at fj-pop" style={at(46, -47)} />}
              {prize && (done || Math.hypot(head.x - x, head.y - y) > 10) && <Art name={prize} size="66%" className="fj-at" style={at(96, 0)} />}
              {next?.x === x && !draft.length && <Hand left={i === 2} later={paths.length > 0} />}
            </span>
          )
        })}
        <span className={'fj-at fj-worm' + (done ? ' fj-bob' : '')} style={at(head.x, restingY, 21)}>
          <Worm />
          {hat && <Art name={hat} size="53%" className="fj-at" style={at(80, head.y < 20 ? 24 : 4)} />}
          {done && <Sparkles />}
        </span>
        {aim}
      </button>
      {!done && <div className="fj-tray">
        <button className="fj-tile" disabled={!paths.length || !!draft.length} aria-label="Undo tunnel" onClick={() => save(paths.slice(0, -1))}>
          <Undo2 />
        </button>
        {roots.map((_, i) => (
          <button key={i} className="fj-tile fj-plant-badge" aria-label={'Choose crop ' + (i + 1)}
            aria-description={crops[i]} disabled={!!draft.length || done}
            onClick={() => plant(choices.map((n,j) => i === j ? (n + 1) % gardens.length : n))}>
            <Art key={crops[i]} name={crops[i]} className="fj-pop" />
            <span className={hats.has(i) ? 'fj-tick' : 'fj-tick fj-dry'}><RotateCw /></span>
          </button>
        ))}
        <button
          className="fj-tile fj-go"
          disabled={!!next || !!draft.length}
          aria-label="Flood garden"
          onClick={() => {
            flood(true)
            win()
          }}
        >
          <Waves />
          {!next && <Hand left />}
        </button>
      </div>}
    </Scene>
  )
}
