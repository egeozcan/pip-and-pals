import { useRef, useState, type PointerEvent } from 'react'
import { Art, sfx, useStageHint, type GameProps } from '../../kit'
import { HintHand, Sticker, range, shuffle } from './common'

const reactions: Record<string, [string, string]> = {
  feather: ['ac-sneeze', 'sweat-droplets'],
  'gem-stone': ['ac-jump', 'sparkles'],
  'spiral-shell': ['ac-tilt', 'bubbles'],
  blossom: ['ac-sway', 'two-hearts'],
  bone: ['ac-nod', 'red-heart'],
  rock: ['ac-wiggle', 'glowing-star'],
}

function Egg({ hatchling, ready, hatched, gift }: { hatchling: string, ready: boolean, hatched: boolean, gift?: string }) {
  return <div className={'ac-egg' + (ready && !hatched ? ' ac-sway' : '')}>
    <svg viewBox="0 0 180 215" aria-hidden="true">
      <path d="M7 136C5 73 51 9 90 9S175 73 173 136C169 235 11 235 7 136" fill="#ffffcc" stroke="#978350" strokeWidth="5" />
      {[[62, 58, 16], [120, 71, 12], [89, 114, 22], [34, 128, 13], [126, 158, 19], [63, 173, 14]].map(([x, y, r]) =>
        <circle key={x} cx={x} cy={y} r={r} fill="#7ccfa2" />)}
      {ready && <path d="M95 10L78 43L97 62L82 83L98 98" fill="none" stroke="#764a39" strokeWidth="5" />}
    </svg>
    {hatched && <div className="ac-hatchling">
      <Art name={hatchling} className={gift ? reactions[gift][0] : undefined} />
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
  const [keepsake, keep] = useState<number>()
  const [hint, guide] = useState(false)
  const brush = useRef<number | null>(null)
  const previous = useRef([0, 0])
  const touchedEgg = useRef<number | null>(null)
  const pressedGift = useRef<number | null>(null)
  const ready = cleared.length === cells
  const baby = ['sauropod', 't-rex', 'dragon-face'][round % 3]
  useStageHint(hatched ? 'give-treasure' : ready ? 'hatch-egg' : undefined, hatched ? treasures[0] : 'egg', baby)
  const next = range(cells).find(i => !cleared.includes(i))
  function dig(id: number) {
    uncover(prev => {
      if (prev.includes(id)) return prev
      sfx('rustle', { vol: 0.55, pitch: 0.92 + (prev.length % 5) * 0.08 })
      return [...prev, id]
    })
  }
  function sweep(e: PointerEvent<HTMLDivElement>, start: boolean) {
    if (ready || (!start && brush.current !== e.pointerId)) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = columns * (e.clientX - box.left) / box.width
    const y = 3 * (e.clientY - box.top) / box.height
    const col = Math.floor(x)
    const row = Math.floor(y)
    if (col < 0 || col >= columns || row < 0 || row >= 3) return
    const id = row * columns + col
    if (start) {
      brush.current = e.pointerId
      e.currentTarget.setPointerCapture(e.pointerId)
      guide(cleared.includes(id))
    }
    // Sample between pointer events so even a fast swipe clears a continuous path.
    const [px, py] = previous.current
    const steps = start ? 1 : Math.max(1, Math.ceil(Math.hypot(x-px,y-py)*3))
    for (let i=1;i<=steps;i++) {
      dig(Math.floor(py+(y-py)*i/steps)*columns + Math.floor(px+(x-px)*i/steps))
    }
    previous.current = [x,y]
  }
  return <div className="ac-stage ac-dig">
    <Sticker x={9} y={13} width="min(27cqw, 142px)" name="palm-tree" rotate={-15} />
    <Sticker x={88} y={12} width="min(21cqw, 104px)" name="sun" />
    <div className="ac-dig-site">
      <div className="ac-sand" data-drag="" style={{ gridTemplateColumns: 'repeat(' + columns + ', 1fr)' }}
        onPointerDown={e => sweep(e, true)} onPointerMove={e => sweep(e, false)}
        onLostPointerCapture={e => { if (brush.current === e.pointerId) brush.current = null }}>
        <Egg hatchling={baby} ready={ready} hatched={hatched} gift={keepsake === undefined ? undefined : treasures[keepsake]} />
        {keepsake !== undefined && <Sticker name={reactions[treasures[keepsake]][1]} x={72} y={28} width={16} effect="ac-pop"/>}
        {[[14, 16], [86, 17], [14, 84], [86, 83]].map(([x, y], i) =>
          hatched ? <button autoFocus={i === 0} className="ac-treasure" key={i} aria-label={'Give ' + treasures[i]}
            style={{ left: x+'%', top: y+'%' }}
            onPointerDown={e => { if (e.isPrimary) pressedGift.current = i }}
            onPointerCancel={() => { pressedGift.current = null }}
            onClick={e => {
              // A compatibility click following the hatch must not choose a present.
              if (e.detail && pressedGift.current !== i) return
              sfx('giggle', { vol: 0.75 })
              keep(i)
              win()
            }}>
            <Art name={treasures[i]} size="78%" className="ac-hop"/>
            {i === 0 && keepsake === undefined && <HintHand/>}
          </button> : <Sticker key={i} name={treasures[i]} width="min(17%, 96px)" x={x} y={y} rotate={i % 2 ? 19 : -21} />)}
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
        {ready && !hatched && <button autoFocus className="ac-hatch" aria-label="Hatch egg"
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return
            // Prevent the compatibility mouse press from blurring the newly focused gift.
            e.preventDefault()
            touchedEgg.current = e.pointerId
          }}
          onPointerCancel={e => { if (e.pointerId === touchedEgg.current) touchedEgg.current = null }}
          onPointerUp={e => {
            // Finish on release. A quick swipe can suppress the next synthetic touch click.
            if (e.pointerId !== touchedEgg.current) return
            touchedEgg.current = null
            const box = e.currentTarget.getBoundingClientRect()
            if (e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom) {
              sfx('click', { vol: 0.8 })
              sfx('yay', { vol: 0.78 })
              crack(true)
            }
          }}
          onClick={e => {
            if (!e.detail) {
              sfx('click', { vol: 0.8 })
              sfx('yay', { vol: 0.78 })
              crack(true)
            }
          }}>
          <HintHand />
        </button>}
        {keepsake !== undefined && <Sticker name={treasures[keepsake]} x={50} y={68} width={19} effect="ac-pop"/>}
      </div>
    </div>
    <Sticker x={5} y={96} width="min(20cqw, 108px)" name="herb" />
    <Sticker x={94} y={93} width="min(25cqw, 137px)" name="rock" />
  </div>
}
