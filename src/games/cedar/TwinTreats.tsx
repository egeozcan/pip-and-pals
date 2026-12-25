import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Art, useStageHint, type GameProps } from '../../kit'
import { Stage, Announce, Hint, range } from './common'
import { Pet, Bow } from './Pet'
import './twin.css'

const fruit = [
  ['strawberry', 'tangerine', 'strawberry', 'tangerine'],
  ['cherries', 'green-apple', 'lemon', 'cherries', 'green-apple', 'lemon'],
  ['grapes', 'red-apple', 'peach', 'pineapple', 'grapes', 'red-apple', 'peach', 'pineapple'],
]

export function TwinTreats({ round, win }: GameProps) {
  const level = round % 3
  const treats = fruit[level]
  const [bowls, serve] = useState<number[][]>(() => level === 0 ? [[],[]] : level === 1 ? [[0],[]] : [[],[0]])
  const [last, tickle] = useState(-1)
  const [picked, select] = useState<number>()
  const [turn, advance] = useState(0)
  const fruitSlots = useRef<(HTMLSpanElement | null)[]>([])
  const transfer = useRef<{id:number, from: DOMRect} | null>(null)
  const diff = bowls[1].length - bowls[0].length
  const bank = range(treats.length).filter(i => !bowls.flat().includes(i))
  const moving = !bank.length
  const light = diff > 0 ? 0 : 1
  const tilt = Math.max(-9, Math.min(9, diff * 4))
  const equal = moving && diff === 0
  const direction = light ? 'left to right' : 'right to left'
  useStageHint(moving && !equal ? 'share-fruit' : undefined)
  useLayoutEffect(() => {
    const trip = transfer.current
    transfer.current = null
    if (!trip || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const slot = fruitSlots.current[trip.id]!
    const box = slot.getBoundingClientRect()
    const scale = box.width / slot.offsetWidth
    const dx = (trip.from.x - box.x) / scale
    const dy = (trip.from.y - box.y) / scale
    slot.animate([
      { transform: 'translate(' + dx + 'px,' + dy + 'px)' },
      { transform: 'translate(' + dx/2 + 'px,-90%) scale(1.45)' },
      { transform: 'translate(0,0)' },
    ], { duration: 540, easing: 'ease-in-out' })
  }, [bowls])
  function feed(i: number) {
    if (equal) return
    const dest = moving ? light : i
    const next = bowls.map(b => b.slice())
    const id = moving ? next[1 - dest].pop()! : picked ?? bank[0]
    if (moving) transfer.current = {id, from:fruitSlots.current[id]!.getBoundingClientRect()}
    next[dest].push(id)
    select(undefined)
    serve(next)
    tickle(dest)
    advance(turn + 1)
    if (next.every(b => b.length === treats.length / 2)) win()
  }
  return <Stage id="twin-treats">
    <Announce>Left bowl {bowls[0].length}, right bowl {bowls[1].length}.
      {equal ? ' Both twins have the same number!' : moving ? ' Tap the arrow to move one treat from ' + direction : ' Choose a fruit or a bowl.'}</Announce>
    <div className="ce-seesaw" style={{ '--tilt': tilt + 'deg' } as CSSProperties}>
      <div className="ce-stand"/>
      <div className="ce-plank"/>
      {bowls.map((bowl, i) => <button key={i} className={'ce-twin ce-twin-' + i} disabled={moving}
        aria-label={(i ? 'Right' : 'Left') + ' bowl, ' + bowl.length + ' treats'} onClick={() => feed(i)}>
        <span key={last === i || equal ? turn : -1} className={'ce-squirrel' + (last === i || equal ? ' ce-hop' : '')}>
          <Pet name="chipmunk" happy={equal || last === i}/>
          <span className="ce-tuft"><Bow color={i ? '#037889' : '#f64f71'}/></span>
          {equal && <span className="ce-hat-fruit ce-enter"><Art name={treats[bowl.at(-1)!]}/></span>}
        </span>
        <span className="ce-bowl">
          {range(bowl.length + Number(picked !== undefined) > 4 ? 8 : 4).map(pos => <span key={pos}
            ref={node => { if (node && bowl[pos] !== undefined) fruitSlots.current[bowl[pos]] = node }}
            className={'ce-place' + (pos < treats.length/2 ? ' ce-portion' : '')}>
            {bowl[pos] !== undefined && <Art name={treats[bowl[pos]]} className="ce-arrive-fruit"/>}
            {picked !== undefined && pos === bowl.length && <span className="ce-offer"><Art name={treats[picked]}/></span>}
          </span>)}
          <span className="ce-quantity">{bowl.length}</span>
        </span>
        {!moving && i === (diff ? light : 0) && <Hint key={'feed-' + turn} delay={!turn ? .4 : 2}/>}
      </button>)}
      <div className="ce-basket">
        {bank.map(id => <button key={id} aria-label={'Serve ' + treats[id] + ' ' + (id + 1)}
          aria-pressed={id === picked} onClick={() => select(id === picked ? undefined : id)}>
          <Art name={treats[id]} size="87%"/>
        </button>)}
        {moving && (equal ? <div className="ce-equal-share ce-enter">
          {bowls[0].length} = {bowls[1].length}
        </div> :
          <button className="ce-share" aria-label={'Share one treat from ' + direction} onClick={() => feed(light)}>
            <svg key={turn} style={{ scale: light ? '1' : '-1 1' }} className="ce-bob" viewBox="0 0 170 60" aria-hidden="true">
              <path d="M12 43 Q74 -15 134 28 L139 9 L164 49 L117 52 L128 39 Q75 8 12 53Z" fill="#16a37f" stroke="#075856" strokeWidth="4" strokeLinejoin="round"/>
            </svg>
            <Hint delay={.25}/>
          </button>)}
      </div>
    </div>
  </Stage>
}
