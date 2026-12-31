import { asset } from '../../assets'
import { useState } from 'react'
import { Art, Done, playScale, sfx, useStageHint, type GameProps } from '../../kit'
import { HintHand, Sticker, range, shuffle } from './common'

const weather = [
  ['sun', 'strawberry', '', 'butterfly'],
  ['rainbow', 'cherries', 'billed-cap', 'honeybee'],
  ['crescent-moon', 'mushroom', 'crown', 'owl'],
]

// Both the cut-out pieces and the guide show the same cropped, scalable painting.
function Piece({ id, columns, scene }: { id: number, columns: number, scene: string[] }) {
  const [sky, fruit, hat] = scene
  return <span className="ac-fox-crop">
    <span className="ac-fox-portrait" style={{
      width: columns * 100 + '%', left: -(id % columns) * 100 + '%',
      top: id < columns ? 0 : '-100%',
    }}>
      <img src={asset('art/fox-puzzle.webp')} alt="" draggable={false} width="100%" height="100%"
        style={{ transform: sky === 'rainbow' ? 'scaleX(-1)' : undefined }} />
      {sky === 'rainbow' && <span className="ac-fox-dusk" />}
      {sky === 'crescent-moon' && <span className="ac-fox-night" />}
      <Sticker name={sky} x={16} y={16} width={16} />
      {hat && <Sticker name={hat} x={48} y={15} width={21} rotate={-8} />}
      <Sticker name={fruit} x={sky === 'rainbow' ? 13 : 87} y={79} width={15} rotate={-12} />
    </span>
  </span>
}

export function FoxPuzzle({ round, win }: GameProps) {
  const columns = round ? 3 : 2
  const scene = weather[round % weather.length]
  const [tray] = useState(() => shuffle(range(2 * columns)))
  const [picked, pick] = useState(tray[0])
  const [placed, place] = useState<number[]>([])
  const [peek, setPeek] = useState({ id: -1, turn: 0 })
  const finished = placed.length === tray.length
  const friends = [scene[3], 'lady-beetle', 'frog']
  const [friend, choose] = useState(0)
  const [visitors, decorate] = useState<Record<number, string>>({})
  const decorated = Object.keys(visitors).length > 0
  useStageHint(finished ? 'fox-visitors' : undefined)
  const gridTemplateColumns = 'repeat(' + columns + ', 1fr)'
  function tryPiece(id: number) {
    if (id !== picked) {
      sfx('boing', { vol: 0.5, pitch: 0.88 })
      setPeek({ id, turn: peek.turn + 1 })
      return
    }
    playScale(placed.length, 'marimba')
    sfx('pop', { vol: 0.7 })
    const next = [...placed, id]
    place(next)
    setPeek({ id: -1, turn: 0 })
    if (next.length < tray.length) pick(tray.find(piece => !next.includes(piece))!)
  }
  return <div className="ac-stage ac-fox">
    <div className="ac-fox-frame" style={{ gridTemplateColumns }}>
      {range(tray.length).map(id => {
        const fixed = placed.includes(id)
        const visitor = visitors[id]
        return <button key={id} disabled={fixed && !finished} onClick={() => {
          if (!finished) return tryPiece(id)
          const next = { ...visitors }
          if (visitor === friends[friend]) delete next[id]
          else next[id] = friends[friend]
          decorate(next)
        }}
          aria-label={finished ? 'Decorate space ' + (id + 1) + (visitor ? ' with ' + visitor : '') : 'Picture space ' + (id + 1)}
          className={fixed ? 'ac-pop' : 'ac-fox-gap'} data-miss={!fixed && !finished && peek.id === id}>
          <Piece {...{ id, columns, scene }} />
          {!fixed && picked === id && <HintHand key={peek.turn} delay={peek.turn ? 0 : placed.length ? 4 : .4} />}
          {visitor && <Sticker key={visitor} name={visitor} x={id % columns ? 70 : 30} y={id < columns ? 31 : 69} width={43} effect="ac-sway" />}
          {finished && !decorated && id === columns - 1 && <>
            <Sticker key={friend} name={friends[friend]} x={70} y={31} width={43} effect="ac-ghost-friend" />
            <HintHand />
          </>}
        </button>
      })}
    </div>
    {finished ? <div className="ac-action-row ac-visitors">
      {friends.map((name, i) => <button key={name} autoFocus={i === 0} className="ac-tile" aria-pressed={friend === i}
        aria-label={'Choose ' + name} onClick={() => choose(i)}><Art name={name} size="82%"/></button>)}
      <Done disabled={!decorated} onClick={win}>{decorated && <HintHand delay={2}/>}</Done>
    </div> : <div className="ac-fox-tray" style={{ gridTemplateColumns: 'repeat(' + tray.length + ', minmax(0, 1fr))' }}>
      {tray.map(id => <button key={id} aria-label={'Pick up piece ' + (id + 1)}
        aria-pressed={!finished && picked === id} disabled={placed.includes(id)}
        className="ac-tile" onClick={() => { pick(id); setPeek({ id: -1, turn: 0 }) }}>
        {!placed.includes(id) && <span key={peek.turn} className={peek.id === id ? 'ac-wiggle' : ''}>
          <Piece {...{ id, columns, scene }} />
        </span>}
      </button>)}
    </div>}
  </div>
}
