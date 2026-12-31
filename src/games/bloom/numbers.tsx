import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { Art, playScale, sfx, useStageHint, type GameProps } from '../../kit'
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
const badges = ['billed-cap','ribbon','glasses','crown','top-hat']
function Pup({ number, round }: { number: number; round: number }) {
  const index = (number + round - 1) % puppyColors.length
  return <span className="bl-pup">
    <Art name="dog-face" style={{ filter: puppyColors[index] }} />
    <Art name={badges[index]} className={'bl-pup-badge' + (index === 2 ? ' bl-pup-glasses' : '')} />
  </span>
}

export function PuppyBus({ win, round }: GameProps) {
  const count = 3 + Math.min(round, 2)
  const queue = useRef<HTMLDivElement>(null)
  const [seated, setSeated] = useState(0)
  const [misses, setMisses] = useState<number[]>([])
  const seats = range(count).map(i => i + 1)
  const [riders] = useState(() => {
    const order = [...seats]
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    return order
  })
  useLayoutEffect(() => {
    if (seated) queue.current?.querySelector<HTMLButtonElement>('button:enabled')?.focus({ preventScroll: true })
  }, [seated])
  const active = seated + 1
  const full = seated === count
  function board(n: number) {
    if (full || n <= seated) return
    if (n !== active) {
      sfx('boing', { vol: 0.52, pitch: 0.88 })
      return setMisses([...misses, n])
    }
    playScale(seated, 'marimba')
    setSeated(active)
    setMisses([])
    if (active === count) {
      sfx('toot', { vol: 0.75 })
      win()
    }
  }
  return (
    <div className={'bl-board bl-bus-stop' + (full ? ' bl-on-route' : '')}>
      <Sky /><Hills />
      <Art name={['evergreen-tree', 'deciduous-tree', 'palm-tree'][round % 3]} className="bl-road-tree" size="min(23cqw,180px)"/>
      {!full &&
        <div className="bl-call-ticket bl-row" role="img" aria-label={'Seat ' + active} key={active}>
          <Pup number={active} round={round}/><Ticket n={active}/>
        </div>}
      {full && <><div className="bl-road"/><Art name="school" className="bl-school bl-pop" size="min(39cqw, 206px)"/></>}
      <div className={'bl-bus bl-row' + (full ? ' bl-drive' : '')}>
        {seats.map(n => (
          <span className={'bl-window bl-row' + (n === active ? ' bl-now' : '')} key={n}>
            {n <= seated ? <><span className="bl-pop"><Pup number={n} round={round}/></span>
              <b className="bl-seat-number">{n}</b></> :
              <>
                {n === active && <Art name="dog-face" className="bl-shadow-pup"/>}
                <span className={misses.at(-1) === n ? 'bl-wiggle' : ''} key={misses.length}>{n}</span>
              </>}
          </span>
        ))}
        <i className="bl-wheel"/><i className="bl-wheel"/>
        {full && <Art name="two-hearts" className="bl-bus-hearts bl-pop" size="70%"/>}
      </div>
      <span className="game-reader" role="status">{full ? "All aboard!" : "Find ticket " + active}</span>
      <div ref={queue} className="bl-passengers bl-row">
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
  const { found, total, step, miss, hint, choose } = useFinds()
  const [shower, spray] = useState(0)
  useStageHint(total === 3 ? 'spray-stars' : undefined)
  const wanted = rotate([2, 4, 3, 5, 1], round)[step]
  const amounts = rotate([wanted, wanted % 5 + 1, (wanted + 3) % 5 + 1], seed + step)
  return (
    <div className="bl-board bl-ocean">
      <Sky />
      <svg className="bl-arches" viewBox="0 0 500 250" aria-hidden="true">
        {bands.map((color, i) => <path key={i} d={`M${18 + i * 26} 245a${232 - i * 26} ${232 - i * 26} 0 0 1 ${464 - i * 52} 0`}
          fill="none" stroke={total > i ? color : '#ffffff45'} strokeWidth="26" />)}
      </svg>
      {total === 3 ? <div className="bl-whale-bubbles bl-row bl-wishes">
        {rotate([2,4,3,5,1],round).slice(0,3).map((n, i) =>
          <button autoFocus={i === 0} key={'spray-' + n} aria-label={'Spray ' + n + ' stars'}
            onClick={() => { spray(n); win() }}>
            <span className="bl-bubble" style={{background: bands[i]}}><Dots stars n={n}/></span>
            {i === 0 && !shower && <Art name="backhand-index-pointing-up" className="bl-finger" />}
          </button>)}
      </div> : <div className="bl-whale-bubbles bl-row">
        {amounts.map((n, i) =>
          <button key={i} className={n === wanted ? found ? 'bl-burst' : hint ? 'bl-hint' : '' : ''}
            aria-label={`Bubble with ${n} stars`} aria-disabled={found} onClick={() => choose(i, n === wanted)}>
            <span className="bl-bubble" style={{ rotate: round % 2 === 1 ? '12deg' : undefined }}><Dots stars n={n}/></span>
          </button>)}
      </div>}
      {shower > 0 && <div className="bl-star-spray">
        {range(shower).map(i => {
          const angle = (i - (shower-1) / 2) * .66
          return <Art key={i} name="glowing-star" className="bl-pop"
            style={{ left: 50 + Math.sin(angle)*41 + '%', top: 84-Math.cos(angle)*68+'%', animationDelay: i*85+'ms' }}/>
        })}
      </div>}
      {total < 3 && <div className="bl-wish bl-row">
        <div className="bl-thought" role="img" aria-label={`Whale wants ${wanted} stars`}>
          <Dots stars n={wanted}/>
        </div>
        {!found && miss !== undefined && <div className="bl-compare bl-wiggle" key={miss}><Dots stars n={amounts[miss]}/></div>}
      </div>}
      <div className="bl-tide"/>
      <div className={'bl-whale-wrap' + (found ? ' bl-pop' : ' bl-float')}>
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
  const { found, step, total, miss, hint, choose } = useFinds()
  const [lift, build] = useState([0,0,0])
  useStageHint(total === 3 ? 'taller-towers' : undefined)
  const towers = heights.map((row, i) => i === 0 && round === 0 ? row : rotate(row, seed + i + round))
  const cast = rotate(animals, round + seed)
  const finalists = towers.map((row,i) => cast[i*3+row.indexOf(Math.max(...row))])
  const current = total === 3 ? towers.map((row,i) => Math.max(...row) + lift[i]) : towers[step]
  const tallest = Math.max(...current)
  function raise(i: number) {
    if (current[i] >= tallest) return
    playScale(current[i], 'marimba')
    build(lift.map((n,j) => i===j ? n+1 : n))
    if (current.reduce((sum,n) => sum + tallest - n, 0) === 1) win()
  }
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
        {total === 3 && current.every(n => n===tallest) && <><Art name="party-popper" size="62%" className="bl-pop"/><Art name="party-popper" size="62%" className="bl-pop"/></>}
      </div>
      <div className="bl-towers bl-row">
        {total === 3 && <i className="bl-line" style={{bottom:'100%'}}/>}
        {miss !== undefined && !found && <i className="bl-line" style={{ bottom: current[miss] * 20 + '%' }}/>}
        {current.map((n, i) => {
          const animal = total === 3 ? finalists[i] : cast[step * 3 + i]
          return (
            <button key={i} aria-label={total === 3 ? 'Lift ' + animal + ', ' + n + ' of ' + tallest + ' blocks' : `${animal} on ${n} blocks`} aria-disabled={found && total < 3}
              disabled={total===3 && n===tallest}
              onClick={() => total === 3 ? raise(i) : choose(i, n === tallest)}
              style={{ height: 'calc(' + n * 20 + '% + var(--label-space))' }}>
              {range(n).map(j => (
                <span key={j} className="bl-block">
                  {j === 0 && <Art name={animal} className={n === tallest && (hint || found) ? 'bl-hint' : ''} />}
                </span>))}
              <b>{n}</b>
              {n === tallest && !found && step === 0 && (round === 0 || miss !== undefined) && <ArrowUp className="bl-up" strokeWidth={3} size={40}/>}
              {total === 3 && n < tallest && <ArrowUp className="bl-up bl-bob" strokeWidth={3} size={32}/>}
              {total === 3 && i === current.indexOf(Math.min(...current)) && n < tallest &&
                <Art name="backhand-index-pointing-up" className="bl-finger"/>}
              {found && n === tallest && <Sparkles/>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
