import { useRef, useState, type PointerEvent } from 'react'
import { Art, type GameProps } from '../../kit'
import { HintHand, Sticker, range, shuffle } from './common'

function Egg({ hatchling, ready, hatched }: { hatchling: string, ready: boolean, hatched: boolean }) {
  return <div className={'ac-egg' + (ready && !hatched ? ' ac-sway' : '')}>
    <svg viewBox="0 0 180 215" aria-hidden="true">
      <path d="M7 136C5 73 51 9 90 9S175 73 173 136C169 235 11 235 7 136" fill="#ffffcc" stroke="#978350" strokeWidth="5" />
      {[[62, 58, 16], [120, 71, 12], [89, 114, 22], [34, 128, 13], [126, 158, 19], [63, 173, 14]].map(([x, y, r]) =>
        <circle key={x} cx={x} cy={y} r={r} fill="#7ccfa2" />)}
      {ready && <path d="M95 10L78 43L97 62L82 83L98 98" fill="none" stroke="#764a39" strokeWidth="5" />}
    </svg>
    {hatched && <div className="ac-hatchling">
      <Art name={hatchling} />
      <svg viewBox="0 0 180 90" aria-hidden="true">
        <path d="M8 16L38 35L69 12L95 37L119 9L145 34L172 16C166 105 13 105 8 16" stroke="#978350" strokeWidth="5" fill="#ffffcc" />
        <circle cx="69" cy="49" r="13" fill="#7ccfa2" />
        <circle cx="125" cy="51" r="10" fill="#7ccfa2" />
      </svg>
    </div>}
  </div>
}

export function DinoDig({ round, win }: GameProps) {
  const columns = round ? 4 : 3
  const cells = columns * 3
  const [footprint] = useState(() => Math.floor(Math.random() * cells))
  const [treasures] = useState(() => shuffle(['spiral-shell', 'gem-stone', 'feather', 'bone', 'rock', 'blossom']))
  const [cleared, uncover] = useState<number[]>([])
  const [hatched, crack] = useState(false)
  const [hint, guide] = useState(false)
  const brush = useRef<number | null>(null)
  const touchedEgg = useRef(false)
  const ready = cleared.length === cells
  const next = range(cells).find(i => !cleared.includes(i))
  function dig(id: number) {
    uncover(prev => prev.includes(id) ? prev : [...prev, id])
  }
  function sweep(e: PointerEvent<HTMLDivElement>, start: boolean) {
    if (ready || (!start && brush.current !== e.pointerId)) return
    const box = e.currentTarget.getBoundingClientRect()
    const col = Math.floor(columns * (e.clientX - box.left) / box.width)
    const row = Math.floor(3 * (e.clientY - box.top) / box.height)
    if (col < 0 || col >= columns || row < 0 || row >= 3) return
    const id = row * columns + col
    if (start) {
      brush.current = e.pointerId
      e.currentTarget.setPointerCapture(e.pointerId)
      guide(cleared.includes(id))
    }
    dig(id)
  }
  return <div className="ac-stage ac-dig">
    <Sticker x={9} y={13} width="min(27cqw, 142px)" name="palm-tree" rotate={-15} />
    <Sticker x={88} y={12} width="min(21cqw, 104px)" name="sun" />
    <div className="ac-dig-site">
      <div className="ac-sand" style={{ gridTemplateColumns: 'repeat(' + columns + ', 1fr)' }}
        onPointerDown={e => sweep(e, true)} onPointerMove={e => sweep(e, false)}
        onLostPointerCapture={e => { if (brush.current === e.pointerId) brush.current = null }}>
        <Egg hatchling={['sauropod', 't-rex', 'dragon-face'][round % 3]} ready={ready} hatched={hatched} />
        {[[14, 16], [86, 17], [14, 84], [86, 83]].map(([x, y], i) =>
          <Sticker key={i} name={treasures[i]} width="min(17%, 96px)" x={x} y={y} rotate={i % 2 ? 19 : -21} effect={hatched ? 'ac-hop' : ''} />)}
        {range(cells).map(i => {
          const open = cleared.includes(i)
          const starting = !cleared.length && i === footprint
          return <button key={i} className={open ? 'ac-swept' : 'ac-patch'} aria-label={'Brush sand ' + (i + 1)}
            disabled={open} onClick={e => { if (e.detail === 0) dig(i) }}>
            {open ? <Sticker name="sparkles" x={50} y={50} width={66} effect="ac-dust" /> :
              i === footprint ? <Sticker name="paw-prints" x={48} y={51} width={56} rotate={-12} /> :
                <span className="ac-sand-grains" />}
            {(starting || (hint && i === next)) && <Sticker name="paintbrush" x={68} y={33} width="min(16cqw, 82px)" effect="ac-sway" />}
          </button>
        })}
        {ready && !hatched && <button className="ac-hatch" aria-label="Hatch egg"
          onPointerDown={() => { touchedEgg.current = true }}
          onPointerCancel={() => { touchedEgg.current = false }}
          onClick={e => {
            // The final brush stroke can produce a synthetic click on the newly revealed egg.
            if (e.detail && !touchedEgg.current) return
            crack(true)
            win()
          }}>
          <HintHand />
        </button>}
      </div>
    </div>
    <Sticker x={5} y={96} width="min(20cqw, 108px)" name="herb" />
    <Sticker x={94} y={93} width="min(25cqw, 137px)" name="rock" />
  </div>
}
