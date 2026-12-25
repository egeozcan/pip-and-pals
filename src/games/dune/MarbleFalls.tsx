import { useState } from 'react'
import type { CSSProperties } from 'react'
import { ArrowDown, Check, Crown, Star } from 'lucide-react'
import type { GameProps } from '../../kit'
import { Art } from '../../kit'
import { at, Burst, Hand, pals, Stage, useMotion, useIdleHint } from './shared'
import './marbles.css'

const junctions = [[50, 32], [25, 55], [75, 55]]
const cups = [12.5, 37.5, 62.5, 87.5]
const orders = [[0, 3, 2], [3, 1, 0], [1, 2, 0], [2, 0, 3]]

export function MarbleFalls({ round, win }: GameProps) {
  const [order, schedule] = useState(orders[round % orders.length])
  const [delivered, setDelivered] = useState(0)
  const [rolling, setRolling] = useState(false)
  const [landing, setLanding] = useState({ cup: -1, count: 0, woke: false })
  const [pointing, setPointing] = useState(() => {
    const initial = [1 - Math.floor(order[0] / 2), round % 2, (round + 2) % 2]
    initial[1 + Math.floor(order[0] / 2)] = order[0] % 2
    return initial
  })
  const after = useMotion()
  const target = order[delivered]
  const idle = useIdleHint([target, landing.count, ...pointing].join())
  const guiding = !rolling && (delivered === 0 || !landing.woke || idle)
  const side = Math.floor(target / 2)
  const change = delivered === 3 ? -1 : pointing[0] !== side ? 0 : pointing[side + 1] !== target % 2 ? side + 1 : -1
  const destination = pointing[0] * 2 + pointing[pointing[0] + 1]
  function aim(i: number) {
    if (rolling || order.indexOf(i) <= delivered) return
    schedule([...order.slice(0, delivered), i, ...order.slice(delivered).filter(n => n !== i)])
  }
  function drop() {
    if (rolling) return
    setRolling(true)
    after(930, () => {
      setLanding({ cup: destination, count: landing.count + 1, woke: destination === target })
      setRolling(false)
      if (destination !== target) return
      setDelivered(delivered + 1)
      if (delivered === 2) win()
    })
  }
  const animal = (n: number) => pals[(round * 3 + n) % pals.length]
  return <Stage id="marble-falls">
    <div className="du-rack du-pos" style={at(18, 11)} role="img" aria-label="Friends to wake">
      {order.map((n, i) => <span key={n}><Art name={animal(n)} />{i < delivered && <Check />}</span>)}
    </div>
    <svg className="du-fill" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      {['#92552b', '#f7be60', '#ffdd91'].map((stroke, i) =>
        <path key={stroke} d="M50 12V32L25 55L12.5 79 M25 55L37.5 79 M50 32L75 55L62.5 79 M75 55L87.5 79"
          fill="none" stroke={stroke} strokeWidth={[7.6,6.6,5][i]} strokeLinejoin="round" strokeLinecap="round" />)}
      <path d={`M50 10V32L${junctions[pointing[0] + 1][0]} 55L${cups[destination]} 79`}
        fill="none" stroke="#1469c9" strokeWidth="3" strokeLinejoin="round" />
    </svg>
    {junctions.map(([x, y], i) => {
      const chosen = i === 0 || i === pointing[0] + 1
      const stars = i === 0 || i === side + 1
      const sign = pointing[i] ? 1 : -1
      const wanted = (i === 0 ? side : target % 2) ? 1 : -1
      return <div key={i}>
        {chosen && <ArrowDown className="du-pos du-way" strokeWidth={4} style={{ ...at(x + (i ? 7 : 12.5) * sign, y + 12), rotate: (-sign * (i ? 31 : 48)) + 'deg' }} />}
        {stars && delivered < 3 && (i && wanted === -1 ? [.51,.77] : [.38,.66]).map(t => <Star className="du-pos du-target-star" key={t} fill="#ffdf29" stroke="#9e4b15"
          style={at(x + (i ? 12.5 : 25) * t * wanted + (i ? 4 : 0), y + 23 * t + (i ? 0 : 4))} />)}
        <button className={'du-pos du-switch' + (guiding && i === change ? ' du-ring' : '')} style={at(x, y)}
          aria-label={['Top', 'Left', 'Right'][i] + ' switch showing ' + (pointing[i] ? 'right, tap for left' : 'left, tap for right')}
          aria-disabled={rolling} onClick={() => !rolling && setPointing(pointing.map((n, j) => i === j ? 1 - n : n))}>
          <ArrowDown strokeWidth={4} style={{ rotate: (-sign * 45) + 'deg' }} />
          {i === change && guiding && <Hand />}
        </button>
      </div>
    })}
    {cups.map((x, i) => {
      const rank = order.indexOf(i)
      const awake = rank < delivered
      const hit = landing.cup === i
      return <button key={i} style={at(x, 86)} disabled={awake || rolling} onClick={() => aim(i)} aria-pressed={i === target}
        aria-label={`Cup ${i + 1} ${animal(i)} ${target === i ? 'target' : awake ? 'awake' : 'asleep'}`}
        className={'du-pos du-cup' + (i === target ? ' du-ring' : '')}>
        <span key={'toy-' + (hit ? landing.count : 0)} className={'du-toy ' + (awake ? 'du-up ' : '') + (hit ? 'du-jiggle' : '')}>
          <Art name={animal(i)} />
          {rank < 0 && <Crown className="du-crown" fill="#ffca31" stroke="#a75412" />}
          {!awake && <svg viewBox="0 0 60 22" className="du-mask" aria-hidden>
            <rect x="1" y="1" width="58" height="20" rx="8" fill="#444471" stroke="white" strokeWidth="2"/>
            <path d="M10 10Q16 18 22 10 M38 10Q44 18 50 10" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"/>
          </svg>}
        </span>
        <span key={'front-' + landing.count} className={'du-cup-front' + (i === target && landing.count && !landing.woke ? ' du-try-cup' : '')}>
          {awake ? <Check /> : <Star fill={i === target ? '#ffe548' : 'none'}/>}
        </span>
        {hit && landing.woke && <Burst key={'hit-'+landing.count} />}
        {hit && !awake && <i className="du-sleep-bubble" key={'sleep-'+landing.count} />}
      </button>
    })}
    <button className="du-pos du-launch" aria-label="Drop marble" aria-disabled={rolling} style={at(50, 11)} onClick={drop}>
      {!rolling && delivered !== 3 && <span className="du-ball" />}
      {change === -1 && guiding && delivered < 3 && <Hand />}
    </button>
    {rolling && <span className="du-pos du-ball du-roll" style={{ '--fork': junctions[pointing[0] + 1][0] + '%', '--cup': cups[destination] + '%' } as CSSProperties} />}
    {delivered === 3 && <span className="du-pos du-ball du-toss" />}
  </Stage>
}
