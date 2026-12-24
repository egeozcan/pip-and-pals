import { asset } from '../../assets'
import { useState } from 'react'
import { type GameProps } from '../../kit'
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
  const gridTemplateColumns = 'repeat(' + columns + ', 1fr)'
  function tryPiece(id: number) {
    if (id !== picked) {
      setPeek({ id, turn: peek.turn + 1 })
      return
    }
    const next = [...placed, id]
    place(next)
    setPeek({ id: -1, turn: 0 })
    if (next.length === tray.length) win()
    else pick(tray.find(piece => !next.includes(piece))!)
  }
  return <div className="ac-stage ac-fox">
    <div className="ac-fox-frame" style={{ gridTemplateColumns }}>
      {range(tray.length).map(id => {
        const fixed = placed.includes(id)
        return <button key={id} disabled={fixed} onClick={() => tryPiece(id)}
          aria-label={'Picture space ' + (id + 1)}
          className={fixed ? 'ac-pop' : 'ac-fox-gap'}>
          <Piece {...{ id, columns, scene }} />
          {!fixed && picked === id && <HintHand delay={placed.length ? 4 : .4} />}
        </button>
      })}
      {finished && <Sticker name={scene[3]} x={83} y={31} width={17} effect="ac-hop" />}
    </div>
    <div className="ac-fox-tray" style={{ gridTemplateColumns: 'repeat(' + tray.length + ', minmax(0, 1fr))' }}>
      {tray.map(id => <button key={id} aria-label={'Pick up piece ' + (id + 1)}
        aria-pressed={!finished && picked === id} disabled={placed.includes(id)}
        className="ac-tile" onClick={() => { pick(id); setPeek({ id: -1, turn: 0 }) }}>
        {!placed.includes(id) && <span key={peek.turn} className={peek.id === id ? 'ac-wiggle' : ''}>
          <Piece {...{ id, columns, scene }} />
        </span>}
      </button>)}
    </div>
  </div>
}
