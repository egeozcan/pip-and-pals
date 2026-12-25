import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Art, type GameProps } from '../../kit'
import { at, Face, Hand, range, Scene, Sparkles, Tick, useAction } from './shared'
import './cave.css'

const animals = ['crab', 'octopus', 'blowfish', 'tropical-fish', 'squid', 'jellyfish', 'shrimp', 'turtle', 'fish']
const treasure = ['spiral-shell', 'gem-stone', 'ribbon', 'crown']
// Touch requires a large sphere at each end of an edge. On all layouts the
// adjacent spheres and the terminal rings are 24–32 units apart.
const layouts = [
  {
    centers: [
      [50, 63],
      [50, 37],
    ],
    paths: [[0, 1]],
  },
  {
    centers: [
      [33, 63],
      [33, 37],
      [67, 63],
      [67, 37],
    ],
    paths: [
      [0, 1],
      [2, 3],
    ],
  },
  {
    centers: [
      [50, 63],
      [33, 37.5],
      [67, 37.5],
    ],
    paths: [
      [0, 1],
      [0, 2],
    ],
  },
  {
    centers: [[30, 66], [50, 50], [30, 34], [73, 66], [73, 34]],
    paths: [[0, 1, 2], [3, 4]],
  },
]
type Rescue = { name: string; loot: string[] }

// Like the drawing boards, a fast swipe needs a non-passive listener to
// keep the browser from consuming the next tap on the submarine.
function holdTouch(button: HTMLButtonElement | null) {
  if (!button) return
  const prevent = (event: TouchEvent) => { if (event.cancelable) event.preventDefault() }
  button.addEventListener('touchmove', prevent, { passive: false })
  return () => button.removeEventListener('touchmove', prevent)
}

