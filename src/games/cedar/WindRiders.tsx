import { useState } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { Stage, Announce, Hint, range, at } from './common'
import { Mark, pigment, type Shape } from './Mark'
import './wind.css'

const flights = [
  ['glowing-star', 'rainbow', 'crescent-moon', 'sun'],
  ['cherry-blossom', 'butterfly', 'sunflower', 'maple-leaf'],
  ['spiral-shell', 'sailboat', 'gem-stone', 'turtle'],
]
const riders = ['frog','rabbit-face','mouse-face']
const blades: Shape[] = ['star', 'daisy', 'heart']
const height = (level: number) => 63 - level * 17
// Some stickers invite specific passengers. Any crew can visit unmarked heights.
const tickets: Record<number, number[]>[] = [{}, {1: [2]}, {1: [2], 2: [0,1]}]

function Fan({ index, active }: { index: number, active: boolean }) {
  const shape = blades[index]
  return <span className="ce-fan-case">
    <svg viewBox="0 0 100 116" aria-hidden="true">
      <path d="M37 70L23 104Q18 113 32 113H68Q82 113 77 104L63 70Z" fill="#fd9f50" stroke="#a2513a" strokeWidth="3"/>
      <circle cx="50" cy="50" r="46" fill={active ? '#faffc4' : '#f5ffff'} stroke={active ? '#0d8970' : '#5d6c93'} strokeWidth="6"/>
      <circle cx="50" cy="50" r="40" fill="#bee1ea" stroke="white" strokeWidth="2"/>
      <g className="ce-rotor">
        {range(index + 3).map(i => <path key={i} d="M50 50Q17 29 38 16C65 2 69 37 50 50"
          transform={'rotate(' + i * 360 / (3 + index) + ' 50 50)'} fill={pigment[shape]} stroke="#fff9d8" strokeWidth="2"/>)}
      </g>
      <circle cx="50" cy="50" r="16" fill="#594161"/>
    </svg>
    <span className="ce-center ce-fan-badge"><Mark type={shape}/></span>
    <span className="ce-center ce-switch"><i/></span>
    <span className="ce-center ce-rider"><Art name={riders[index]}/></span>
    <span className="ce-center ce-lift">{active ? <ArrowDown strokeWidth={4}/> : <ArrowUp strokeWidth={4}/>}</span>
  </span>
}

function Toy({ type }: {type: number}) {
  if (type !== 0) return <Art name={type === 1 ? 'red-paper-lantern' : 'balloon'}/>
  return <svg viewBox="0 0 160 110" strokeLinejoin="round" strokeWidth="4" stroke="#4f5c99" aria-hidden="true">
    <path d="M5 8L155 43L20 98L30 65Z" fill="#fff5bb"/>
    <path d="M5 8L155 43L45 45Z" fill="#fffdf3"/>
    <path d="M30 65L155 43L55 70L48 94Z" fill="#ec7d63"/>
    <path d="M20 98L55 70L155 43Z" fill="#ffb951"/>
  </svg>
}

export function WindRiders({ round, win }: GameProps) {
  const level = round % 3
  const stickers = flights[level]
  const crew = tickets[level]
  const [fans, setFans] = useState([[0],[0,2],[]][level])
  const [tail, collect] = useState([{ altitude: fans.length, fan: -1 }])
  const [turn, update] = useState(0)
  const visited = tail.map(t => t.altitude)
  const done = tail.length === 4
  const missed = !visited.includes(fans.length) && crew[fans.length]
  const needed = missed && missed.filter(id => !fans.includes(id))
  const requests = (height: number) => crew[height]?.map(id => riders[id].replace('-face','')).join(' and ')
  const destination = range(4).filter(i => !visited.includes(i))
    .sort((a,b) => Math.abs(a - fans.length) - Math.abs(b - fans.length))[0]
  const suggested = range(3).find(i => fans.includes(i) !== (crew[destination]?.includes(i) ?? destination > fans.length))
  function toggle(i: number) {
    const next = fans.includes(i) ? fans.filter(j => i !== j) : [...fans,i]
    setFans(next)
    update(turn + 1)
    if (!visited.includes(next.length) && (!crew[next.length] || crew[next.length].every(id => next.includes(id)))) {
      collect([...tail, { altitude: next.length, fan: i }])
      if (tail.length === 3) win()
    }
  }
  return <Stage id="wind-riders">
    <Announce>{tail.length} of 4 stickers collected. Last sticker {stickers[tail.at(-1)!.altitude]}.
      {missed ? ' This sticker needs ' + requests(fans.length) : !done && requests(destination) ? ' Next sticker needs ' + requests(destination) : ''}</Announce>
    <div className="ce-air">
      {stickers.map((name,i) => <div key={i} className={'ce-level' + (i === fans.length ? ' ce-level-now' : '')} style={{ top: height(i) + '%' }}>
        {!visited.includes(i) ? <span className={'ce-sticker ' + (i === fans.length ? 'ce-wiggle' : 'ce-bob')}
          role="img" aria-label={name + (requests(i) ? ' needs ' + requests(i) : '')}><Art name={name}/>
          {crew[i] && <span className="ce-ticket">{crew[i].map(n => <span key={n}>
            <Art name={riders[n]}/>
          </span>)}</span>}
        </span> :
          <span className="ce-cloud"><Art name="cloud"/></span>}
      </div>)}
      <div className="ce-updrafts">
        {range(3).map(i => fans.includes(i) && <svg key={i} viewBox="0 0 70 100" preserveAspectRatio="none" style={{
          height: (71 - height(fans.length)) + 'cqh', left: 18 + i * 32 + '%'
        }} aria-hidden="true">
          {[8,30,52].map(x => <path key={x} d={'M' + x + ' 100q15 -12 0 -25t0 -25t0 -25t0 -25'} fill="none"
            stroke="white" strokeWidth="4" strokeLinecap="round" strokeDasharray="15 18" vectorEffect="non-scaling-stroke"/>)}
        </svg>)}
      </div>
      <div className={'ce-flight' + (done ? ' ce-away' : '')} style={{ top: height(fans.length) + '%' }}>
        <div className="ce-tail">
          {tail.map(t => <span className="ce-pennon ce-enter" key={t.altitude}
            style={{ backgroundColor: t.fan < 0 ? '#6d6ad2' : pigment[blades[t.fan]] }}>
            <Art name={stickers[t.altitude]}/>
            {t.fan >= 0 && <span><Mark type={blades[t.fan]}/></span>}
          </span>)}
        </div>
        <div key={turn} className={'ce-glider ce-toy-' + level}><Toy type={level}/></div>
        <div className="ce-passengers">
          {fans.map(i => <span className="ce-enter" key={i}><Art name={riders[i]}/></span>)}
        </div>
      </div>
      <div className="ce-switches">
        {riders.map((animal, i) => <button key={animal} className={'ce-fan' + (needed && needed.includes(i) ? ' ce-needed' : '')}
          aria-label={'Fan for ' + animal + (needed && needed.includes(i) ? ', needed for this sticker' : '')}
          aria-pressed={fans.includes(i)} onClick={() => toggle(i)}>
          <Fan index={i} active={fans.includes(i)}/>
          {i === (needed ? needed[0] : suggested) && !done && <Hint key={turn} delay={needed ? 0 : turn ? 3 : .5}/>}
        </button>)}
      </div>
    </div>
  </Stage>
}
