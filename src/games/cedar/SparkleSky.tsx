import { useState, type CSSProperties } from 'react'
import { Crosshair } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { Stage, Tools, Hint, Tick, range, at, useStamp, type Point } from './common'
import { Mark, palette, pigment, type Shape } from './Mark'
import './sparkle.css'

type Spark = Point & { mark: Shape }

function Burst({ mark, pattern, delay }: { mark: Shape, pattern: number, delay: number }) {
  return <span className={'ce-blossom ce-burst-' + pattern} style={{ color: pigment[mark], animationDelay: delay + 's' }}>
    <span className="ce-core"><Mark type={mark}/></span>
    {range(pattern === 1 ? 8 : 10).map(i => {
      const turn = i * (pattern === 1 ? 45 : 36)
      const reach = [i % 2 ? 185 : 285, 230, 120 + 21 * i][pattern]
      const style = { '--turn': turn + 'deg', '--reach': reach + '%', animationDelay: delay + 's' } as CSSProperties
      return <span key={i} style={style} className="ce-speck"><Mark type={mark}/></span>
    })}
  </span>
}

export function SparkleSky({ round, win }: GameProps) {
  const kit = palette(round)
  const [stamp, pick] = useState(kit[0])
  const [lights, launch] = useState<Spark[]>([])
  const [show, play] = useState(false)
  const { cursor, ...input } = useStamp(p => launch([...lights, { ...p, mark: stamp }]))
  const ready = lights.length >= 3
  return <Stage id="sparkle-sky">
    <button className="ce-sky" aria-label="Launch in the sky" {...input}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={lights.map(p => p.x + ',' + p.y).join(' ')}
          stroke="#fff1b3" strokeWidth="2.5" strokeDasharray="1 9" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke"/>
      </svg>
      {lights.map((p, i) => <span key={i + '-' + show} className="ce-center ce-spark" style={at(p.x, p.y)}>
        {(show || i + 1 === lights.length) && <i className="ce-trail" style={{ height: Math.max(10, (100 - p.y) * .75) + 'cqh' }}/>}
        <Burst mark={p.mark} pattern={kit.indexOf(p.mark)} delay={show ? i / lights.length * 1.65 : .16}/>
      </span>)}
      {!lights.length && <span className="ce-sky-guide"><Hint delay={.2}/></span>}
      <span className="ce-cursor aim-cursor" style={at(cursor.x, cursor.y)}><Crosshair/></span>
    </button>
    <div className={'ce-roof' + (show ? ' ce-town-lit' : '')}>
      <div className="ce-watcher"><Art name={['owl','penguin','frog'][round % 3]} className={show ? 'ce-hop' : 'ce-bob'}/></div>
      {range(3).map(i => <span key={i} className="ce-window">
        {lights[i] && <span className="ce-enter"><Mark type={lights[i].mark}/></span>}
      </span>)}
    </div>
    <Tools empty={!lights.length} undo={() => launch(lights.slice(0,-1))} ready={ready} finish={() => { play(true); win() }}>
      {kit.map(mark => <button key={mark} className="ce-tile ce-spark-choice" aria-label={'Pick ' + mark}
        aria-pressed={mark === stamp} onClick={() => pick(mark)}>
        <Mark type={mark}/>{mark === stamp && <Tick/>}
      </button>)}
    </Tools>
  </Stage>
}
