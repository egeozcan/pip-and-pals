import { useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, Star } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, colors, Hand, pals, range, Scene, Sparkles, Tick, useAction } from './shared'
import './wheel.css'

export function StarSeats({ round, win, hintTarget }: GameProps) {
  const size = round % 3 === 0 ? 4 : 5
  const direction = round % 3 === 2 ? -1 : 1
  const [picked, pick] = useState(-1)
  const [turns, turn] = useState(0)
  const [help, nudge] = useState(0)
  const [count, countStep] = useState(0)
  const [rides, board] = useState<{ seat: number; rider: number }[]>([])
  const { busy, run } = useAction()
  const done = rides.length === 3
  const animals = range(3).map(i => pals[(round * 3 + i) % pals.length])
  const riders = rides.map(r => r.rider)
  const waiting = animals.findIndex((_, i) => !riders.includes(i))
  const seatAt = (step: number) => (turns + step) % size
  const available = range(size).filter(i => i > 0 && !rides.some(r => r.seat === seatAt(i)))
  const wanted = [
    [1, 2, 3],
    [2, 4, 3],
    [1, 3, 4],
  ][round % 3][rides.length]
  const target = available.includes(wanted) ? wanted : (available.at(-1) ?? 1)
  const stepAngle = (direction * 360) / size
  function coordinate(step: number, radius = 36) {
    const theta = (step * stepAngle * Math.PI) / 180
    return at(50 + radius * Math.sin(theta), 50 + radius * Math.cos(theta))
  }
  function sit(i: number) {
    if (busy || done) return
    if (picked < 0 || i !== seatAt(target)) return nudge(help + 1)
    turn(turns + target)
    nudge(0)
    countStep(0)
    run(780, () => {
      board([...rides, { seat: i, rider: picked }])
      pick(-1)
      if (rides.length === 2) win()
    })
  }
  const Arrow = direction === 1 ? ArrowRight : ArrowLeft
  const rotate = turns * stepAngle
  return (
    <Scene id="star-seats">
      {hintTarget && !done && createPortal(<>
        <Art name={animals[picked < 0 ? waiting : picked]} size={30} />
        <Star size={24} fill="#ffcc30" stroke="#c47700" />
        <Arrow size={23} strokeWidth={3} />
        <span className="fj-clue-count">{range(target).map(i => <i key={i}/>)}</span>
      </>, hintTarget)}
      <div className="fj-at fj-wheel" style={at(50, done ? 50 : 38)}>
        <svg viewBox="0 0 100 100" aria-hidden className="fj-full">
          <path d="M22 96H78M37 95L50 49L63 95" stroke="#975340" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M22 95H78M37 94L50 49L63 94" stroke="#ffac59" strokeWidth="4" strokeLinecap="round" fill="none" />
        </svg>
        <div className={'fj-full' + (done ? ' fj-wheel-spin' : '')}>
          <div className="fj-full fj-rotor" style={{ rotate: rotate + 'deg' }}>
            <svg viewBox="0 0 100 100" aria-hidden>
              <circle cx="50" cy="50" r="36" stroke="#6b4970" fill="#ffefdbad" strokeWidth="5" />
              <circle cx="50" cy="50" r="36" stroke="#ffcc58" fill="none" strokeWidth="2" strokeDasharray=".6 4" strokeLinecap="round" />
              {range(size).map(i => (
                <g key={i} transform={`rotate(${-i * stepAngle} 50 50)`}>
                  <path d="M50 50V86" stroke="#934c7a" strokeWidth="4" />
                  <path d="M50 50V86" stroke="#ffd19e" strokeWidth="1.8" />
                </g>
              ))}
            </svg>
            {range(size).map(i => {
              const rider = rides.find(r => r.seat === i)
              const right = i === seatAt(target)
              return (
                <button
                  key={i}
                  className="fj-at fj-cabin"
                  style={{ ...coordinate(i), rotate: -rotate + 'deg' }}
                  aria-label={`Cabin ${i + 1}, ${(i - turns % size + size) % size} stops from the star, ${rider ? animals[rider.rider] : 'empty'}`}
                  aria-disabled={busy}
                  onClick={() => sit(i)}
                >
                  <span className={'fj-full' + (done ? ' fj-wheel-upright' : '')}>
                    <span className="fj-full fj-pod" style={{ background: colors[i] }}>
                      <span>{rider && <Art name={animals[rider.rider]} className="fj-pop" />}</span>
                    </span>
                    {right && picked >= 0 && !busy && <Hand key={help} later={!help && count < target} left={direction === 1} />}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
        {!done && !busy && (
          <>
            <span className="fj-at fj-gate-star" style={at(50, 72, 8)}>
              <Star fill="#ffcd33" />
            </span>
            <span className="fj-at fj-rim-arrow" style={{ ...coordinate(0.46, 36), rotate: -stepAngle * 0.46 + 'deg' }}>
              <Arrow strokeWidth={4} />
            </span>
            {range(target).map(i => {
              const theta = (i + 1) * stepAngle * Math.PI / 180
              const radius = 73 * .235
              const from = (i - (target - 1) / 2) * 6.5 - 30
              return (
                <span key={i + '-' + picked} className={'fj-at fj-step-bead' + (i < count ? ' fj-counted' : ' fj-from-ticket')}
                  style={{
                    ...coordinate(i + 1, 23.5),
                    '--from-x': from - radius * Math.sin(theta) + 'cqmin',
                    '--from-y': 'calc(49cqh + ' + (4 - radius * Math.cos(theta)) + 'cqmin)',
                    animationDelay: i * .24 + 's',
                  } as CSSProperties}>
                  {i < count && <b className="fj-pop">{i + 1}</b>}
                </span>
              )
            })}
          </>
        )}
        <div className="fj-at fj-operator" style={at(50, 50)}>
          <Art name={picked < 0 ? 'mouse-face' : animals[picked]} />
          {done && <Sparkles />}
        </div>
      </div>
      {!done && (
        <div className="fj-tray">
          <button className={'fj-ticket' + (picked >= 0 && !busy ? ' fj-ticket-pulse' : '')} aria-label={`Count ${target} ${direction === 1 ? 'right' : 'left'}`}
            aria-description={count + ' of ' + target + ' stops'} aria-disabled={busy}
            onClick={() => { if (!busy) countStep((count + 1) % (target + 1)) }}>
            <span>
              <Star fill="#ffbb27" />
              <Arrow strokeWidth={4} />
              <b>{target}</b>
            </span>
            <span>
              {range(target).map(i => (
                <i key={i} className={'fj-step-bead' + (i < count ? ' fj-counted' : '')} />
              ))}
            </span>
          </button>
          {animals.map((name, i) => (
            <button
              key={i}
              className="fj-tile"
              disabled={riders.includes(i)}
              aria-disabled={busy}
              aria-label={'Ride with ' + name}
              aria-pressed={i === picked}
              onClick={() => {
                if (!busy) {
                  pick(i)
                  nudge(0)
                }
              }}
            >
              <Art name={name} />
              {(i === picked || riders.includes(i)) && <Tick />}
              {i === waiting && picked < 0 && <Hand key={help} later={!help && rides.length > 0} />}
            </button>
          ))}
        </div>
      )}
    </Scene>
  )
}
