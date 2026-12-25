import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeftRight, Eye, EyeClosed, RotateCcw } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, Hand, range, reduced, Scene, Sparkles, useAction } from './shared'
import './walnut.css'

const snacks = ['strawberry', 'peanuts', 'pear', 'carrot', 'cherries', 'chestnut', 'red-apple', 'grapes', 'mushroom']
function Chipmunk() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="fj-shade">
      <g stroke="#713523" strokeWidth="2.8" strokeLinejoin="round">
        <path d="M56 77C81 88 100 50 86 31Q68 10 60 41Q86 40 56 77Z" fill="#af5632" />
        <path d="M76 37Q100 56 67 72" fill="none" stroke="#ffd48c" strokeWidth="5" />
        <ellipse cx="46" cy="72" rx="24" ry="23" fill="#d87932" />
        <ellipse cx="46" cy="76" rx="16" ry="17" fill="#ffeac0" stroke="none" />
        {[24, 68].map(x => (
          <g key={x}>
            <circle cx={x} cy="23" r="13" fill="#d87932" />
            <circle cx={x} cy="23" r="8" fill="#fd9c88" />
            <ellipse cx={x} cy="87" rx="11" ry="7" fill="#ca6938" />
          </g>
        ))}
        <path d="M46 15C8 15 0 66 44 66C92 66 82 15 46 15Z" fill="#eb9548" />
      </g>
      <path d="M29 22L37 29L34 19L42 28V16H48L50 28L56 17L61 19L54 33" fill="#8f4727" />
      <path d="M16 40Q41 55 46 43Q57 54 75 40C77 71 15 71 16 40Z" fill="#ffecc2" />
      {[29, 62].map(x => (
        <g key={x}>
          <ellipse cx={x} cy="38" rx="5" ry="6" fill="#352130" />
          <circle cx={x - 1.6} cy="36" r="2" fill="white" />
          <ellipse cx={x} cy="50" rx="5" ry="3" fill="#fa8575" />
          <ellipse cx={x} cy="70" rx="7" ry="8" fill="#ec934d" stroke="#8f4224" strokeWidth="2" />
        </g>
      ))}
      <rect x="41" y="52" width="9" height="8" rx="2" fill="white" />
      <path d="M39 44Q46 40 53 44Q46 54 39 44M37 50Q41 57 46 49Q50 57 55 50" fill="#412b31" stroke="#412b31" strokeWidth="1.5" />
    </svg>
  )
}
function Shell({ food, up }: { food: string; up: boolean }) {
  return (
    <span className={'fj-full fj-shell' + (up ? ' fj-open' : '')}>
      <svg viewBox="0 0 100 100" aria-hidden>
        <path d="M4 73Q11 19 50 15Q94 20 96 73C89 94 13 94 4 73Z" fill="#c36b36" stroke="#75412e" strokeWidth="4" />
        <path d="M9 65Q21 19 50 18Q82 22 91 65Q47 75 9 65Z" fill="#ed9d4c" />
        {[-1, 1].map(side => (
          <g key={side} transform={`translate(50 0) scale(${side} 1)`} fill="none" strokeLinecap="round">
            <path d="M5 22Q27 27 31 64M27 33Q38 42 39 61" stroke="#aa5026" strokeWidth="3.7" />
            <path d="M7 25Q21 31 26 58M29 42L34 57" stroke="#ffce72" strokeWidth="3" />
          </g>
        ))}
        <ellipse cx="50" cy="51" rx="23" ry="25" fill="#fff1bc" stroke="#7f412a" strokeWidth="2.8" />
        <path d="M8 72Q55 85 92 72" fill="none" stroke="#ffbd64" strokeWidth="4" strokeLinecap="round" />
      </svg>
      {food ? <Art name={food} size="40%" className="fj-at" style={at(50, 50)} /> :
        <span className="fj-at fj-closed-eye" style={at(50, 50)}><EyeClosed /></span>}
    </span>
  )
}

