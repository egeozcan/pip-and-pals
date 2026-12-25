import { useRef, useState } from 'react'
import { ArrowRight, ArrowUpFromLine, Check, Star } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, Hand, range, reduced, Scene, Sparkles, Tick, useAction } from './shared'
import './skate.css'

const prizes = ['rainbow', 'shooting-star', 'rocket', 'soccer-ball', 'basketball', 'baseball', 'ringed-planet', 'comet', 'gem-stone']
const helmets = ['#ed5579', '#08b5b2', '#9154e7']

function Rider({ round, badges = [] }: { round: number; badges?: string[] }) {
  const fur = ['#939bb6', '#ee9451', '#b8744b'][round % 3]
  return (
    <span className="fj-full fj-shade">
      <svg viewBox="0 0 96 108" aria-hidden>
        <g stroke="#402a45" strokeWidth="3" strokeLinejoin="round">
          <path d="M37 78Q4 98 4 54Q19 67 36 58" fill={fur} />
          <path d="M14 61Q12 72 26 81M23 60L34 73" fill="none" strokeWidth="6" />
          <path d="M33 87L45 69L64 88" fill="none" strokeWidth="10" strokeLinecap="round" />
          <path d="M36 53L64 55L63 76Q44 82 32 71Z" fill="#ffd34d" />
          <path d="M35 60L20 66M61 60L78 62" fill="none" strokeWidth="8" strokeLinecap="round" />
          <path d="M25 25Q13 1 36 13L64 13Q89-2 79 25Q97 65 51 64Q5 65 25 25" fill={fur} />
          <path d="M23 45Q30 28 51 40Q70 29 82 46Q61 56 50 50Q39 58 23 45" stroke="none" fill={round % 3 === 0 ? '#382f4b' : '#ffe6b7'} />
          <ellipse cx="52" cy="52" rx="14" ry="9" stroke="none" fill="#ffeacb" />
          <path d="M46 49Q52 45 58 49Q51 56 46 49" fill="#3c2a43" />
          <path d="M49 55Q53 59 56 55" strokeWidth="1.8" fill="none" />
          <path d="M19 30Q20 4 50 3Q84 2 85 29L92 32Q53 38 19 30Z" fill={helmets[round % 3]} />
          <path d="M30 22Q33 12 45 11" stroke="white" fill="none" strokeLinecap="round" />
          {[36, 67].map(x => (
            <g key={x}>
              <circle cx={x} cy="43" r="6" fill="#2c2532" stroke="white" strokeWidth="2" />
              <circle cx={x} cy="41" r="1.7" fill="white" stroke="none" />
              <circle cx={x - 6} cy="99" r="6" fill="#82e2da" />
            </g>
          ))}
          <path d="M9 85Q16 90 45 88Q77 90 89 83V90Q78 96 47 95Q7 97 9 85Z" fill="#fc764b" />
        </g>
      </svg>
      {badges.map((name, i) => (
        <Art key={name} name={name} size="24%" className="fj-at" style={at(32 + i * 21, 18)} />
      ))}
      {badges.length > 0 && <Art name={badges[0]} size="25%" className="fj-at" style={at(13, 64)} />}
    </span>
  )
}

