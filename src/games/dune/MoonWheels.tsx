import { useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { useStageHint, type GameProps } from '../../kit'
import { at, Burst, Face, Hand, Stage } from './shared'
import './moon.css'

function Rover({ level }: { level: number }) {
  return <svg viewBox="0 0 112 112" className="du-fill du-shadow" aria-hidden>
    <g fill="#28365c" stroke="#53638c" strokeWidth="2">
      {[16,95].map(x => [27,58,89].map(y => <rect key={x+y} x={x-11} y={y-13} width="22" height="26" rx="7" />))}
    </g>
    <rect x="19" y="20" width="74" height="78" rx="14" fill="#3972b6" />
    <rect x="19" y="13" width="74" height="78" rx="14" fill="#fffdf3" />
    <rect x="26" y="21" width="60" height="43" rx="14" fill="#6ce2dc"/>
    <Face x={56} y={41} scale={1.42} />
    <rect x="26" y="69" width="60" height="15" rx="6" fill="#ff804d"/>
    {[35,77].map(x => <circle key={x} cx={x} cy="76" r="6" fill={level ? '#fff945' : '#983658'} stroke={level ? 'white' : '#783952'} strokeWidth="3" />)}
    {level >= 2 && <g stroke="#fa7550" strokeWidth="5"><path d="M56 19V6"/><circle cx="56" cy="6" r="4" fill="gold"/></g>}
    {level >= 3 && <path d="M82 21V-9L105 -3L82 5" fill="#ef3c6b" stroke="#ef3c6b" strokeLinejoin="round" strokeWidth="4"/>}
  </svg>
}

function Crystal({ kind }: { kind: number }) {
  const shape = ['M50 4L90 27L76 77L50 96L14 62L16 30Z', 'M50 2L85 42L50 97L15 42Z', 'M50 7L97 39L73 91H27L3 39Z'][kind]
  return <svg className="du-fill du-shadow" viewBox="0 0 100 100" aria-hidden>
    <path d={shape} fill={['#ff5379','#46dfce','#ffbd27'][kind]} stroke="white" strokeWidth="6"/>
    <path d="M23 39L50 16L36 42L50 83L26 56Z" fill="#fff9" />
    <path d="M53 84L64 47L80 41L67 67Z" fill="#53239855" />
    <path d="M72 2Q72 20 94 22Q72 22 72 43Q72 22 50 22Q72 20 72 2" fill="white" />
  </svg>
}

function Lander() {
  return <svg className="du-fill du-shadow" viewBox="0 0 100 100" aria-hidden>
    <path d="M26 51L9 87H27L47 53L70 87H91L74 51Z" fill="#ed6041"/>
    <path d="M31 74Q16 32 50 5Q83 29 70 74Z" fill="#fffaf0" stroke="#ffac32" strokeWidth="4" />
    <path d="M31 29Q39 9 50 4Q64 14 69 29" fill="#ed6041"/>
    <circle cx="50" cy="46" r="13" fill="#3ec9f3" stroke="#394a80" strokeWidth="4"/>
    <path d="M40 77L50 99L60 77" fill="#ffc125"/>
  </svg>
}

const moves = [-4,4,-1,1]
const arrows = [ArrowUp,ArrowDown,ArrowLeft,ArrowRight]
const keys = ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
const spot = (i: number) => [17.6 + (i % 4) * 21.6, 25 + Math.floor(i / 4) * 20] as const
function rotate(i: number, turns: number): number {
  return turns === 0 ? i : rotate((i % 4)*4 + 3 - Math.floor(i/4), turns-1)
}

export function MoonWheels({ round, win }: GameProps) {
  const [home, ...rocks] = (round % 2 ? [12,13,0,7] : [12,8,2,15]).map(n => rotate(n, round%4))
  const holes = (round % 2 ? [3,5,15] : [0,3,9]).map(n => rotate(n, round%4))
  const [visited, explore] = useState([home])
  const [position, move] = useState(home)
  const tiles = useRef<(HTMLButtonElement | null)[]>([])
  const [goal, setGoal] = useState<number>()
  const [done, setDone] = useState(false)
  const [turn, advance] = useState(0)
  const [crater, bump] = useState(-1)
  const found = rocks.filter(r => visited.includes(r))
  useStageHint(found.length === 3 ? 'rover-home' : undefined)
  const available = (p: number) => moves.map(d => d+p).filter(n =>
    n >= 0 && n < 16 && !holes.includes(n) && Math.abs(n%4 - p%4) <= 1)

  // Keep the route up to date if the driver takes a detour.
  const queue = [[position]]
  const seen = new Set([position])
  let route: number[] = []
  while (queue.length) {
    const path = queue.shift()!
    const tile = path[path.length-1]
    if (goal !== undefined ? tile === goal : found.length === 3 ? tile === home : rocks.includes(tile) && !found.includes(tile)) {
      route = path
      break
    }
    for (const n of available(tile)) {
      if (seen.has(n)) continue
      seen.add(n)
      queue.push([...path,n])
    }
  }

  function go(n: number) {
    if (done || n < 0 || n >= 16) return
    bump(holes.includes(n) ? n : -1)
    if (holes.includes(n)) return
    if (!available(position).includes(n)) {
      setGoal(n === goal || n === position ? undefined : n)
      return
    }
    move(n)
    if (!visited.includes(n)) explore([...visited,n])
    if (goal === n || (rocks.includes(n) && !found.includes(n) && found.length === 2)) setGoal(undefined)
    advance(turn + 1)
    if (found.length === 3 && n === home) { setDone(true); win() }
  }
  function drive(e: KeyboardEvent) {
    const d = keys.indexOf(e.key)
    if (d === -1) return
    e.preventDefault()
    const n = position + moves[d]
    if (Math.abs(n % 4 - position % 4) > 1) return
    if (available(position).includes(n)) {
      go(n)
      tiles.current[n]?.focus({preventScroll:true})
    } else {
      if (holes.includes(n)) bump(n)
      tiles.current[position]?.focus({preventScroll:true})
    }
  }
  return <Stage id="moon-wheels">
    <div className="du-pos du-gems" style={at(50,7)}>
      {rocks.map((n,i) => <span key={n} className={found.includes(n) ? 'du-powered' : ''}>
        <Crystal kind={(i+round)%3} />{found.includes(n) && <Burst />}
      </span>)}
    </div>
    {goal !== undefined && !done && <svg className="du-fill du-map" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <polyline points={route.map(n => spot(n).join(',')).join(' ')} stroke="#473481" strokeWidth="1.8"
        fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray=".6 3.2"/>
    </svg>}
    <div onKeyDown={drive}>
      {Array.from({ length: 16 },(_,i) => {
        const adjacent = available(position).includes(i)
        const Arrow = arrows[moves.indexOf(i-position)]
        const kind = rocks.indexOf(i)
        const gem = kind !== -1 && !visited.includes(i)
        const label = i === position ? 'rover' : holes.includes(i) ? 'crater' : gem ? 'crystal' : i === home ? 'lander' : 'ground'
        return <button key={i} ref={node => { tiles.current[i] = node }} style={at(...spot(i))}
          aria-label={'Tile ' + (i+1) + ' ' + label + (adjacent ? ' reachable' : '')}
          className={'du-pos du-moon-tile' + (adjacent ? ' du-near' : '') + (i === goal ? ' du-ring' : '')}
          aria-pressed={i === goal} onClick={() => go(i)}>
          {holes.includes(i) ? <span className={'du-hole' + (crater === i ? ' du-bump du-jiggle' : '')} /> :
            gem ? <span className="du-pos" style={at(50,50,14)}><Crystal kind={(kind + round) % 3} /></span> :
            i === home ? <span className={'du-fill' + (done ? ' du-lift' : found.length === 3 ? ' du-launch-ready' : '')}><Lander /></span> :
            visited.includes(i) ? <span className="du-tracks" /> : <i />}
          {adjacent && <Arrow className="du-waypoint" />}
          {route[1] === i && !done && <Hand left={i%4 === 3} />}
          {i === home && found.length === 3 && <Burst />}
        </button>
      })}
    </div>
    {!done && <span className="du-pos du-buggy" style={at(...spot(position),19)}>
      <Rover level={found.length} />{!!turn && <Burst color="#dbc9ea" key={turn} />}
    </span>}
  </Stage>
}
