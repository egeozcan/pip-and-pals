import { useRef, useState } from 'react'
import { Art, Done, useStageHint, type GameProps } from '../../kit'
import { HintHand, Sticker, Undo, range } from './common'

const scoops = [
  ['strawberry', '#ff84aa'], ['chocolate-bar', '#ad6548'], ['blueberries', '#9786eb'],
  ['lemon', '#ffdd65'], ['kiwi-fruit', '#77dc96'], ['peach', '#ffa477'],
]
const extras = ['cookie', 'cherries', 'candy', 'doughnut', 'pretzel']

function Scoop({ flavor }: { flavor: number }) {
  const [name, color] = scoops[flavor]
  return <span className="ac-scoop" style={{ backgroundColor: color }}>
    <Sticker x={53} y={55} name={name} width={43} rotate={10} />
  </span>
}

function Customer({ name, topping }: { name: string, topping: string }) {
  const earrings = topping === 'cherries'
  const bow = topping === 'candy' || topping === 'pretzel'
  return <div className="ac-customer">
    <Art name={name} className={topping ? 'ac-wiggle' : ''} />
    {topping && <>
      <Sticker x={50} y={72} width={29} name={topping} effect="ac-taste" />
      {earrings ? [12, 88].map(x => <Sticker key={x} x={x} y={73} width={33} name={topping} effect="ac-souvenir" />)
        : <Sticker x={bow ? 50 : 39} y={bow ? 94 : 6} width={50} rotate={bow ? 0 : -20} name={topping} effect="ac-souvenir" />}
    </>}
  </div>
}

export function SundaeShop({ round, win }: GameProps) {
  const [stack, setStack] = useState<number[]>([])
  const [topping, serve] = useState('')
  const lastTap = useRef({ x: 0, y: 0, time: -Infinity })
  const [sauce, pour] = useState(-1)
  const capacity = Math.min(4, round + 2)
  const ready = stack.length === capacity
  useStageHint(topping ? 'sundae-drizzle' : undefined)
  const flavors = [0, 1, 2].map(n => (n + round * 2) % scoops.length)
  return <div className="ac-stage ac-sundae">
    <div className="ac-shop">
      {topping && <Done onClick={win}><HintHand delay={sauce < 0 ? 2 : .4}/></Done>}
      <Customer name={['bear', 'cat-face', 'frog', 'tiger-face'][round % 4]} topping={topping} />
      <div className="ac-cone-stand">
        <div className="ac-cone" />
        {!ready && range(capacity).map(i => i > stack.length && <span key={i} className="ac-scoop-guide"
          style={{ bottom: 23 + i * 14 + '%' }} />)}
        {stack.map((flavor, i) => <span className="ac-layer ac-pop" key={i} style={{ bottom: 23 + i * 14 + '%' }}>
          <Scoop flavor={flavor} />
          {sauce >= 0 && <svg key={sauce} className="ac-drizzle" viewBox="0 0 100 48" aria-hidden="true">
            <path d={['M7 29Q15 16 24 33T41 32T58 30T76 28T94 30','M10 28L26 39L42 25L56 40L71 24L91 32','M10 31Q60 51 90 23M21 19Q51 38 74 12'][sauce]}
              fill="none" stroke={['#73314c','#f42b61','#fffde0'][sauce]} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>}
        </span>)}
        {topping ? <Sticker x={50} y={65 - capacity * 14} name={topping} width={50} effect="ac-pop" /> :
          <span className="ac-scoop-space" style={{ bottom: 23 + stack.length * 14 + '%', width: ready ? '50%' : '95%' }} />}
      </div>
      {topping && [13, 30, 52, 83].map((x, i) => <Sticker key={x} x={x} y={i % 2 ? 52 : 18} width={8} effect="ac-hop" name="sparkles" />)}
    </div>
    {topping ? <div className="ac-action-row ac-visitors">
      <Undo disabled={false} onClick={() => sauce >= 0 ? pour(-1) : serve('')}/>
      {['chocolate','berry','cream'].map((name, i) =>
        <button key={i} autoFocus={i === 0} className="ac-tile" aria-label={'Drizzle ' + name}
          aria-pressed={sauce === i} onClick={e => {
            const { x, y, time } = lastTap.current
            if (e.detail && e.timeStamp - time < 350 && Math.hypot(x - e.clientX, y - e.clientY) < 24) return
            pour(sauce === i ? -1 : i)
          }}>
          <span className="ac-pour" style={{ backgroundColor: ['#73314c','#f42b61','#fffde0'][i] }} />
          {i === 0 && sauce < 0 && <HintHand/>}
        </button>)}

    </div> : <div className="ac-action-row ac-counter">
      <Undo disabled={!stack.length} onClick={() => setStack(stack.slice(0, -1))} />
      {flavors.map((flavor, i) => {
        const extra = extras[(round + i) % extras.length]
        return <button key={i} className="ac-tile" disabled={!!topping}
          aria-label={ready ? 'Top with ' + extra : 'Scoop ' + scoops[flavor][0]}
          onClick={e => {
            if (ready && e.detail) lastTap.current = { x: e.clientX, y: e.clientY, time: e.timeStamp }
            if (ready) serve(extra)
            else setStack([...stack, flavor])
          }}>
          {ready ? <Art name={extra} size="76%" className="ac-pop" /> : <Scoop flavor={flavor} />}
          {i === 0 && !topping && (ready || !stack.length) && <HintHand delay={.6} />}
        </button>
      })}
    </div>}
  </div>
}