const stops = [50, 69, 88]
const top = (height: number) => 58 - height * 13
export function SkateLab({ round, win }: GameProps) {
  const [height, raise] = useState(round % 3 === 0 ? 0 : 1)
  const [rug, switchTo] = useState(round % 3 === 2)
  const [order, save] = useState<number[]>([])
  const [last, record] = useState(-1)
  const [trick, flip] = useState(0)
  const [jump, chooseJump] = useState(false)
  const [hops, land] = useState<number[]>([])
  const { busy, run } = useAction()
  const rider = useRef<HTMLSpanElement>(null)
  const destination = Math.max(0, height - Number(rug))
  const stop = stops[destination]
  const done = order.length === 3
  const label = (i: number) => prizes[(round % 3) * 3 + i]
  const goal = stops.findIndex((_, i) => !order.includes(i))
  const blocked = rug && goal === 2
  const again = order.includes(destination)
  const ramp = done ? 70 : top(height)
  const lift = 9 + height * 5
  const jumpStart = 38 + (stop - 38) * .04
  const bonus = round % 3
  const sticker = bonus === 1 ? 'crown' : 'ribbon'
  function roll() {
    if (busy || done) return
    if (!reduced()) {
      // The wooden ramp is a quadratic Bézier. Traverse it with increasing
      // speed, then coast with constant deceleration to the predicted stop.
      const frames = range(61).map(i => {
        const t = i / 60
        const u = Math.min(1, t / 0.5) ** 1.5
        const coast = Math.max(0, (t - 0.5) * 2)
        const x = 12 * (1 - u) ** 2 + 2 * u * (1 - u) * 26 + 38 * u * u + (stop - 38) * (2 * coast - coast * coast)
        const air = jump ? Math.max(0, (x - jumpStart) / (stop - jumpStart)) : 0
        const y = 70 - (70 - top(height)) * (1 - u) ** 2 - lift * 4 * air * (1 - air)
        const lean = 20 * Math.sin(Math.PI * u) - 16 * Math.sin(Math.PI * 2 * air)
        return { left: x + '%', top: y + '%', transform: `rotate(${lean}deg) scaleY(${1 - 0.14 * Math.sin(Math.PI * u)})` }
      })
      rider.current?.animate(frames, { duration: 1200, easing: 'linear' })
    }
    run(1200, () => {
      record(destination)
      if (jump && !hops.includes(destination)) land([...hops, destination])
      if (again) flip(trick + 1)
      else {
        save([...order, destination])
        if (order.length === 2) win()
      }
    })
  }
  return (
    <Scene id="skate-lab">
      <div className="fj-at fj-park" style={at(50, 39)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="fj-full" aria-hidden>
          <path d={`M2 ${ramp}H12Q26 70 38 70L38 78H2Z`} fill="#ce824c" stroke="#7d3e2e" strokeWidth="1.7" />
          {range(4).map(i => (
            <path key={i} d={`M${6 + i * 7} ${Math.min(72, ramp + 4 + (i * (69 - ramp)) / 3)}V76`} stroke="#e9b568" strokeWidth="3" />
          ))}
          <path d={`M2 ${ramp}H12Q26 70 38 70H98`} stroke="#503853" strokeWidth="2.7" fill="none" strokeLinecap="round" />
          {rug && height > 0 && <path className="fj-brake" d={`M${stop} 73H${stops[height]}`} stroke="#ffdb42" strokeWidth="8" strokeLinecap="round" />}
          <path d="M39 73H98" stroke={rug ? '#c45382' : '#89ced8'} strokeWidth="4" />
          {rug && <path d="M39 73H98" stroke="#ffe0a6" strokeWidth="4" strokeDasharray="1 1.65" />}
          <path d={`M38 77H${stop}`} stroke="#1b727d" strokeWidth="1.5" strokeDasharray="2 2" />
          {jump && !done && (
            <path d={`M${jumpStart} 70Q${(jumpStart + stop)/2} ${70 - lift * 2} ${stop} 70`}
              fill="none" stroke="#903862" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="1 3" />
          )}
        </svg>
        {!done && <button className="fj-at fj-tile fj-jump" style={at(30, 16)}
          aria-label="Jump" aria-pressed={jump} aria-disabled={busy} onClick={() => { if (!busy) chooseJump(!jump) }}>
          <ArrowUpFromLine />{jump && <Tick />}
        </button>}
        {bonus > 0 && !done && !hops.includes(bonus) && (
          <span className="fj-at fj-air-prize" style={at((stops[bonus]+38)/2, 47-bonus*5, 11)} role="img"
            aria-label={'Jump to stop ' + (bonus+1) + ' for a ' + sticker}>
            <Art name={sticker} />
          </span>
        )}
        {stops.map((x, i) => (
          <span
            key={i}
            role="img"
            aria-label={'Stop ' + (i + 1) + (order.includes(i) ? ' collected' : '') + (last === i ? ' last' : '')}
            className={'fj-at fj-stop' + (i === destination ? ' fj-aimed' : '')}
            style={at(x, 84, 15)}
          >
            {hops.includes(i) ? <Star fill="#ffb430" /> : order.includes(i) ? <Check /> : <Art name={label(i)} />}
            {last === i && <i />}
          </span>
        ))}
        {!busy && !done && (
          <span className="fj-at fj-skater fj-ghost" style={at(stop, 70)}>
            <Rider round={round} />
          </span>
        )}
        <span ref={rider} className={'fj-at fj-skater' + (done ? ' fj-victory' : '')} style={done ? at(50, 70) : at(12, top(height))}>
          <span key={trick} className={'fj-full' + (trick ? ' fj-trick' : '')}>
            <Rider round={round} badges={order.map(label)} />
            {bonus > 0 && hops.includes(bonus) &&
              <Art name={sticker} className="fj-at fj-pop" size="38%" style={at(75, 12)} />}
          </span>
          {done && <Sparkles />}
        </span>
        <div className="fj-at fj-banner" style={at(done ? 50 : 65, 14)}>
          {range(3).map(i => (
            <span key={i}>{order[i] !== undefined && <Art name={label(order[i])} className="fj-pop" />}
              {hops.includes(order[i]) && <Star fill="#ffed4e" className="fj-at" style={at(50,72)} />}
            </span>
          ))}
        </div>
      </div>
      {!done && (
        <div className="fj-tray">
          {range(3).map(i => (
            <button
              key={i}
              className="fj-tile"
              aria-pressed={i === height}
              aria-disabled={busy}
              aria-label={'Ramp ' + (i + 1)}
              onClick={() => {
                if (!busy) raise(i)
              }}
            >
              <svg viewBox="0 0 42 42" aria-hidden>
                <path d={`M1 ${27 - i * 11}H8Q17 38 40 38H1Z`} fill={helmets[i]} stroke="#5b3350" strokeWidth="3" />
              </svg>
              {i === height && <Tick />}
              {!busy && again && !blocked && i === goal + Number(rug) && <Hand later />}
            </button>
          ))}
          {round % 3 !== 0 && (
            <button
              className="fj-tile"
              aria-label="Carpet"
              aria-pressed={rug}
              aria-disabled={busy}
              onClick={() => {
                if (!busy) switchTo(!rug)
              }}
            >
              <svg viewBox="0 0 52 48" aria-hidden>
                <g stroke="#833150" strokeWidth="2.7" strokeLinejoin="round">
                  <path d="M6 22L20 13L50 27L37 39Z" fill="#ef6793" />
                  <path d="M25 29L38 20M32 33L45 24" stroke="#ffe888" />
                  <path d="M3 19L16 8C27 3 35 17 26 24L14 33Z" fill="#fa92a4" />
                  <ellipse cx="11" cy="25" rx="9" ry="9.5" fill="#ffedb5" />
                  <path d="M15 27Q16 21 10 21Q6 23 10 26" fill="none" strokeLinecap="round" />
                </g>
              </svg>
              {rug && <Tick />}
              {!busy && blocked && again && <Hand />}
            </button>
          )}
          <button className="fj-tile fj-go" aria-label={'Roll to ' + (destination + 1)} aria-disabled={busy} onClick={roll}>
            <ArrowRight />
            {!busy && !again && <Hand left />}
          </button>
        </div>
      )}
    </Scene>
  )
}
