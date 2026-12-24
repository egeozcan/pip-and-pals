import { useState } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { Hills, range, rotate, Sky, Sparkles, useFinds, useSeed } from './shared'

const formations = [
  [[50, 50]],
  [[28, 28], [72, 72]],
  [[19, 19], [50, 50], [81, 81]],
  [[27, 27], [73, 27], [27, 73], [73, 73]],
  [[19, 19], [81, 19], [50, 50], [19, 81], [81, 81]],
]

function Dots({ n, stars = false }: { n: number; stars?: boolean }) {
  return (
    <span className="bl-dots" aria-hidden="true">
      {formations[n - 1].map(([x, y], i) => <i key={i} style={{ left: x + '%', top: y + '%' }}>
        {stars ? <Art name="star"/> : null}
      </i>)}
    </span>
  )
}

function Ticket({ n }: { n: number }) {
  return <span className="bl-ticket bl-row">{n}<Dots n={n}/></span>
}

const puppyColors = ['none', 'grayscale(1)', 'sepia(.7)', 'hue-rotate(323deg)', 'saturate(.6) brightness(.93)']
function Pup({ number, round }: { number: number; round: number }) {
  return <Art name="dog-face" style={{ filter: puppyColors[(number + round - 1) % puppyColors.length] }} />
}

export function PuppyBus({ win, round }: GameProps) {
  const count = 3 + Math.min(round, 2)
  const seed = useSeed()
  const [seated, setSeated] = useState(0)
  const [misses, setMisses] = useState<number[]>([])
  const seats = range(count).map(i => i + 1)
  const riders = rotate(seats, (seed % (count - 1)) + 1)
  const active = seated + 1
  const full = seated === count
  function board(n: number) {
    if (full || n <= seated) return
    if (n !== active) return setMisses([...misses, n])
    setSeated(active)
    setMisses([])
    if (active === count) win()
  }
  return (
    <div className={'bl-board bl-bus-stop' + (full ? ' bl-on-route' : '')}>
      <Sky /><Hills />
      <Art name={['evergreen-tree', 'deciduous-tree', 'palm-tree'][round % 3]} className="bl-road-tree" size="min(23cqw,180px)"/>
      {!full &&
        <div className="bl-call-ticket bl-row" role="img" aria-label={'Seat ' + active} key={active}>
          <Pup number={active} round={round}/><Ticket n={active}/><ArrowDown size={30} strokeWidth={4} className="bl-bob"/>
        </div>}
      {full && <><div className="bl-road"/><Art name="school" className="bl-school bl-pop" size="min(39cqw, 206px)"/></>}
      <div className={'bl-bus bl-row' + (full ? ' bl-drive' : '')}>
        {seats.map(n => (
          <span className={'bl-window bl-row' + (n === active ? ' bl-now' : '')} key={n}>
            {n <= seated ? <span className="bl-pop"><Pup number={n} round={round}/></span> :
              <>
                {n === active && <Art name="dog-face" className="bl-shadow-pup"/>}
                <span className={misses.at(-1) === n ? 'bl-wiggle' : ''} key={misses.length}>{n}</span>
              </>}
          </span>
        ))}
        <i className="bl-wheel"/><i className="bl-wheel"/>
        {full && <Art name="two-hearts" className="bl-bus-hearts bl-pop" size="70%"/>}
      </div>
      <div className="bl-passengers bl-row">
        {riders.map(n => (
          <button key={n} aria-label={'Puppy with ticket ' + n} onClick={() => board(n)}
            disabled={n <= seated} className={n === active && (misses.length || seated === 0) ? 'bl-hint' : ''}>
            <Pup number={n} round={round}/>
            <Ticket n={n}/>
          </button>
        ))}
      </div>
    </div>
  )
}

const bands = ['#fa707c', '#ffe475', '#62d8bd']
function Whale({ total }: { total: number }) {
  return (
    <svg className="bl-whale" viewBox="0 0 310 184" aria-hidden="true">
      <g fill="#4a86ef">
        <path d="M92 124C26 131 48 78 1 74Q57 54 68 103Q58 67 106 54Q104 90 75 110Z"/>
        <path d="M40 89Q92 146 132 67C179 -26 313 4 301 101C292 203 73 214 40 89Z"/>
      </g>
      <path d="M83 146Q155 177 230 130Q254 113 296 123C264 181 147 197 83 146" fill="#d2f3ff"/>
      <path d="M156 121Q130 157 199 149" fill="#2c66be"/>
      <ellipse cx="198" cy="88" rx="8" ry="11" fill="#1e3463"/>
      <circle cx="201" cy="84" r="3" fill="white"/>
      <ellipse cx="182" cy="106" rx="14" ry="8" fill="#ffb5ad"/>
      <path d="M221 99Q231 116 245 99" stroke="#1e3463" fill="none" strokeLinecap="round" strokeWidth="6"/>
      {total > 0 && <path d="M200 23Q181 -6 166 4M203 20Q207 2 225 4" stroke="#fff" fill="none" strokeLinecap="round" strokeWidth="8"/>}
    </svg>
  )
}

