import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { Check, Undo2 } from 'lucide-react'
import type { GameProps } from '../../kit'
import { at, Hand, Stage } from './shared'
import './fish.css'

type Point = { x: number; y: number }
const skins = [
  ['#ff921e','#f95539','#fff5a8'], ['#54d0ff','#3361d7','#dcffff'], ['#ff92da','#cc418e','#fff4d3'],
  ['#e1baeb','#8049b9','#eafaff'], ['#fff147','#ff851c','#fffed3'], ['#68fbb2','#099fa3','#fcffcf'],
]

function Fish({ n }: { n: number }) {
  const [body, fin, spot] = skins[n]
  return <svg viewBox="0 0 124 90" width="100%" height="100%" className="du-shadow" aria-hidden>
    <path d="M56 30 Q51 18 42 13 Q63 1 77 25 M53 63 Q51 80 38 81 Q58 90 75 69" fill={fin} />
    <g className="du-tail">
      <path d={n % 2 ? 'M40 43 Q-6 -5 8 41 Q-8 100 40 56Z' : 'M41 49 Q20 9 2 19 L12 46 L3 79 Q22 86 41 49'}
        fill={fin} stroke="#fff9" strokeWidth="2"/>
      <path d="M18 35L30 47L16 61" stroke={spot} strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
    <ellipse cx="74" cy="47" rx={n % 2 ? 40 : 45} ry={n % 2 ? 39 : 32} fill={fin} />
    <ellipse cx="74" cy="44" rx={n % 2 ? 39 : 44} ry={n % 2 ? 36 : 29} fill={body}/>
    {n % 3 === 0 ? <path d="M55 19Q41 44 55 71 M75 16Q62 44 75 74" stroke={spot} strokeWidth="10" fill="none" /> :
      n % 3 === 1 ? [43, 62, 80].map(x => <circle key={x} cx={x} cy={x === 62 ? 24 : 34} r="7" fill={spot} />) :
      <path d="M33 42Q49 50 80 23 M47 64 Q60 63 77 47" fill="none" stroke={spot} strokeWidth="7"/>}
    <path d="M72 49Q41 41 49 62Q58 77 72 49" fill={fin} stroke="#fff8" strokeWidth="2"/>
    <circle cx="92" cy="38" r="13" fill="white"/><circle cx="95" cy="38" r="9" fill="#243150"/><circle cx="92" cy="34" r="3" fill="white"/>
    <ellipse cx="88" cy="55" rx="6" ry="3" fill="#ff827f" />
    <path d="M97 53 Q103 62 110 52" stroke="#243150" strokeLinecap="round" strokeWidth="3" fill="none" />
  </svg>
}