function Sub() {
  return (
    <svg viewBox="0 0 100 68" aria-hidden className="fj-shade">
      <g strokeWidth="3" stroke="#794233" strokeLinejoin="round">
        <path d="M37 29V8H20V2H45V29M70 39L95 20V60Z" fill="#fd784b" />
        <rect x="30" y="13" width="31" height="13" rx="6" fill="#ff9238" />
        <rect x="3" y="20" width="77" height="44" rx="22" fill="#ffd234" />
        <circle cx="31" cy="41" r="18" fill="#92eeff" stroke="#1978a4" />
        <path d="M54 33H61L73 27V49L61 43H54Z" fill="#f35d32" />
      </g>
      <Face x={31} y={39} s={0.81} />
      <path d="M83 11L87 5M91 15L99 12" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

function Passenger({ rescue }: { rescue: Rescue }) {
  return (
    <span className="fj-full fj-porthole">
      <Art name={rescue.name} size="80%" />
      {rescue.loot.map((charm, i) => (
        <Art key={charm} name={charm} className="fj-at" size="52%" style={at(i ? 83 : 17, 14)} />
      ))}
    </span>
  )
}

export function BubbleCave({ round, win }: GameProps) {
  const [book, save] = useState<Rescue[]>([])
  const [large, inflate] = useState<number[]>([])
  const [help, nudge] = useState(0)
  const sweep = useRef<{ x: number; y: number; moved: boolean } | undefined>(undefined)
  const { busy, run } = useAction()
  const n = book.length
  const style =
    [
      [0, 1, 2],
      [1, 0, 2],
      [2, 1, 3],
    ][round % 3][n] ?? 0
  const { paths, centers } = layouts[style]
  const pos = centers.map(([x, y]) => [x, y + (round % 3 === 1 && style === 0 ? 1 : 0)])
  const name = animals[(round * 3 + n) % animals.length]
  const big = (i: number) => large.includes(i)
  const connected = (i: number) => paths.some(path => path.includes(i) && path.slice(0, path.indexOf(i) + 1).every(big))
  const charm = (j: number) => treasure[(j + round + n) % treasure.length]
  const loot = paths.flatMap((p, j) => (p.every(big) ? [charm(j)] : []))
  const ready = !!loot.length
  // Prefer the most advanced branch, including a far bubble already enlarged.
  const path = paths.slice().sort((a, b) => b.filter(big).length - a.filter(big).length)[0]
  const guide = path.find(i => !big(i))
  function sweepOver(event: PointerEvent<HTMLButtonElement>, start: number) {
    const origin = sweep.current
    const button = event.currentTarget
    if (busy || !origin || !button.hasPointerCapture(event.pointerId)) return
    if (!origin.moved && Math.hypot(event.clientX - origin.x, event.clientY - origin.y) < 7) return
    origin.moved = true
    const rect = button.parentElement!.getBoundingClientRect()
    // Sample the segment between pointer events. A quick swipe may cross a
    // whole bubble without ever delivering a point inside it.
    const dx = event.clientX - origin.x, dy = event.clientY - origin.y
    const hit = pos.flatMap(([x,y], i) => {
      const rx = rect.left + rect.width * x / 100 - origin.x
      const ry = rect.top + rect.height * y / 100 - origin.y
      const t = Math.max(0, Math.min(1, (rx * dx + ry * dy) / (dx * dx + dy * dy || 1)))
      return i === start || Math.hypot(rx - dx*t, ry - dy*t) < rect.width * .125 ? [i] : []
    })
    origin.x = event.clientX
    origin.y = event.clientY
    inflate(active => active.concat(hit.filter(i => !active.includes(i))))
  }
  function ping() {
    if (!ready) {
      nudge(help + 1)
      return
    }
    run(1400, () => {
      save([...book, { name, loot }])
      inflate([])
      nudge(0)
      if (n === 2) win()
    })
  }
  return (
    <Scene id="bubble-cave">
      <div className="fj-at fj-reef" style={at(50, 50)}>
        {n < 3 && (
          <>
            <svg className="fj-full" viewBox="0 0 100 100" aria-hidden>
              {[12, 88].map(y => (
                <circle key={y} cx="50" cy={y} r="15" fill="#23759180" stroke={y === 88 || ready ? '#80fffb' : '#ffffff98'} strokeWidth="1.5" />
              ))}
              {paths.map((path, j) => {
                const chain = [[50, 88], ...path.map(i => pos[i]), [50, 12]]
                const count = path.filter(connected).length
                return (
                  <g key={j} strokeLinecap="round">
                    {chain.slice(1).map(([x, y], k) => {
                      const linked = path.slice(Math.max(0, k - 1), k + 1).every(big)
                      const powered = k < count || (k === path.length && path.every(big))
                      return (
                        <line
                          key={k}
                          x1={chain[k][0]}
                          y1={chain[k][1]}
                          x2={x}
                          y2={y}
                          stroke={powered ? '#54ffef' : 'white'}
                          strokeWidth={linked ? 2 : 1.2}
                          strokeDasharray={linked ? undefined : '1 3'}
                        />
                      )
                    })}
                    {help > 0 && !ready && (
                      <polyline
                        key={help}
                        points={chain
                          .slice(0, count + 2)
                          .map(p => p.join(','))
                          .join(' ')}
                        fill="none"
                        stroke="#fff180"
                        strokeWidth="2"
                        className="fj-echo"
                        pathLength={100}
                      />
                    )}
                    {busy && path.every(big) && (
                      <polyline
                        points={chain.map(p => p.join(',')).join(' ')}
                        fill="none"
                        stroke="#ffef82"
                        strokeWidth="3"
                        className="fj-echo"
                        pathLength={100}
                      />
                    )}
                  </g>
                )
              })}
            </svg>
            <span className={'fj-at fj-secret' + (ready ? ' fj-found' : '')} style={at(50, 13, 20)}>
              <Art name={name} />
              {loot.map((item, i) => (
                <Art key={item} name={item} className="fj-at fj-pop" size="45%" style={at(i ? 87 : 13, 14)} />
              ))}
              {busy && <Sparkles />}
            </span>
            {pos.map(([x, y], i) => {
              const branch = paths.findIndex(path => path.at(-1) === i)
              const spot = y === 50 ? 'center' : (y > 50 ? 'lower ' : 'upper ') + (x === 50 ? 'middle' : x < 50 ? 'left' : 'right')
              const optional = ready && branch >= 0 && !paths[branch].every(big)
              return (
                <button
                  key={i}
                  ref={holdTouch}
                  style={at(x, y, 23)}
                  className="fj-at fj-bubble"
                  aria-pressed={big(i)}
                  aria-disabled={busy}
                  aria-label={`Bubble ${i+1} ${spot}` + (branch >= 0 ? ' with ' + charm(branch) : '')}
                  onPointerDown={event => {
                    if (busy || !event.isPrimary || event.button !== 0) return
                    sweep.current = { x: event.clientX, y: event.clientY, moved: false }
                    event.currentTarget.setPointerCapture(event.pointerId)
                  }}
                  onPointerMove={event => sweepOver(event, i)}
                  onPointerUp={event => sweepOver(event, i)}
                  onPointerCancel={() => { sweep.current = undefined }}
                  onClick={event => {
                    if (busy || event.detail && sweep.current?.moved) return
                    inflate(big(i) ? large.filter(j => j !== i) : [...large, i])
                  }}
                >
                  <span className={'fj-at fj-air' + (connected(i) ? ' fj-charged' : '')} style={at(50, 50, big(i) ? 32 : 16)} />
                  {branch >= 0 && (
                    <span className={'fj-at fj-charm' + (paths[branch].every(big) ? ' fj-collected' : optional ? ' fj-glint' : '')} style={at(50, 50, 10)}>
                      <Art name={charm(branch)} />
                      {paths[branch].every(big) && <Tick />}
                    </span>
                  )}
                  {!ready && guide === i && <Hand later={!!large.length && !help} />}
                </button>
              )
            })}
            <button className="fj-at fj-horn" aria-label="Send pulse" style={at(50, 87, 25)} aria-disabled={busy} onClick={ping}>
              <Sub />
              {ready && !busy && <Hand later={loot.length < paths.length} />}
            </button>
            {help > 0 && !ready && <span key={large.join('-')} className="fj-at fj-ripple" style={at(...gap(pos, path, large), 19)} />}
            {busy &&
              paths.map((path, j) =>
                !path.every(big) ? null : (
                  <span
                    key={j}
                    className={'fj-at fj-echo-friend' + (path.length===3 ? ' fj-zigzag' : '')}
                    style={
                      {
                        ...at(50, 12, 16),
                        '--branch': pos[path.at(-1)!][0] + '%',
                        '--base': pos[path[0]][0] + '%',
                      } as CSSProperties
                    }
                  >
                    <Art name={path === paths.find(p => p.every(big)) ? name : charm(j)} />
                  </span>
                ),
              )}
          </>
        )}
        {n === 3 && (
          <span className="fj-at fj-bob" style={at(50, 34, 58)}>
            <Sub />
            <Sparkles />
          </span>
        )}
        {range(3).map(i => (
          <span
            key={i}
            className={'fj-at fj-window' + (n === 3 ? ' fj-bob' : '')}
            style={n === 3 ? at(50 + (i - 1) * 31, 68, 26) : at(i === 2 ? 89 : 11, i === 1 ? 85 : 13, 16)}
          >
            {book[i] && <Passenger rescue={book[i]} />}
          </span>
        ))}
      </div>
    </Scene>
  )
}
function gap(pos: number[][], p: number[], large: number[]): [number, number] {
  const level = p.findIndex(i => !large.includes(i))
  const from = level ? pos[p[level - 1]] : [50, 88]
  const to = pos[p[level]]
  return [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]
}
