import { useState } from 'react'
import { Heart, Star, Flower, Diamond } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { Stage, Hint, at, range } from './common'
import { Pet, Bow, pets } from './Pet'
import './ribbon.css'

const patterns = ['#d83767', '#067c9e', '#873fc5', '#128275', '#cb5817']
const layers = [
  [[1, 81], [0, 21], [0, 66]],
  [[0, 20], [0, 68], [1, 21], [1, 79]],
  [[0, 70], [1, 21], [1, 79], [0, 20], [0, 91]],
]

export function RibbonRescue({ round, win }: GameProps) {
  const ribbons = layers[round % 3]
  const [pulled, pull] = useState<number[]>([])
  const [tug, setTug] = useState({ id: -1, count: 0 })
  const free = pulled.length === ribbons.length
  const rest = ribbons.map((_, i) => i).filter(i => !pulled.includes(i))
  const top = rest.at(-1)
  const color = (i: number) => patterns[(i + 2 * round) % patterns.length]
  function unwrap(i: number) {
    if (top === undefined) return
    if (rest.some(j => j > i && ribbons[j][0] !== ribbons[i][0])) {
      setTug({ id: i, count: tug.count + 1 })
      return
    }
    pull([...pulled, i])
    setTug({ id: -1, count: 0 })
    if (rest.length === 1) win()
  }
  return <Stage id="ribbon-rescue">
    <div className="ce-parcel">
      <div className="ce-bow-row">
        {pulled.map(i => <span key={i} className="ce-enter"><Bow color={color(i)}/></span>)}
      </div>
      <div className={'ce-peek' + (free ? ' ce-loose' : '')}>
        <div key={pulled.length} className="ce-hop"><Pet name={pets[round % 3]} happy={free}/></div>
        {pulled.length > 0 && <span className="ce-neck-bow"><Bow color={color(pulled[0])}/></span>}
      </div>
      {[0,1].map(i => <div key={i} className="ce-paw" style={{ left: i ? '72%' : '9%' }}>
        <i/><i/><i/>
      </div>)}
      {ribbons.map(([vertical, pos], i) => {
        const Mark = [Heart, Star, Flower, Diamond, Heart][(i + round) % 5]
        const gone = pulled.includes(i)
        return <button key={i} className={'ce-ribbon' + (gone ? ' ce-stripped' : '')} disabled={gone}
          aria-label={'Pull ribbon ' + (i + 1)}
          style={{ ...at(vertical ? pos : 50, vertical ? 50 : pos), rotate: vertical ? '90deg' : '0deg', zIndex: i + 2 }}
          onClick={() => unwrap(i)}>
          <div className={'ce-webbing' + (tug.id === i ? ' ce-wiggle' : '')}
            key={tug.id === i ? tug.count : 0} style={{ backgroundColor: color(i) }}>
            <span className="ce-knot"><Bow color={color(i)} /></span>
            {range(6).map(k => <Mark key={k} strokeWidth={2.2} fill="#ffffff42"/>)}
          </div>
          {top === i && <span className="ce-tab-guide"><Hint key={tug.count} delay={tug.count ? 0 : pulled.length ? 4 : .5}/></span>}
        </button>
      })}
      {free && [9, 91].map(x => <span className="ce-center ce-enter" key={x} style={{ ...at(x, 24), width: '21%' }}><Art name="sparkles"/></span>)}
    </div>
  </Stage>
}