export function WhaleWishes({ win, round }: GameProps) {
  const seed = useSeed()
  const { found, total, step, miss, hint, choose } = useFinds(win)
  const wanted = rotate([2, 4, 3, 5, 1], round)[step]
  const amounts = rotate([wanted, wanted % 5 + 1, (wanted + 3) % 5 + 1], seed + step)
  return (
    <div className="bl-board bl-ocean">
      <Sky />
      <svg className="bl-arches" viewBox="0 0 500 250" aria-hidden="true">
        {bands.map((color, i) => <path key={i} d={`M${18 + i * 26} 245a${232 - i * 26} ${232 - i * 26} 0 0 1 ${464 - i * 52} 0`}
          fill="none" stroke={total > i ? color : '#ffffff45'} strokeWidth="26" />)}
      </svg>
      <div className={'bl-whale-bubbles bl-row' + (total === 3 ? ' bl-show-rainbow' : '')}>
        {amounts.map((n, i) =>
          <button key={i} className={n === wanted ? found ? 'bl-burst' : hint ? 'bl-hint' : '' : ''}
            aria-label={`Bubble with ${n} stars`} aria-disabled={found} onClick={() => choose(i, n === wanted)}>
            <span className="bl-bubble" style={{ rotate: round % 2 === 1 ? '12deg' : undefined }}><Dots stars n={n}/></span>
          </button>)}
      </div>
      {total < 3 && <div className="bl-wish bl-row">
        <div className="bl-thought" role="img" aria-label={`Whale wants ${wanted} stars`}>
          <Dots stars n={wanted}/>
        </div>
        {!found && miss !== undefined && <div className="bl-compare bl-wiggle" key={miss}><Dots stars n={amounts[miss]}/></div>}
      </div>}
      <div className="bl-tide"/>
      <div className={'bl-whale-wrap' + (found ? ' bl-pop' : ' bl-bob')}>
        <Whale total={total}/>{found && <Sparkles/>}
      </div>
      {total === 3 && <div className="bl-double-spray bl-row"><Art name="sweat-droplets"/><Art name="sweat-droplets"/></div>}
    </div>
  )
}

const animals = ['giraffe', 'lion', 'panda', 'koala', 'monkey-face', 'zebra', 'frog', 'tiger-face', 'mouse-face']
const heights = [[1, 3, 5], [2, 4, 3], [3, 1, 2]]
export function TallTails({ win, round }: GameProps) {
  const seed = useSeed()
  const { found, step, total, miss, hint, choose } = useFinds(win)
  const towers = heights.map((row, i) => i === 0 ? row : rotate(row, seed + i))
  const cast = rotate(animals, round + seed)
  const current = towers[step]
  const tallest = Math.max(...current)
  return (
    <div className="bl-board bl-heights">
      <Sky /><Hills/>
      <div className={'bl-picture bl-row' + (total === 3 ? ' bl-tilt' : '')} aria-label={`${total} of 3 friends in the picture`}>
        {towers.map((row, i) => (
          <span className="bl-picture-slot" key={i}>
            {i < total && <>
              <Art name={cast[i * 3 + row.indexOf(Math.max(...row))]} className="bl-pop"/>
              {i === 0 && <Art name="crown" className="bl-tall-crown" size="57%"/>}
              {total > 1 && <Art name="ribbon" className="bl-tall-bow bl-pop" size="44%"/>}
            </>}
          </span>
        ))}
        {total === 3 && <><Art name="party-popper" size="62%" className="bl-pop"/><Art name="party-popper" size="62%" className="bl-pop"/></>}
      </div>
      <div className="bl-towers bl-row">
        {miss !== undefined && !found && <i className="bl-line" style={{ bottom: current[miss] * 20 + '%' }}/>}
        {current.map((n, i) => {
          const animal = cast[step * 3 + i]
          return (
            <button key={i} aria-label={`${animal} on ${n} blocks`} aria-disabled={found}
              onClick={() => choose(i, n === tallest)} style={{ height: n * 20 + '%' }}>
              {range(n).map(j => (
                <span key={j} className="bl-block">
                  {j === 0 && <Art name={animal} className={n === tallest && (hint || found) ? 'bl-hint' : ''} />}
                </span>))}
              <b>{n}</b>
              {i === 2 && step === 0 && <ArrowUp className="bl-up" strokeWidth={3} size={40}/>}
              {found && n === tallest && <Sparkles/>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
