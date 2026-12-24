import { useState, type PointerEvent } from 'react'
import { RotateCw, Sparkles as Light } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { Hills, range, rotate, Sky, Sparkles, Stars, useSeed } from './shared'

const flowers = ['blossom', 'hibiscus', 'sunflower', 'cherry-blossom']
const hops = 4
function location(row: number, column: number) {
  return { x: 50 + column * 23 + (row % 2 ? 4 : -4), y: 91 - row * 16 }
}

export function BeeHop({ win, round }: GameProps) {
  const seed = useSeed()
  const [route, setRoute] = useState<number[]>([])
  const [nudge, setNudge] = useState(0)
  const [home, setHome] = useState(false)
  const row = route.length
  const trail = [0, ...route].map((c, r) => location(r, c))
  const bee = home ? { x: 50, y: 10 } : trail[row]
  function fly(r: number, c: number) {
    if (home) return
    if (r !== row + 1) return setNudge(nudge + 1)
    if (r === hops + 1) {
      setHome(true)
      win()
    } else {
      setRoute([...route, c])
    }
  }
  return (
    <div className="bl-board bl-meadow">
      <Sky/><Hills/>
      <div className="bl-comb bl-row" aria-label={`${row} of 4 drops`}>
        {range(hops).map(i => <i key={i} className={row > i ? 'bl-filled bl-pop' : ''}/>)}
      </div>
      <svg className="bl-routes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={trail.map(p => p.x + ',' + p.y).join(' ')} stroke="#dea52d" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
        {(row < hops ? [-1, 0, 1] : [0]).map(c => {
          const next = row === hops ? { x: 50, y: 10 } : location(row + 1, c)
          return <path key={c} d={`M${bee.x} ${bee.y}Q${bee.x} ${bee.y - 7} ${next.x} ${next.y}`} fill="none"
            stroke="#84613e" strokeWidth=".65" strokeDasharray="1 1.4"/>
        })}
      </svg>
      {range(hops).map(i => [-1, 0, 1].map(c => {
        const { x, y } = location(i + 1, c)
        const visited = route[i] === c
        const ready = row === i
        const name = flowers[(seed + round + i + c + 1) % flowers.length]
        return (
          <button key={i + ':' + c} className={'bl-flower' + (ready ? ' bl-reachable' : visited ? ' bl-picked' : '')}
            aria-label={`${name} in row ${i + 1}`} tabIndex={ready ? 0 : -1}
            style={{ left: x + '%', top: y + '%' }} onClick={() => fly(i + 1, c)}>
            <Art name={visited || ready ? name : 'tulip'} key={nudge} className={ready && nudge ? 'bl-wiggle' : ''}/>
            {visited && <Art name={(i + c + 1) % 2 ? 'butterfly' : 'lady-beetle'} size="52%" className="bl-visitor bl-pop"/>}
          </button>
        )
      }))}
      <button className={'bl-hive' + (row === hops ? ' bl-reachable' : '')} aria-label="Hive" onClick={() => fly(hops + 1, 0)}>
        <svg viewBox="0 0 100 100" key={nudge} className={row === hops ? 'bl-bob' : ''}>
          <path stroke="#82512c" strokeWidth="8" d="M50 0V25"/>
          {[52, 72, 90, 84].map((width, i) =>
            <rect key={i} x={50 - width / 2} y={14 + i * 18} width={width} height="24" rx="12" fill="#ffca37" stroke="#dc8821" strokeWidth="4"/>)}
          <circle cx="50" cy="68" r="15" fill="#724529"/>
        </svg>
      </button>
      <Art name="honeybee" size="clamp(54px, 10cqw, 84px)" className="bl-bee"
        style={{ left: bee.x + '%', top: bee.y + '%', transform: route.at(-1) === 1 ? 'scaleX(-1)' : undefined }}/>
      {home && <div className="bl-honey bl-pop"><i/><Art name="honey-pot"/><Sparkles/></div>}
    </div>
  )
}

const ingredients = ['strawberry', 'blueberries', 'lemon']
const recipes = [
  { a: 0, b: 0, color: '#fc465d', friend: 'crab' },
  { a: 0, b: 1, color: '#ae61ed', friend: 'octopus' },
  { a: 0, b: 2, color: '#fe903f', friend: 'fox' },
  { a: 1, b: 1, color: '#4b91ee', friend: 'dolphin' },
  { a: 1, b: 2, color: '#62cc64', friend: 'frog' },
  { a: 2, b: 2, color: '#ffd740', friend: 'front-facing-baby-chick' },
]
// The six discoveries live for this visit only, even when the shell remounts
// the game for another round. No names or device storage are needed.
const discoveries = new Set<number>()

function Recipe({ index, hidden }: { index: number; hidden: boolean }) {
  const { a, b, friend } = recipes[index]
  return (
    <div className="bl-recipe">
      <Art name={friend} size="55%" className={hidden ? 'bl-hidden' : 'bl-pop'}/>
      <div className="bl-row"><Art name={ingredients[a]}/><Art name={ingredients[b]}/></div>
    </div>
  )
}

