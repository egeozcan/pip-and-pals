import { useState, type CSSProperties } from 'react'
import { Crosshair, Crown, Sailboat, Flower } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { Stage, Announce, Tools, Hint, Tick, range, at, useStamp, type Point } from './common'
import { Mark, palette, pigment, type Shape } from './Mark'
import './sparkle.css'

type Spark = Point & { mark: Shape, star: number }
const constellations = [
  [[18,24], [50,14], [82,24], [74,66], [26,66]],
  [[50,14], [75,44], [85,56], [50,72], [15,56], [25,44]],
  [[50,14], [78,30], [78,57], [50,72], [22,57], [22,30]],
]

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
  const stars = constellations[round % 3]
  const Picture = [Crown, Sailboat, Flower][round % 3]
  const lit = stars.map((_, i) => lights.some(p => p.star === i))
  const matched = lit.every(Boolean)
  const full = lights.length >= 30
  const { cursor, ...input } = useStamp(p => {
    if (full || show) return
    const star = stars.findIndex(([x,y],i) => !lit[i] && Math.hypot(x - p.x,y - p.y) < 10)
    // Keep repeated taps visible without displacing stars at the guide points.
    let [x,y] = stars[star] ?? [p.x,p.y]
    if (star < 0 && lights.some(s => Math.hypot(s.x-x, s.y-y) < 10)) {
      for (let i=0; i<36; i++) {
        const radius = 15 * (1 + Math.floor(i / 12))
        const a = i * Math.PI / 6
        const sx = p.x + radius * Math.cos(a), sy = p.y + radius * Math.sin(a)
        if (sx < 8 || sx > 92 || sy < 9 || sy > 77) continue
        if (lights.some(s => Math.hypot(s.x-sx,s.y-sy) < 12) || stars.some(([u,v]) => Math.hypot(u-sx,v-sy) < 10)) continue
        x = sx
        y = sy
        break
      }
    }
    launch([...lights, { x, y, mark: stamp, star }])
  }, p => ({ x: Math.max(7, Math.min(93, p.x)), y: Math.max(8, Math.min(78, p.y)) }))
  const ready = lights.length >= 3
  const last = lights.at(-1)
  return <Stage id="sparkle-sky">
    <Announce>{last && last.mark + ' at ' + Math.round(last.x) + '% across and ' + Math.round(last.y) + '% down. '}
      {lights.length} lights. {Math.min(3,lights.length)} of 3 windows lit.
      {matched ? ' Picture revealed!' : ready ? ' Ready to finish.' : ''}</Announce>
    <button className="ce-sky" aria-label="Launch in the sky" {...input} disabled={full}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={lights.filter(p => p.star < 0).map(p => p.x + ',' + p.y).join(' ')}
          stroke="#fff1b3" strokeWidth="2.5" strokeDasharray="1 9" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke"/>
        {stars.map(([x,y],i) => {
          const j = (i + 1) % stars.length
          const linked = lit[i] && lit[j]
          if (show && !linked) return null
          return <line key={i} x1={x} y1={y} x2={stars[j][0]} y2={stars[j][1]} stroke={linked ? '#fff1aa' : '#eceeff66'}
            strokeWidth={linked ? 3 : 2} strokeDasharray={linked ? undefined : '3 8'} vectorEffect="non-scaling-stroke"/>
        })}
      </svg>
      {!show && stars.map(([x,y],i) => !lit[i] && <span key={i} className="ce-center ce-sky-guide" style={at(x,y)}>
        {!i && !lights.length && <Hint delay={.2}/>}
      </span>)}
      {lights.map((p, i) => <span key={i + '-' + show} className="ce-center ce-spark" style={at(p.x, p.y)}>
        {(show || i + 1 === lights.length) && <i className="ce-trail" style={{ height: Math.max(10, (100 - p.y) * .75) + 'cqh' }}/>}
        <Burst mark={p.mark} pattern={kit.indexOf(p.mark)} delay={show ? i / lights.length * 1.65 : .16}/>
      </span>)}
      <span className="ce-cursor aim-cursor" style={at(cursor.x, cursor.y)}><Crosshair/></span>
    </button>
    <div className={'ce-roof' + (show ? ' ce-town-lit' : '')}>
      <div className="ce-watcher"><Art name={['owl','penguin','frog'][round % 3]} className={show ? 'ce-hop' : 'ce-bob'}/></div>
      {matched && <span className="ce-secret ce-enter"><Picture strokeWidth={2.2} fill="#ffb434"/></span>}
      {range(3).map(i => <span key={i} className="ce-window">
        {lights[i] && <span className="ce-enter"><Mark type={lights[i].mark}/></span>}
      </span>)}
    </div>
    {!show && <Tools empty={!lights.length} undo={() => launch(lights.slice(0,-1))} ready={ready} finish={() => { play(true); win() }}>
      {kit.map(mark => <button key={mark} className="ce-tile ce-spark-choice" aria-label={'Pick ' + mark}
        aria-pressed={mark === stamp} onClick={() => pick(mark)}>
        <Mark type={mark}/>{mark === stamp && <Tick/>}
      </button>)}
    </Tools>}
  </Stage>
}