export function WalnutWiggle({ round, win }: GameProps) {
  const [gifts, give] = useState<string[]>([])
  const [stage, set] = useState<'look' | 'guess' | 'gift'>('look')
  const [opened, open] = useState<number[]>([])
  const [hidden, hide] = useState(false)
  const leftmost = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    if (stage === 'guess') leftmost.current?.focus({ preventScroll: true })
  }, [stage])
  const { busy, run } = useAction()
  const n = gifts.length,
    count = n || round % 3 ? 3 : 2
  const home = (round + n) % count
  const target = gifts.at(-1) ?? snacks[round % snacks.length]
  const choices = snacks.filter(f => f !== target)
  const foods = range(count).map(i => (i === home ? target : choices[(i + n + round) % choices.length]))
  const first = (home + 1 + ((round + n) % (count - 1))) % count
  const second = n === 2 || (count === 3 && round % 3 > 0 && n >= 1)
  const last = second ? 3 - home - first : first
  const middleAt = (i: number) => i === home ? first : i === first ? home : i
  const finalAt = (i: number) => middleAt(i) === first ? last : middleAt(i) === last ? first : middleAt(i)
  const order = range(count)
  if (stage === 'guess') order.sort((a,b) => finalAt(a) - finalAt(b))
  const x = (i: number) => 50 + (i - (count - 1) / 2) * (count === 2 ? 43 : 32)
  function shuffle() {
    if (busy) return
    set('look')
    open([])
    // With no movement to follow, offer the shuffled layout as a still
    // picture before covering the clues. Watch again repeats the same view.
    run(second ? 2190 : 1290, () => set('guess'), hidden ? 2200 : 35)
  }
  function lift(i: number) {
    if (stage !== 'guess' || busy) return
    if (i === home) set('gift')
    else if (!opened.includes(i)) open([...opened, i])
  }
  return (
    <Scene id="walnut-wiggle">
      {n === 3 ? (
        <div className="fj-at fj-chip-finish" style={at(50, 57, 51)}>
          <Chipmunk />
          {gifts.map((food, i) => (
            <span
              className="fj-at fj-juggle"
              key={i}
              style={{ ...at(50 + 65 * (i - 1), i === 1 ? -24 : 16, 21), animationDelay: -i * 0.6 + 's' }}
            >
              <Art name={food} />
            </span>
          ))}
          <Sparkles />
        </div>
      ) : (
        <>
          <div className="fj-at fj-nut-memory" style={at(50, 13)} role="img" aria-label={'Follow ' + target}>
            <span className="fj-nut-target">
              <Chipmunk />
              <Art name={target} />
            </span>
            {foods.map(food => (
              <span key={food} className={food === target ? 'fj-match' : ''}>
                <Art name={food} />
              </span>
            ))}
          </div>
          {order.map(i => {
            const food = foods[i]
            const middle = middleAt(i)
            const destination = finalAt(i)
            const up = i === home ? !busy && (stage !== 'guess' || (!hidden && !!opened.length)) : opened.includes(i)
            const preview = busy && reduced()
            const covered = hidden && !preview && (busy || (stage === 'guess' && !up))
            const move = (from: number, to: number) => (from === to ? 0 : from < to ? -11 : 11)
            const motion = {
              '--start': x(i) + '%',
              '--middle': x(middle) + '%',
              '--end': x(destination) + '%',
              '--lift1': move(i, middle) + '%',
              '--lift2': move(middle, destination) + '%',
            }
            return (
              <button
                key={i}
                ref={destination === 0 ? leftmost : undefined}
                className={'fj-at fj-walnut' + (busy && !preview ? ' fj-swap' : '')}
                style={{ ...motion, ...at(x(stage === 'look' && !preview ? i : destination), 53, count === 2 ? 36 : 31) }}
                disabled={stage !== 'guess' || busy}
                aria-label={covered ? 'Lift mystery shell ' + (destination + 1) : 'Lift ' + food + ' shell'}
                onClick={() => lift(i)}
              >
                <span className="fj-nut-shadow" />
                {up &&
                  (i === home ? (
                    <span className="fj-at fj-pop" style={at(50, 60, 24)}>
                      <Chipmunk />
                    </span>
                  ) : (
                    <Art name="mushroom" size="52%" />
                  ))}
                <Shell food={covered ? '' : food} up={up} />
                {!hidden && i === home && stage === 'guess' && !busy &&
                  <span className={'fj-full' + (!opened.length ? ' fj-requested' : '')}><Hand /></span>}
              </button>
            )
          })}
          <div className="fj-tray">
            {stage !== 'gift' && (
              <button className="fj-tile" aria-pressed={hidden} aria-disabled={busy}
                aria-label={hidden ? 'Show snack clues' : 'Hide snack clues'}
                onClick={() => { if (!busy) hide(!hidden) }}>
                {hidden ? <EyeClosed /> : <Eye />}
                {hidden && opened.length > 0 && <Hand later />}
              </button>
            )}
            {stage === 'gift' ? (
              [0, 1].map(i => {
                const food = choices[(i + n * 2 + round + 2) % choices.length]
                return (
                  <button
                    key={food}
                    className="fj-tile"
                    aria-label={'Give ' + food}
                    onClick={() => {
                      give([...gifts, food])
                      set('look')
                      open([])
                      if (n === 2) win()
                    }}
                  >
                    <Art name={food} />
                    {!i && <Hand />}
                  </button>
                )
              })
            ) : (
              <button
                className="fj-tile fj-go"
                aria-label={stage === 'look' ? 'Swap shells' : 'Watch again'}
                aria-disabled={busy}
                onClick={shuffle}
              >
                {stage === 'look' ? <ArrowLeftRight /> : <RotateCcw />}
                {stage === 'look' && !busy && <Hand />}
              </button>
            )}
            {gifts.map((gift, i) => (
              <span key={i} className="fj-nut-gift">
                <Art name={gift} />
              </span>
            ))}
          </div>
        </>
      )}
    </Scene>
  )
}
