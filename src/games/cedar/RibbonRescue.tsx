import { useState } from 'react'
import { Heart, Star, Flower, Diamond, Sun } from 'lucide-react'
import { Art, useStageHint, type GameProps } from '../../kit'
import { Stage, Announce, Hint, at, range } from './common'
import { Pet, Bow, pets } from './Pet'
import './ribbon.css'

const patterns = ['#d83767', '#067c9e', '#873fc5', '#128275', '#cb5817']
const motifs = [Heart, Star, Flower, Diamond, Sun]
const labels = ['red heart', 'blue star', 'purple flower', 'green diamond', 'orange sun']
const layers = [
  [[1, 81], [0, 21], [0, 66]],
  [[0, 20], [0, 68], [1, 21], [1, 79]],
  [[0, 70], [1, 21], [1, 79], [0, 20], [0, 91]],
]

export function RibbonRescue({ round, win }: GameProps) {
  const ribbons = layers[round % 3]
  const [pulled, pull] = useState<number[]>([])
  const [picked, tie] = useState<number>()
  const [tug, setTug] = useState({ id: -1, count: 0 })
  const free = pulled.length === ribbons.length
  useStageHint(free ? 'choose-bow' : undefined)
  const rest = ribbons.map((_, i) => i).filter(i => !pulled.includes(i))
  const top = rest.at(-1)
  const pattern = (i: number) => (i + 2 * round) % patterns.length
  const color = (i: number) => patterns[pattern(i)]
  const trapped = (i: number) => rest.some(j => j > i && ribbons[j][0] !== ribbons[i][0])
  function bow(i: number) {
    const Motif = motifs[pattern(i)]
    return <><Bow color={color(i)}/><Motif className="ce-bow-pin" fill="white" /></>
  }
  function unwrap(i: number) {
    if (top === undefined) return
    if (trapped(i)) {
      setTug({ id: i, count: tug.count + 1 })
      return
    }
    pull([...pulled, i])
    setTug({ id: -1, count: 0 })
  }
  return <Stage id="ribbon-rescue">
    <Announce>{free ? 'Your pet is free! Choose a bow.' :
      (tug.id >= 0 ? 'That ribbon is caught. ' : '') + 'Free to pull: ' + rest.filter(i => !trapped(i)).map(i => labels[pattern(i)]).join(', ')}</Announce>
    <div className="ce-parcel">
      <div className={'ce-bow-row' + (free ? ' ce-choose-bow' : '')}>
        {pulled.map((i, n) => <button key={i} className={free ? 'ce-tile' : ''} disabled={!free}
          aria-label={'Wear ' + labels[pattern(i)] + ' bow'} aria-pressed={i === picked}
          onClick={() => { tie(i); win() }}>
          <span className="ce-enter">{bow(i)}</span>
          {free && !n && picked === undefined && <Hint delay={.45}/>}
        </button>)}
      </div>
      <div className={'ce-peek' + (free ? ' ce-loose' : '')}>
        <div key={picked ?? pulled.length} className="ce-hop"><Pet name={pets[round % 3]} happy={free}/></div>
        {free && <span className={'ce-neck-bow ' + (picked === undefined ? 'ce-await-bow' : 'ce-enter')}>
          {bow(picked ?? pulled[0])}
        </span>}
      </div>
      {[0,1].map(i => <div key={i} className="ce-paw" style={{ left: i ? '72%' : '9%' }}>
        <i/><i/><i/>
      </div>)}
      {ribbons.map(([vertical, pos], i) => {
        const Mark = motifs[pattern(i)]
        const gone = pulled.includes(i)
        return <button key={i} className={'ce-ribbon' + (gone ? ' ce-stripped' : '')} disabled={gone}
          aria-label={'Pull ribbon ' + (i + 1) + ', ' + labels[pattern(i)] + (gone ? ', removed' : trapped(i) ? ', caught' : ', free to pull')}
          style={{ ...at(vertical ? pos : 50, vertical ? 50 : pos), rotate: vertical ? '90deg' : '0deg', zIndex: i + 2 }}
          onClick={() => unwrap(i)}>
          <div className={'ce-webbing' + (tug.id === i ? ' ce-wiggle' : '')}
            key={tug.id === i ? tug.count : 0} style={{ backgroundColor: color(i) }}>
            <span className="ce-knot"><Bow color={color(i)} /></span>
            {range(6).map(k => <Mark key={k} strokeWidth={2.2} fill="#ffffff42"/>)}
          </div>
          {tug.count > 0 && i > tug.id && vertical !== ribbons[tug.id][0] && !gone &&
            <span className="ce-snag" style={{left: (ribbons[tug.id][1] + 3.5) / 1.07 + '%'}}/>}
          {top === i && <span className="ce-tab-guide"><Hint key={tug.count} delay={tug.count ? 0 : pulled.length ? 4 : .5}/></span>}
        </button>
      })}
      {free && [9, 91].map(x => <span className="ce-center ce-enter" key={x} style={{ ...at(x, 24), width: '21%' }}><Art name="sparkles"/></span>)}
    </div>
  </Stage>
}
