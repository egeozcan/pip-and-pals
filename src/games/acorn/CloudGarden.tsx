import { Check } from 'lucide-react'
import { useState } from 'react'
import { Art, playScale, sfx, useStageHint, type GameProps } from '../../kit'
import { HintHand, Meadow, Sticker, range } from './common'

const sky = ['cloud-with-rain', 'sun']
const blooms = ['sunflower', 'tulip', 'hibiscus', 'blossom', 'cherry-blossom']
const friends = ['lady-beetle', 'honeybee']

export function CloudGarden({ round, win }: GameProps) {
  const count = round ? 3 : 2
  const recipes = range(count).map(i => {
    const first = round ? (round + i + 1) % 2 : 0
    return round > 1 ? [first, 1 - first, first] : [first, 1 - first]
  })
  const [tool, choose] = useState(0)
  const [growth, grow] = useState(() => range(count).map(() => 0))
  const [visit, move] = useState({ spot: -1, turn: 0, weather: 0, success: true })
  const needs = recipes.map((recipe, i) => recipe[growth[i]])
  const focus = needs[visit.spot] !== undefined ? visit.spot : needs.findIndex(need => need !== undefined)
  const done = focus === -1
  useStageHint(done ? 'visit-flowers' : undefined, 'butterfly', blooms[round % blooms.length])
  const [path, visitFlower] = useState<number[]>([])
  const butterfly = path.at(-1)
  const guide = path.length ? (path[0] + 1) % count : 0
  const switchTool = !done && needs[focus] !== tool
  const target = switchTool ? needs.findIndex(need => need === tool) : focus
  const guideTool = switchTool && (target < 0 || !visit.success || needs[visit.spot] !== undefined)
  function water(i: number) {
    const success = needs[i] === tool
    move({ spot: i, turn: visit.turn + 1, weather: tool, success })
    if (!success) {
      sfx('boing', { vol: 0.52, pitch: 0.88 })
      return
    }
    sfx(tool ? 'ding' : 'splash', { vol: 0.68, pitch: 0.96 + growth[i] * 0.1 })
    const next = growth.map((v, j) => i === j ? v + 1 : v)
    grow(next)
  }
  return <div className="ac-stage ac-garden">
    <Meadow />
    {done ? <div className="ac-action-row ac-weather ac-pollen">
      <Art name="butterfly" size={58} className="ac-sway"/>
      {[0,1].map(i => <span key={i}>{path[i] !== undefined && <Art name={blooms[(round + path[i]) % blooms.length]} className="ac-pop"/>}</span>)}
    </div> : <div className="ac-action-row ac-weather">
      {sky.map((name, i) => <button key={i} className="ac-tile" disabled={done} aria-label={i ? 'Sun' : 'Rain'}
        aria-pressed={tool === i} onClick={() => choose(i)}>
        <Art name={name} size="86%" className={guideTool && i === needs[focus] ? 'ac-sway' : ''} />
        {tool === i && <span className="ac-check"><Check size={23} strokeWidth={4} /></span>}
        {guideTool && i === needs[focus] && <HintHand />}
      </button>)}
    </div>}
    <div className="ac-pots">
      {growth.map((stage, i) => {
        const open = needs[i] !== undefined
        const visiting = visit.spot === i
        const bloom = blooms[(round + i) % blooms.length]
        return <button key={i} disabled={done ? path.includes(i) : !open}
          aria-label={done ? 'Visit flower ' + (i + 1) : 'Plant ' + (i + 1) + ', ' + stage + ' of ' + recipes[i].length + (open ? ', needs ' + (needs[i] ? 'sun' : 'rain') : ', in bloom')} onClick={() => {
            if (!done) return water(i)
            playScale(path.length, 'bell')
            sfx('sparkle', { vol: 0.6 })
            visitFlower([...path, i])
            if (path.length) win()
          }}>
          <span className="ac-clay"><span className="ac-growth">
            {recipes[i].map((_, j) => <span key={j} className={j < stage ? 'ac-grown' : ''} />)}
          </span></span>
          {stage === 0 ? <Sticker name="chestnut" x={50} y={65} width={30} /> :
            <span className="ac-plant ac-pop" key={stage} style={{ width: open ? (stage === 1 ? '56%' : '70%') : '85%' }}>
              <Art name="seedling" />
              {!open && <Sticker name={bloom} x={52} y={26} width={77} effect={done ? 'ac-hop' : 'ac-pop'} />}
            </span>}
          {open ? <span className="ac-request">
            <Art key={visiting ? visit.turn : 0} name={sky[needs[i]]} size="90%" className={visiting && !visit.success ? 'ac-wiggle' : visiting && guideTool ? 'ac-sway' : ''} />
          </span> : done ? <>
            {butterfly === i && <Sticker name="butterfly" x={50} y={14} width={55} effect="ac-hop"/>}
            {path.length === 2 && path.includes(i) && <Sticker name={blooms[(round+path[1-path.indexOf(i)]) % blooms.length]} x={75} y={57} width={36} effect="ac-pop"/>}
            {i===guide && path.length<2 && <HintHand/>}
          </> : <Sticker name={friends[(i + round) % friends.length]} x={50} y={14} width={39} effect="ac-sway" />}
          {visiting && visit.success && <Sticker key={visit.turn} name={visit.weather ? 'sparkles' : 'sweat-droplets'}
            x={50} y={40} width={40} effect="ac-weather-drop" />}
          {open && !guideTool && target === i && <HintHand />}
        </button>
      })}
    </div>
  </div>
}