export function MagicMix({ win, round }: GameProps) {
  const [first, setFirst] = useState(-1)
  const [book, setBook] = useState<number[]>([])
  const [reveal, setReveal] = useState(false)
  const [suggestion] = useState(() => rotate(range(recipes.length), round).find(i => !discoveries.has(i)))
  const result = reveal ? recipes[book[book.length - 1]] : null
  const color = result?.color ?? recipes.find(r => r.a === first && r.b === first)?.color
  const complete = book.length === 3
  function pour(index: number) {
    if (reveal) return
    if (first === -1) return setFirst(index)
    const recipe = recipes.findIndex(item => item.a === Math.min(first, index) && item.b === Math.max(first, index))
    discoveries.add(recipe)
    setBook([...book, recipe])
    setReveal(true)
    if (book.length === 2) win()
  }
  return (
    <div className="bl-board bl-mix">
      <Stars/>
      <div className="bl-shelf bl-row">
        {range(recipes.length).map(i => (
          <div className={i === suggestion && !discoveries.has(i) ? 'bl-new-pair' : ''} key={i}>
            <Recipe index={i} hidden={!discoveries.has(i)}/>
          </div>
        ))}
        {discoveries.size === recipes.length && <Art name="rainbow" size="22%" className="bl-full-shelf"/>}
      </div>
      <div className="bl-brew">
        <div className="bl-slots bl-row">
          {[result ? result.a : first, result ? result.b : -1].map((id, i) =>
            <span key={i} className={id < 0 && (i === 0 || first >= 0) ? 'bl-bob' : ''}>
              {id >= 0 ? <Art name={ingredients[id]} className="bl-pour"/> : <Light/>}
            </span>)}
        </div>
        <div className="bl-flask">
          <div className="bl-bottle">
            <div className="bl-liquid" style={{ backgroundColor: color, height: reveal ? '85%' : first === -1 ? 0 : '43%' }}/>
            {result && <Art name={result.friend} size="81%" className="bl-pop"/>}
          </div>
          {result && <Sparkles/>}
        </div>
      </div>
      <div className={'bl-book' + (complete ? ' bl-dance' : '')}>
        {range(3).map(i => <div key={i}>{book[i] !== undefined && <Recipe index={book[i]} hidden={false}/>}</div>)}
      </div>
      <div className="bl-tray bl-row">
        {reveal ?
          <button aria-label="Mix again" disabled={complete} onClick={() => { setFirst(-1); setReveal(false) }}>
            <RotateCw size={48} strokeWidth={3} className="bl-bob"/>
          </button> :
          ingredients.map((fruit, i) => <button key={fruit} aria-label={fruit} onClick={() => pour(i)}>
            <Art name={fruit} size="87%" />
          </button>)}
      </div>
    </div>
  )
}

const creatures = ['jellyfish', 'octopus', 'tropical-fish', 'crab', 'blowfish', 'fish']
const reefColors = ['#fa9cee', '#f684d9', '#ffc936', '#fe7c85', '#ffe785', '#37e2f5']
const spots = [[19, 27], [52, 19], [81, 34], [27, 62], [56, 68], [82, 71]]

export function OceanGlow({ win, round }: GameProps) {
  const seed = useSeed()
  const positions = rotate(spots, seed).filter((_, i) => i % 2 === 0)
  const [beam, setBeam] = useState({ x: positions[0][0], y: positions[0][1] })
  const [found, setFound] = useState<number[]>([])
  const [ripples, setRipples] = useState(0)
  const full = found.length === 3
  function light(index: number) {
    if (found.includes(index)) return
    const [x, y] = positions[index]
    setBeam({ x, y })
    setFound([...found, index])
    if (found.length === 2) win()
  }
  function search(event: PointerEvent<HTMLDivElement>) {
    if (full) return
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    const x = 100 * (event.clientX - left) / width
    const y = 100 * (event.clientY - top) / height
    setBeam({ x, y })
    if (!event.buttons) return
    const nearest = positions.findIndex(([cx, cy]) => Math.hypot((cx - x) * width, (cy - y) * height) < Math.max(5200, width * 11))
    if (nearest >= 0) light(nearest)
    else if (event.type === 'pointerdown') setRipples(value => value + 1)
  }
  const nearest = positions.map(([x, y], i) => ({ i, distance: Math.hypot(x - beam.x, y - beam.y) }))
    .filter(({ i }) => !found.includes(i)).sort((a, b) => a.distance - b.distance)[0]?.i
  return (
    <div className={'bl-board bl-reef' + (full ? ' bl-lit' : '')} onPointerDown={search} onPointerMove={search}>
      <Stars count={45}/>
      <div className="bl-kelp" aria-hidden="true">
        {['coral', 'herb', 'coral', 'spiral-shell', 'herb', 'coral'].map((name, i) =>
          <Art key={i} name={name} size="23%" style={{ transform: i % 2 ? 'scaleX(-1)' : undefined }}/>)}
      </div>
      <div className={'bl-beam' + (!found.length && !ripples ? ' bl-seek' : '')}
        style={{ left: beam.x + '%', top: beam.y + '%' }}/>
      {positions.map(([x, y], i) => {
        const seen = found.includes(i)
        const creature = (i + round + seed) % creatures.length
        return (
          <button key={i} className={seen ? 'bl-friend' : 'bl-eyes'} aria-label={seen ? creatures[creature] : 'Light up spot ' + (i + 1)}
            aria-pressed={seen} onClick={() => light(i)} style={{ left: x + '%', top: y + '%' }}>
            {seen ?
              <span className="bl-pop" style={{ background: 'radial-gradient(' + reefColors[creature] + ' 4%, transparent 69%)' }}>
                <Art name={creatures[creature]} size="78%" className="bl-bob"/>
              </span> :
              <>
                <Art name="eyes" size="64%" className="bl-bob"/><Art name="bubbles" size="58%"/>
                {(nearest === i && ripples > 0 || !found.length && i === 0) && <i key={ripples}/>}
              </>}
          </button>
        )
      })}
    </div>
  )
}
