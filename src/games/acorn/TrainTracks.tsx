import { useLayoutEffect, useRef, useState } from 'react'
import { Art, Done, useStageHint, type GameProps } from '../../kit'
import { HintHand, Sticker, shuffle } from './common'

const rails = {
  straight: 'M 0 50 H 100', upright: 'M 50 0 V 100',
  'top left': 'M 0 50 A 50 50 0 0 0 50 0',
  'bottom right': 'M 50 100 A 50 50 0 0 1 100 50',
  'bottom left': 'M 0 50 A 50 50 0 0 1 50 100',
  'top right': 'M 50 0 A 50 50 0 0 0 100 50',
}
type Rail = keyof typeof rails
type Cell = [number, number, Rail]
const mountain: Cell[] = [
  [0, 2, 'straight'], [1, 2, 'top left'], [1, 1, 'upright'], [1, 0, 'bottom right'],
  [2, 0, 'straight'], [3, 0, 'bottom left'], [3, 1, 'upright'], [3, 2, 'top right'], [4, 2, 'straight'],
]

// Stop in the center of each rail, including the offset midpoint of a bend.
function enginePosition([x, y, rail]: Cell) {
  const offsetX = rail.endsWith('left') ? -.15 : rail.endsWith('right') ? .15 : 0
  const offsetY = rail.startsWith('top') ? -.15 : rail.startsWith('bottom') ? .15 : 0
  return { left: (x + offsetX) * 20 + '%', top: (y + offsetY) * 100 / 3 + '%' }
}

function Track({ shape, gap = false }: { shape: Rail; gap?: boolean }) {
  const d = rails[shape]
  return <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
    {gap ? <path d={d} stroke="#695532" strokeWidth="18" strokeDasharray="12 7" /> : <>
      <path d={d} stroke="#aa6737" strokeWidth="58" strokeDasharray="12 8" />
      <path d={d} stroke="#ecc78b" strokeWidth="58" strokeDasharray="5 15" />
      <path d={d} stroke="#495e6d" strokeWidth="41" />
      <path d={d} stroke="#b3c5ca" strokeWidth="36" />
      <path d={d} stroke="#495e6d" strokeWidth="28" />
      <path d={d} stroke="#daa15e" strokeWidth="20" />
      <path d={d} stroke="#77593f" strokeWidth="20" strokeDasharray="10 10" />
    </>}
  </svg>
}

export function TrainTracks({ round, win }: GameProps) {
  const valley = round % 2 === 1
  const route: Cell[] = !valley ? mountain : mountain.map(([x, y, rail]) =>
    [x, 2 - y, rail.replace(/^(top|bottom)/, v => v === 'top' ? 'bottom' : 'top') as Rail])
  const gaps = [[1, 4], [1, 3, 6], [1, 3, 5, 7]][Math.min(2, round)]
  const [choices] = useState(() => gaps.map(i => {
    const rail = route[i][2]
    const others = (Object.keys(rails) as Rail[]).filter(r => r !== rail)
    return shuffle([rail, ...shuffle(others).slice(0, round ? 2 : 1)])
  }))
  const [step, move] = useState(0)
  const [miss, setMiss] = useState({ tries: 0, shape: '' })
  const finished = step === gaps.length
  const [returning, depart] = useState(false)
  const [driver, choose] = useState(0)
  const [moving, rideInProgress] = useState(false)
  const gap = gaps[step]
  const engine = useRef<HTMLDivElement>(null)
  const stop = returning ? 0 : finished ? route.length - 1 : gap - 1
  const from = returning ? route.length - 1 : step ? gaps[step - 1] - 1 : 0
  useLayoutEffect(() => {
    if (stop === from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const frames = (returning ? [...route].reverse() : route.slice(from, stop + 1)).map(enginePosition)
    const ride = engine.current?.animate(frames, { duration: returning ? 1000 : 540, easing: 'ease-in-out' })
    if (!ride) return
    rideInProgress(true)
    ride.onfinish = () => rideInProgress(false)
    return () => { ride.onfinish = null; ride.cancel() }
  }, [stop, from, returning])
  const guests = [0, 1, 2].map(n => ['frog', 'fox', 'panda', 'koala'][(round + n) % 4])
  const guest = guests[driver]
  useStageHint(finished && !moving ? 'train-passenger' : undefined, guest)
  function place(shape: Rail) {
    if (shape !== route[gap][2]) {
      setMiss({ tries: miss.tries + 1, shape })
      return
    }
    move(step + 1)
    setMiss({ tries: 0, shape: '' })
  }
  return <div className="ac-stage ac-train">
    <div className="ac-map" data-valley={valley}>
      <div className="ac-landmarks">
      <Sticker name="deciduous-tree" x={7} y={16} width={16} />
      <Sticker name="evergreen-tree" x={17} y={32} width={11} />
      <Sticker name="house-with-garden" x={91} y={19} width={19} />
      <Sticker name="sunflower" x={45} y={66} width={9} />
      <Sticker name="sunflower" x={55} y={60} width={7} />
      <Sticker name="tulip" x={8} y={57} width={7} />
      <Sticker name="triangular-flag" x={96} y={68} width={10} />
      </div>
      {route.map(([x, y, shape], i) => {
        const broken = gaps.slice(step).includes(i)
        const style = { left: 20 * x + '%', top: y * 100 / 3 + '%' }
        if (gap === i) return <button key={i} style={style} aria-label="Show matching track" className="ac-rail ac-active-rail"
          onClick={() => setMiss({ tries: 2, shape: '' })}>
          <div className={miss.tries ? 'ac-sway' : ''}><Track shape={shape} gap /></div>
        </button>
        return <div key={i} style={style} className={'ac-rail' + (broken ? ' ac-rail-gap' : '')}>
          <Track shape={shape} gap={broken} />
        </div>
      })}
      <div ref={engine} className="ac-engine" data-return={returning} style={enginePosition(route[stop])}>
        <Sticker name="locomotive" x={50} y={46} width={97} />
        <Sticker key={step} name="cloud" x={12} y={20} width={36} effect="ac-steam" />
        {finished && (!moving || returning) && <Sticker key={guest} name={guest} x={returning ? 76 : 24} y={10} width={61} effect="ac-pop" />}
      </div>
      {!finished && <span className="ac-passenger">
        <Sticker name={guest} x={50} y={50} width={100} effect="ac-hop" />
      </span>}
    </div>
    {finished ? <div className="ac-action-row ac-visitors">
      {guests.map((name, i) => <button className="ac-tile" key={name} autoFocus={i === 0} aria-label={'Board ' + name}
        aria-pressed={i === driver} onClick={() => choose(i)}><Art name={name} size="80%"/></button>)}
      <Done disabled={moving} onClick={() => { depart(true); win() }}>{!moving && <HintHand delay={2}/>}</Done>
    </div> : <div className="ac-action-row ac-rail-options">
      {choices[Math.min(step, gaps.length - 1)].map(shape => {
        const hint = !finished && shape === route[gap][2]
        return <button key={step + shape} className="ac-tile" disabled={moving} aria-label={'Lay ' + shape + ' track'} onClick={() => place(shape)}>
          <div key={miss.tries} className={miss.shape === shape ? 'ac-wiggle' : ''}><Track shape={shape} /></div>
          {hint && <HintHand key={step + '-' + miss.tries} delay={miss.tries >= 2 ? 0 : (step ? 5 : 1)} />}
        </button>
      })}
    </div>}
  </div>
}
