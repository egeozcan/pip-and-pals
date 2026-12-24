import { useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, LockKeyhole } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, Burst, Face, Hand, pals, Stage, useMotion } from './shared'
import './ferry.css'

function Boat({ color, ferry = false }: { color: string; ferry?: boolean }) {
  return (
    <svg viewBox="0 0 64 108" width="100%" height="100%" className="du-shadow" aria-hidden>
      <path d="M7 95 Q-5 25 32 4 Q69 25 57 95 Q32 106 7 95Z" stroke="#154562" strokeWidth="5" fill="#163558"/>
      <path d="M7 92 Q-4 23 32 3 Q68 23 57 92 Q32 103 7 92Z" stroke="white" strokeWidth="4" fill={color}/>
      <path d="M14 44 Q16 21 32 13 Q48 21 50 44" stroke="#fff4c4" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <rect x="12" y="37" width="40" height="48" rx="9" fill="#0004"/>
      <rect x="12" y="33" width="40" height="47" rx="9" fill="#fffdf2"/>
      <path d="M16 46Q16 34 32 36T48 46" fill="#4a8fbb" />
      {ferry ? <g transform="rotate(-90 32 57)"><Face x={32} y={57} scale={.94} /></g> :
        <rect x="17" y="49" width="30" height="26" rx="5" fill="#fee2b5"/>}
      {[11,53].map(x => <g key={x}>
        <rect x={x-4} y="52" width="8" height="17" rx="4" fill="#213355" />
        <path d={`M${x-4} 60h8`} stroke="#7392b0" strokeWidth="2"/>
      </g>)}
      <rect x="20" y="85" width="24" height="5" rx="2.5" fill="#fff8d8"/>
    </svg>
  )
}

export function FerryJam({ round, win }: GameProps) {
  const [leg, setLeg] = useState(0)
  const [parked, setParked] = useState<number[]>([])
  const [sailing, setSailing] = useState(false)
  const [bump, setBump] = useState({ boat: -1, target: -1, count: 0 })
  const after = useMotion()
  const direction = (round + leg) % 2 === 0 ? -1 : 1
  const mirror = (round + Math.floor(leg / 2)) % 2 === 1
  const skiff = leg === 2 || (leg === 1 && round % 3 > 0)
  const two = leg > 0 || round % 3 === 2
  const layout = [
    { name: 'Yellow tug', color: '#ffc12b', x: two ? (mirror ? 65 : 42) : 50, y: 52, dx: 0, dy: direction * 28 },
    ...(two ? [{ name: 'Green tug', color: '#19c79a', x: mirror ? 42 : 65, y: 52, dx: 0, dy: -direction * 28 }] : []),
    ...(skiff ? [{ name: 'Skiff', color: '#bd8afe', x: mirror ? 65 : 42, y: 52 + direction * 28, dx: mirror ? 22 : -26, dy: 0 }] : []),
  ]
  const blocked = (i: number) => skiff && (i === 0 ? !parked.includes(2) : i === 2 && parked.includes(0))
  const next = layout.findIndex((_, i) => !parked.includes(i) && !blocked(i))
  const guide = bump.target !== -1 ? bump.target : next
  const pointTo = (boat: number, target: number) => setBump({ boat, target, count: bump.count + 1 })
  function move(i: number) {
    if (sailing) return
    if (blocked(i)) return pointTo(i, i === 2 ? 0 : 2)
    pointTo(-1, -1)
    setParked(parked.includes(i) ? parked.filter(n => n !== i) : [...parked, i])
  }
  function sail() {
    if (sailing) return
    if (next !== -1) return pointTo(3, next)
    setSailing(true)
    after(880, () => {
      if (leg === 2) return win()
      setLeg(leg + 1)
      setSailing(false)
      setParked([])
    })
  }
  return <Stage id="ferry-jam">
    <div className="du-passengers du-pos" style={at(50, 7)}>
      {[0, 1, 2].map(n => <span key={n}>{n < leg + Number(sailing) ?
        <Art name={pals[(round * 3 + n) % pals.length]} className="du-pop" /> : <Art name="triangular-flag" style={{ opacity: .42 }} />}</span>)}
    </div>
    <div className="du-channel du-pos" style={at(50,52)}><ArrowRight /><ArrowRight /><ArrowRight /></div>
    <div className="du-pier du-pos" style={at(95, 52)}><Art name={leg === 2 ? 'chequered-flag' : 'triangular-flag'} /></div>
    <button key={leg} className={'du-pos du-ferry' + (sailing ? ' du-sail' : '')} style={at(sailing ? 81 : 16, 52)}
      aria-label="Sail ferry" onClick={sail} aria-disabled={sailing}>
      <span className={bump.boat === 3 ? 'du-fill du-jiggle' : 'du-fill'} key={bump.boat === 3 ? bump.count : 0}>
        <span className="du-hull"><Boat color="#ff5c51" ferry /></span>
        <Art name={sailing ? pals[(round * 3 + leg) % pals.length] : 'automobile'} className="du-cargo" size="52%" />
      </span>
      {next === -1 && !sailing && <Hand />}
    </button>
    {layout.map(({ name, color, x, y, dx, dy }, i) => {
      const inDock = parked.includes(i)
      const Arrow = i === 2 && blocked(i) ? LockKeyhole : dx ? ((dx > 0) !== inDock ? ArrowRight : ArrowLeft)
        : ((dy > 0) !== inDock ? ArrowDown : ArrowUp)
      const shape = 'du-pos du-boat' + (dx ? ' du-side' : '')
      return <div key={name}>
        {!inDock && !blocked(i) && <span className={shape + ' du-berth'} style={at(x + dx, y + dy)} />}
        <button className={shape + (guide === i && !sailing ? ' du-guide-boat' : '')}
          style={at(x + (inDock ? dx : 0), y + (inDock ? dy : 0))}
          aria-label={name + (blocked(i) ? ' blocked' : inDock ? ' return' : ' move')}
          aria-disabled={sailing} onClick={() => move(i)}>
          <span key={bump.boat === i ? bump.count : 0} className={'du-fill' + (bump.boat === i ? ' du-jiggle' : '')}>
            <span className={dx ? 'du-hull' : 'du-fill'} style={{ rotate: dx ? (dx > 0 ? 90 : -90) + 'deg' : dy > 0 ? '180deg' : '0deg' }}>
              <Boat color={color} />
            </span>
            <span className="du-pos du-deck" style={at(50,50)}><Arrow strokeWidth={3.6} /></span>
          </span>
          {inDock && <Burst color="#80ebf6" />}
          {guide === i && !sailing && <Hand left={dx > 0} />}
        </button>
      </div>
    })}
    {sailing && leg === 2 && <div className="du-welcome du-pos du-pop" style={at(37, 52)}>
      {[0,1,2].map(n => <span key={n}><Boat color={['#ffb229','#ed95ad','#62b9ff'][n]} /></span>)}<Burst />
    </div>}
  </Stage>
}
