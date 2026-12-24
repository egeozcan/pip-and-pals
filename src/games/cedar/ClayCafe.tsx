import { useId, useState } from 'react'
import { ArrowLeft, ArrowRight, Crosshair, Hand, Stamp } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { Hint, Stage, Tick, Tools, useStamp, at, type Point } from './common'
import { Mark, palette, type Shape } from './Mark'
import './clay.css'

const glazes = [
  ['#ffd193', '#d86844', '#934033', '#fff0bb'],
  ['#a2f9f2', '#1d99b9', '#1d5178', '#e8ffff'],
  ['#fff8b6', '#eda338', '#b35826', '#fffdd5'],
]

type Impression = Point & { mark: Shape }

export function ClayCafe({ round, win }: GameProps) {
  const kit = palette(round)
  const [stamp, pick] = useState(kit[0])
  const [prints, add] = useState<Impression[]>([])
  const [profile, update] = useState([0, 0])
  const [done, finish] = useState(false)
  const gradient = useId()
  const shaped = profile.some(Boolean)
  const ready = shaped && !!prints.length
  const neck = [53, 33, 75][profile[0] % 3]
  const belly = [75, 58, 89][profile[1] % 3]
  const [light, glaze, dark, line] = glazes[round % 3]
  const plant = [['herb', 'tulip', 'hibiscus'], ['seedling', 'sunflower', 'cherry-blossom'], ['herb', 'hibiscus', 'sunflower']][round % 3][profile[0] % 3]

  // The outlines and the stamp coordinates share a smooth, symmetric profile.
  const contour = 'M' + (100 - neck) + ' 22V54 C' + (100 - neck) + ' 83 ' + (100 - belly) + ' 99 ' + (100 - belly) + ' 132' +
    ' Q' + (100 - belly) + ' 168 51 188Q100 206 149 188Q' + (100 + belly) + ' 168 ' + (100 + belly) + ' 132' +
    ' C' + (100 + belly) + ' 99 ' + (100 + neck) + ' 83 ' + (100 + neck) + ' 54V22Z'
  function roomAt(y: number) {
    const mix = Math.max(0, Math.min(1, (y - 54) / 78))
    const radius = neck + (belly - neck) * mix * mix * (3 - 2 * mix)
    return radius - 18 - Math.max(0, y - 132) * .28
  }
  function fitToClay(point: Point) {
    const y = Math.max(50, Math.min(168, point.y * 2.2))
    const space = roomAt(y) / 2
    return { x: Math.max(50 - space, Math.min(50 + space, point.x)), y: y / 2.2 }
  }
  const { cursor, ...input } = useStamp(point => {
    const y = point.y * 2.2
    const x = (point.x * 2 - 100) / roomAt(y)
    add([...prints, { x, y, mark: stamp }])
  }, fitToClay)
  return <Stage id="clay-cafe">
    <div className="ce-pottery">
      {!done && <div className="ce-checklist">
        {[Hand, Stamp].map((Icon, i) => <span key={i}>
          <Icon/>{(i ? !!prints.length : shaped) && <Tick/>}
        </span>)}
      </div>}
      <div className="ce-wheel"/>
      {[0, 1].map(i => <button key={i} className={'ce-tile ce-squeeze ce-squeeze-' + i}
        aria-label={i ? 'Shape belly' : 'Shape neck'} onClick={() => update(profile.map((n,j) => i === j ? n + 1 : n))}>
        <ArrowRight/><Hand fill="#ffd49c"/><ArrowLeft/>
        {!shaped && !i && <Hint delay={prints.length ? .2 : .6}/>}
      </button>)}
      <button className={'ce-clay' + (done ? ' ce-glazed' : '')} aria-label="Stamp the pot" {...input}>
        <svg viewBox="0 0 200 220" aria-hidden="true">
          <defs>
            <linearGradient id={gradient}>
              <stop stopColor={dark}/><stop offset=".18" stopColor={glaze}/><stop offset=".38" stopColor={light}/>
              <stop offset=".67" stopColor={glaze}/><stop offset="1" stopColor={dark}/>
            </linearGradient>
          </defs>
          <g fill={'url(#' + gradient + ')'} stroke={dark} strokeWidth="3">
            <ellipse cx="100" cy="191" rx="54" ry="12"/>
            <path d={contour}/>
            <ellipse cx="100" cy="23" rx={neck + 6} ry="14"/>
            <ellipse cx="100" cy="20" rx={neck - 3} ry="8" fill={dark} stroke={line}/>
          </g>
          <path d={'M' + (100 - neck + 2) + ' 43Q100 57 ' + (100 + neck - 2) + ' 43M47 176Q100 197 153 176'} stroke={line} fill="none" strokeWidth="5" strokeDasharray="9 3"/>
          <path d={'M' + (117 - belly) + ' 126q1 -9 7 -17'} fill="none" stroke="#fff8" strokeWidth="9" strokeLinecap="round"/>
        </svg>
        {prints.map((p, i) => <span key={i} className="ce-center ce-impression ce-enter" style={at(50 + p.x * roomAt(p.y) / 2, p.y / 2.2)}>
          <Mark type={p.mark}/>
        </span>)}
        {done && <span className="ce-plant ce-enter">
          {(profile[0] % 3 === 2 ? [-1, 1, 0] : [0]).map(i => <span key={i} style={{ rotate: i * 35 + 'deg' }}>
            <Art name={plant}/>
          </span>)}
        </span>}
        {shaped && !prints.length && <Hint delay={.25}/>}
        <span className="ce-cursor aim-cursor" style={at(cursor.x, cursor.y)}><Crosshair/></span>
      </button>
    </div>
    <Tools empty={!prints.length} undo={() => add(prints.slice(0,-1))} ready={ready} finish={() => { finish(true); win() }}>
      {kit.map(type => <button key={type} className="ce-tile ce-stamp" aria-label={'Pick ' + type}
        aria-pressed={type === stamp} onClick={() => pick(type)}>
        <Mark type={type}/>{stamp === type && <Tick/>}
      </button>)}
    </Tools>
  </Stage>
}