function Swimmer({ n, points, baby = false }: { n: number; points: Point[]; baby?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const rest = points[Math.floor(points.length * (baby ? .68 : .26))]
  useEffect(() => {
    if (!ref.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const laps = [...points, ...points.slice().reverse()]
    let facing = 1
    const frames = laps.map(({ x, y }, i) => {
      const dx = (laps[i+1]?.x ?? x) - x
      if (Math.abs(dx) > .05) facing = Math.sign(dx)
      return { left: x + '%', top: y + '%', transform: 'scaleX(' + facing + ')' }
    })
    const motion = ref.current.animate(frames, { duration: Math.min(12000, Math.max(4500, points.length * 52)), iterations: Infinity, delay: baby ? -950 : 0 })
    return () => motion.cancel()
  }, [points, baby])
  return <span ref={ref} className="du-pos" style={at(rest.x, rest.y, baby ? 12 : 20)}><Fish n={n} /></span>
}

const clamp = (n: number) => Math.max(11, Math.min(89, n))
const limit = (p: Point) => ({ x: clamp(p.x), y: clamp(p.y) })
function loop(p: Point, style: number) {
  const x = Math.max(31, Math.min(69, p.x))
  const y = Math.max(29, Math.min(71, p.y))
  return Array.from({ length: 49 }, (_, i) => {
    const t = i * Math.PI / 24
    if (style === 1) return { x: x + 20 * Math.sin(t), y: y + 12 * Math.sin(2*t) }
    if (style === 2) return { x: x + 20 * (i / 24 - 1), y: y + 12 * Math.sin(2*t) }
    return { x: x + 18 * Math.sin(t), y: y + 18 * Math.cos(t) }
  })
}

export function FishTrails({ win, round }: GameProps) {
  const [paths, setPaths] = useState<{points: Point[], fish: number}[]>([])
  const [selected, choose] = useState(0)
  const [draft, setDraft] = useState<Point[]>([])
  const [cursor, setCursor] = useState({ x: 50, y: 50 })
  const [done, setDone] = useState(false)
  const skin = (i: number) => (round * 2 + i) % skins.length
  const guide = useRef<SVGPathElement>(null)
  const finger = useRef<HTMLSpanElement>(null)
  const teaching = !paths.length && !draft.length
  useEffect(() => {
    const path = guide.current
    if (!path || !finger.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const length = path.getTotalLength()
    const points = Array.from({length: 50}, (_,i) => {
      const {x,y} = path.getPointAtLength(length * i/49)
      return { left: x + '%', top: y + '%', opacity: i === 0 || i === 49 ? 0 : 1 }
    })
    const animation = finger.current.animate(points,{duration: 3000, iterations: Infinity, easing: 'ease-in-out'})
    return () => animation.cancel()
  },[teaching])
  const place = (points: Point[]) => {
    if (paths.length < 3) {
      setPaths([...paths, {points, fish: selected}])
      choose((selected + 1) % 3)
    }
    setDraft([])
  }
  function pointer(e: PointerEvent<HTMLButtonElement>) {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    return limit({ x: (e.clientX - left) / width * 100, y: (e.clientY - top) / height * 100 })
  }
  function draw(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || paths.length === 3 || (e.type === 'pointerdown' && e.button)) return
    const p = pointer(e)
    if (e.type === 'pointerdown') {
      e.currentTarget.setPointerCapture(e.pointerId)
      setDraft([p])
    } else if (draft.length && e.currentTarget.hasPointerCapture(e.pointerId)) {
      const prev = draft[draft.length - 1]
      const distance = Math.hypot(p.x - prev.x, p.y - prev.y)
      const length = Math.floor(distance / 1.5)
      const next = length && draft.length < 600 ? [...draft, ...Array.from({ length }, (_, i) =>
        ({ x: prev.x + (p.x - prev.x) * (i + 1) / length, y: prev.y + (p.y - prev.y) * (i + 1) / length }))] : draft
      if (e.type === 'pointerup') place(next.length < 6 ? loop(p,selected) : next)
      else if (next !== draft) setDraft(next)
    }
  }
  // Some touch browsers suppress a click just after a fast series of swipes.
  // Accept a release over the check itself. Winning makes the board inert.
  function finishTouch(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== 'touch' || !e.isPrimary || !paths.length) return
    if (e.currentTarget.contains(document.elementFromPoint(e.clientX, e.clientY))) e.currentTarget.click()
  }
  function steer(e: KeyboardEvent) {
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    const { key } = e
    setCursor(limit({ x: cursor.x + (key === 'ArrowLeft' ? -9 : key === 'ArrowRight' ? 9 : 0),
      y: cursor.y + (key === 'ArrowUp' ? -9 : key === 'ArrowDown' ? 9 : 0) }))
  }
  const sample = ['M15 66Q30 8 51 46T85 32','M15 66L41 20L63 70L85 32','M15 66Q70 83 63 38T30 38T85 32'][round % 3]
  return <Stage id="fish-trails">
    <button className="du-water" aria-label="Draw a swimming path" disabled={paths.length === 3}
      onPointerDown={draw} onPointerMove={draw} onPointerUp={draw} onPointerCancel={() => setDraft([])}
      onClick={e => { if (!e.detail) place(loop(cursor,selected)) }} onKeyDown={steer}>
      {paths.map(({points,fish}, i) => <span className="du-fill" key={i}>
        <Swimmer n={skin(fish)} points={points} />
        {done && <Swimmer n={skin(fish)} points={points} baby />}
      </span>)}
      <svg className="du-fill du-trails" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {teaching && <path ref={guide} d={sample} fill="none" stroke="white" strokeWidth="1.2" strokeDasharray="2 2" />}
        {[...paths, {points:draft, fish:selected}].map(({points, fish}, i) => !points.length ? null : <g key={i} fill={skins[skin(fish)][0]} strokeLinecap="round" strokeLinejoin="round">
          <polyline points={points.map(p => p.x + ',' + p.y).join(' ')} stroke={skins[skin(fish)][0]} strokeWidth="2.5" opacity=".8" fill="none" />
          <polyline points={points.map(p => p.x + ',' + p.y).join(' ')} stroke="white" strokeWidth=".55" fill="none" />
          {points.filter((_, n) => n % Math.max(4, Math.floor(points.length / 30)) === 0).map((p, n) =>
            <g key={n} transform={`translate(${p.x} ${p.y})`} stroke="white" strokeWidth=".4">
              {fish === 0 ? <path d="M0 -2L.6 -.6L2 0L.6 .6L0 2L-.6 .6L-2 0L-.6 -.6Z" /> :
                fish === 1 ? <circle r="1.5" /> : <path d="M0 1 Q-3 3 -1 0 Q-3 -3 0 -1 Q3 -3 1 0 Q3 3 0 1" />}
            </g>)}
        </g>)}
      </svg>
      {!done && paths.length < 3 && <>
        <span className="du-pos du-bob" style={at(draft.at(-1)?.x ?? 15, draft.at(-1)?.y ?? 66, 21)}><Fish n={skin(selected)} /></span>
        {teaching && <>
          <span className="du-pos" style={at(85,32,12)}><i className="du-pearl"/></span>
          <span className="du-pos" ref={finger} style={at(85,32,12)}><Hand left/></span>
        </>}
        <span className="du-pos du-fish-cursor aim-cursor" style={at(cursor.x, cursor.y, 13)} />
      </>}
    </button>
    {!done && <div className="du-pos du-fishbar" style={at(50, 88)}>
      <button className="du-btn" disabled={!paths.length} aria-label="Undo fish"
        onClick={() => { choose(paths.at(-1)!.fish); setPaths(paths.slice(0,-1)) }}><Undo2 /></button>
      {['circle','figure eight','wave'].map((shape,n) => <button key={n} className="du-fish-choice"
        aria-label={'Choose ' + shape + ' fish'} disabled={paths.length === 3} aria-pressed={selected === n && paths.length < 3}
        onClick={() => choose(n)}>
        <Fish n={skin(n)} />
        <svg viewBox="0 0 50 18" aria-hidden><polyline points={loop({x:25,y:50},n).map(p => (p.x-6)+','+(9+(p.y-50)*.4)).join(' ')}
          fill="none" stroke="#fef9dd" strokeWidth="2.5" strokeLinecap="round"/></svg>
      </button>)}
      <button className="du-btn du-go" disabled={!paths.length} aria-label="Swim together"
        onPointerUp={finishTouch} onClick={() => { setDone(true); win() }}>
        <Check />{paths.length === 3 && <Hand left />}
      </button>
    </div>}
  </Stage>
}
