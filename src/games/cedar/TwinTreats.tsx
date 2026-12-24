import { useState, type CSSProperties } from 'react'
import { Art, type GameProps } from '../../kit'
import { Stage, Hint, range } from './common'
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
  const [turn, advance] = useState(0)
  const diff = bowls[1].length - bowls[0].length
  const given = bowls.flat().length
  const moving = given === treats.length
  const light = diff > 0 ? 0 : 1
  const tilt = Math.max(-9, Math.min(9, diff * 4))
  const equal = moving && diff === 0
  function feed(i: number) {
    if (equal) return
    const dest = moving ? light : i
    const next = bowls.map(b => b.slice())
    const id = moving ? next[1 - dest].pop()! : given
    next[dest].push(id)
    serve(next)
    tickle(dest)
    advance(turn + 1)
    if (next.every(b => b.length === treats.length / 2)) win()
  }
  return <Stage id="twin-treats">
    <div className="ce-seesaw" style={{ '--tilt': tilt + 'deg' } as CSSProperties}>
      <div className="ce-stand"/>
      <div className="ce-plank"/>
      {bowls.map((bowl, i) => <button key={i} className={'ce-twin ce-twin-' + i}
        aria-label={(i ? 'Right' : 'Left') + ' bowl, ' + bowl.length + ' treats'} onClick={() => feed(i)}>
        <span key={last === i || equal ? turn : -1} className={'ce-squirrel' + (last === i || equal ? ' ce-hop' : '')}>
          <Pet name="chipmunk" happy={equal || last === i}/>
          <span className="ce-tuft"><Bow color={i ? '#037889' : '#f64f71'}/></span>
          {equal && <span className="ce-hat-fruit ce-enter"><Art name={treats[bowl.at(-1)!]}/></span>}
        </span>
        <span className="ce-bowl">
          {range(8).map(pos => <span key={pos} className="ce-place">
            {bowl[pos] !== undefined && <Art name={treats[bowl[pos]]} className="ce-arrive-fruit"/>}
          </span>)}
          <span className="ce-quantity">{bowl.length}</span>
        </span>
        {!equal && i === (diff ? light : 0) && <Hint key={'feed-' + turn} delay={!turn || moving ? .4 : 2}/>}
      </button>)}
      <div className="ce-basket">
        {treats.slice(given).map((name, i) => <span key={i + given}><Art name={name}/></span>)}
        {moving && (equal ? <Art name="sparkles" size="85%"/> :
          <svg key={turn} style={{ scale: light ? '1' : '-1 1' }} className="ce-bob" viewBox="0 0 170 60" aria-hidden="true">
            <path d="M12 43 Q74 -15 134 28 L139 9 L164 49 L117 52 L128 39 Q75 8 12 53Z" fill="#16a37f" stroke="#075856" strokeWidth="4" strokeLinejoin="round"/>
          </svg>)}
      </div>
    </div>
  </Stage>
}
