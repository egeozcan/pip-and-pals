import { useState } from 'react'
import { Art, playScale, sfx, useStageHint, type GameProps } from '../../kit'
import { HintHand, Meadow, Sticker, range, shuffle } from './common'

const accessories = ['crown', 'ribbon', 'billed-cap', 'cherry-blossom']
const tricks = ['ac-twirl', 'ac-jump', 'ac-tilt', 'ac-wiggle']

function Bunny({ buddy, fed }: { buddy: number, fed: boolean }) {
  const fur = ['#fffefa', '#e7dcff', '#ffd5ab', '#d2e8fc'][buddy]
  return <span className="ac-bunny">
    <svg viewBox="0 0 124 142" width="100%" aria-hidden="true">
      <g fill={fur} stroke="#7f585c" strokeWidth="3" strokeLinejoin="round">
        <path d="M37 68C-9 -4 43 -28 52 60M87 68C133 -4 81 -28 72 60" />
        <path d="M37 61Q26 26 31 25Q36 23 43 57M87 61Q98 26 93 25Q88 23 81 57" fill="#ffb5cc" stroke="none" />
        <path d="M12 95C12 28 112 28 112 95C112 140 12 140 12 95" />
        <ellipse cx="30" cy="130" rx="14" ry="9" />
        <ellipse cx="94" cy="130" rx="14" ry="9" />
      </g>
      <g stroke="#553742" strokeWidth="6" strokeLinecap="round" fill="none">
        <path d={fed ? 'M32 84Q39 76 46 84M78 84Q85 76 92 84' : 'M38 81V86M86 81V86'} />
        <path d="M53 103Q58 108 62 100Q66 108 71 103" strokeWidth="3" />
      </g>
      <path d="M55 92Q62 89 69 92Q65 100 62 100Q59 100 55 92" fill="#e07285" />
      <ellipse cx="30" cy="97" rx="9" ry="5" fill="#ff9ea9" />
      <ellipse cx="94" cy="97" rx="9" ry="5" fill="#ff9ea9" />
    </svg>
    <Sticker x={51} y={31} width={34} name={accessories[buddy]} rotate={-10} />
  </span>
}

export function BunnyPicnic({ round, win }: GameProps) {
  const count = Math.min(4, round + 2)
  const [family] = useState(() => shuffle(range(4)).slice(0, count))
  const [parade, setParade] = useState<number[]>([])
  const [performer, repeat] = useState({ id: -1, turn: 0 })
  const [request, hint] = useState(false)
  const [leader, lead] = useState<number>()
  const left = count - parade.length
  useStageHint(!left ? 'bunny-leader' : undefined)
  const hungry = family.find(id => !parade.includes(id))
  function share(id: number) {
    if (!left) {
      sfx('yay', { vol: 0.8 })
      lead(id)
      setParade([id, ...parade.filter(b => b !== id)])
      win()
      return
    }
    if (parade.includes(id)) {
      sfx('giggle', { vol: 0.65, pitch: 1.05 })
      hint(true)
      repeat({ id, turn: performer.turn + 1 })
      return
    }
    sfx('munch', { vol: 0.72 })
    playScale(parade.length, 'marimba', 0.38)
    hint(false)
    setParade([...parade, id])
  }
  return <div className="ac-stage ac-picnic">
    <Meadow />
    <div className="ac-carrots" role="status" aria-label={left + ' carrots left'}>
      <Art name="basket" size="clamp(44px, 12cqw, 76px)" />
      {range(left).map(i => <Art key={i} name="carrot" size="clamp(32px, 9cqw, 59px)" />)}
      <span key={left} className="ac-pop">{left}</span>
    </div>
    <div className="ac-picnic-cloth">
      <div className="ac-family">
        {family.map(id => {
          const fed = parade.includes(id)
          const order = parade.indexOf(id)
          return <button key={id} onClick={() => share(id)} aria-label={(!left ? 'Lead picnic with ' : fed ? 'Cheer for ' : 'Feed ') + accessories[id] + ' bunny'}>
            <span className={'ac-dancer' + (leader === undefined ? '' : ' ' + tricks[leader])}
              style={{ animationDelay: Math.max(0, order) * 145 + 'ms' }}>
              <Bunny buddy={id} fed={fed} />
              {fed && <Sticker name={leader === id ? 'glowing-star' : 'red-heart'} width={leader === id ? 38 : 26} x={82} y={38} effect="ac-hop" />}
              {leader !== undefined && <Sticker name="carrot" width={34} x={50} y={94} />}
            </span>
            <span className="ac-plate">
              {leader === undefined && <Sticker x={50} y={50} width={56} name="carrot" effect={fed ? 'ac-chomp' : 'ac-hungry'} />}
            </span>
            {id === hungry && <>
              <Sticker name="carrot" width={34} x={50} y={87} effect="ac-pass" />
              <HintHand delay={parade.length && !request ? 1.8 : 0} />
            </>}
          </button>
        })}
      </div>
      <div className="ac-parade">
        {range(count).map(i => {
          const buddy = parade[i]
          if (buddy === undefined) return <span key={i} />
          const repeatTrick = buddy === performer.id
          return <button key={buddy + '-dancer'} aria-label={'Dance with ' + accessories[buddy]}
            onClick={() => !left ? share(buddy) : repeat({ id: buddy, turn: performer.turn + 1 })}>
            <span key={leader === undefined ? (repeatTrick ? performer.turn : 'first') : 'finish'}
              className={tricks[leader ?? buddy]} style={{ animationDelay: left ? '0ms' : i * 165 + 'ms' }}>
              <Bunny buddy={buddy} fed />
            </span>
            {!left && leader === undefined && i === 0 && <HintHand/>}
            {leader === buddy && <Sticker name="glowing-star" x={18} y={4} width={49} />}

          </button>
        })}
      </div>
    </div>
  </div>
}
