import { useRef, useState, type PointerEvent } from 'react'
import { Art, type GameProps } from '../../kit'
import { Stage, Tick, Hint, at } from './common'
import { Pet, Bow, type PetName } from './Pet'
import { Mark, type Shape } from './Mark'
import './clinic.css'

type Issue = 'mud' | 'tangles' | 'leaf'
type Visit = { animal: PetName, issues: Issue[], fabric: string }
const visits: Visit[] = [
  { animal: 'kitten', issues: ['mud','tangles'], fabric: '#ef6881' },
  { animal: 'puppy', issues: ['leaf','tangles','mud'], fabric: '#008b8a' },
  { animal: 'bear', issues: ['tangles','mud','leaf'], fabric: '#9570cc' },
]
const tools = { mud: 'Sponge', tangles: 'Brush', leaf: 'Tweezers' }
const badges: Shape[] = ['star', 'heart', 'daisy']

function Tool({ kind }: { kind: Issue }) {
  if (kind === 'mud') return <Art name="sponge" size="83%"/>
  return <svg viewBox="0 0 80 80" aria-hidden="true">
    {kind === 'tangles' ? <g transform="rotate(35 40 40)">
      <rect x="34" y="23" width="13" height="56" rx="6" fill="#ec7245" stroke="#98412f" strokeWidth="3"/>
      <rect x="20" y="2" width="40" height="47" rx="17" fill="#ffa55e" stroke="#98412f" strokeWidth="3"/>
      <rect x="25" y="6" width="30" height="38" rx="13" fill="#ffedef"/>
      <path d="M32 14V37M40 11V40M48 14V37" stroke="#824453" strokeWidth="4" strokeDasharray="1 6" strokeLinecap="round"/>
    </g> : <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M11 45L9 29L58 5Q83 8 73 28L43 73L27 68L45 44L57 21L31 36Z" fill="#8ad8e9" stroke="#1b5b79" strokeWidth="3"/>
      <path d="M14 30L45 15M62 43L46 66" stroke="#fff9cd" strokeWidth="5"/>
      <circle cx="65" cy="14" r="5" fill="#ffd47a"/>
    </g>}
  </svg>
}

function Problem({ issue }: { issue: Issue }) {
  if (issue === 'leaf') return <Art name="maple-leaf"/>
  return <svg viewBox="0 0 80 80" aria-hidden="true">
    {issue === 'mud' ? <>
      <path d="M13 44Q13 24 24 26Q25 5 41 13Q52 21 59 12Q75 8 66 27Q58 35 71 43Q78 56 60 57Q42 77 30 63Q19 70 15 56Q0 54 13 44" fill="#75412f" stroke="#4f2c27" strokeWidth="3"/>
      <circle cx="9" cy="24" r="6" fill="#9e5932"/><circle cx="66" cy="69" r="5" fill="#9e5932"/>
      <path d="M28 34Q30 24 37 25" stroke="#bb714a" strokeWidth="7" strokeLinecap="round" fill="none"/>
    </> : <>
      <path d="M5 61Q25 82 48 59T59 30Q46 25 46 41T73 42C94 26 45 4 36 33S12 49 14 29S58 27 37 57S2 41 18 42S44 66 58 66" stroke="#713626" strokeWidth="9" strokeLinecap="round" fill="none"/>
      <path d="M5 60Q22 75 37 60M32 23Q12 11 15 34M49 18Q71 9 75 24" stroke="#ed9144" strokeLinecap="round" strokeWidth="4" fill="none"/>
    </>}
  </svg>
}

export function PawsClinic({ round, win }: GameProps) {
  const level = round % 3
  const visit = visits[level]
  const [clean, treat] = useState<Issue[]>([])
  const [tool, pick] = useState<Issue>()
  const [spot, select] = useState<Issue>()
  const [bath, wash] = useState(false)
  const [popped, pop] = useState<Shape[]>([])
  const [gift, offer] = useState('')
  const [drag, carry] = useState<{issue: Issue, x: number, y: number}>()
  const moved = useRef(false)
  const remaining = visit.issues.filter(i => !clean.includes(i))
  const need = spot ?? tool ?? remaining[0]
  const healthy = !remaining.length
  const pos = { mud: at(level === 1 ? 80 : 20, 66), tangles: at(50, 20), leaf: at(level === 1 ? 16 : 84, 23) }
  function apply(issue: Issue) {
    pick(undefined)
    select(undefined)
    if (issue === 'mud') wash(true)
    else treat([...clean, issue])
  }
  function pickTool(issue: Issue) {
    if (spot === issue) return apply(issue)
    select(undefined)
    pick(issue)
  }
  function tapSpot(issue: Issue) {
    if (tool === issue) return apply(issue)
    pick(undefined)
    select(issue)
  }
  function moveTool(e: PointerEvent<HTMLButtonElement>, issue: Issue) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const box = e.currentTarget.getBoundingClientRect()
    if (!moved.current && e.clientY >= box.top && e.clientY <= box.bottom &&
        e.clientX >= box.left && e.clientX <= box.right) return
    const stage = e.currentTarget.closest('.ce-stage')!.getBoundingClientRect()
    moved.current = true
    carry({issue, x: 100 * (e.clientX - stage.x) / stage.width, y: 100 * (e.clientY - stage.y) / stage.height})
  }
  function dropTool(e: PointerEvent<HTMLButtonElement>, issue: Issue) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || !moved.current) return
    carry(undefined)
    if (document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-spot]')?.getAttribute('data-spot') === issue) apply(issue)
    else { select(undefined); pick(issue) }
  }
  function popSoap(shape: Shape) {
    pop([...popped, shape])
    if (popped.length === 2) {
      treat([...clean,'mud'])
      wash(false)
    }
  }
  return <Stage id="paws-clinic">
    <div className="ce-visit">
      <div className="ce-cushion" style={{ backgroundColor: visit.fabric }}/>
      <div className="ce-patient">
        <span key={clean.length} className="ce-hop"><Pet name={visit.animal} happy={healthy} asleep={gift === 'blanket'}/></span>
        <span className="ce-collar" style={{ backgroundColor: visit.fabric }}/>
        {clean.includes('tangles') && <span className="ce-center ce-curl ce-enter"><Bow color={visit.fabric}/></span>}
        {!bath && remaining.map(issue => <button key={issue} data-spot={issue}
          className={'ce-condition' + ((drag ? issue === drag.issue : issue === tool || issue === spot) ? ' ce-pointed' : '')}
          style={pos[issue]} aria-label={'Check ' + issue} aria-pressed={issue === spot} onClick={() => tapSpot(issue)}>
          <Problem issue={issue}/>
          {tool === issue && <Hint delay={.25}/>}
        </button>)}
        {!drag && (bath || clean.length > 0) && <span key={bath ? 'mud' : clean.at(-1)} className="ce-center ce-groom"
          style={pos[bath ? 'mud' : clean.at(-1)!]}><Tool kind={bath ? 'mud' : clean.at(-1)!}/></span>}
        {bath && badges.map((shape, i) => <span className="ce-center ce-foam" key={shape} style={at(18 + i * 32, i === 1 ? 31 : 62)}>
          {popped.includes(shape) ? <span className="ce-enter"><Mark type={shape}/></span> :
            <button className="ce-soap" aria-label={'Pop ' + shape + ' bubble'} onClick={() => popSoap(shape)}>
              <Mark type={shape}/>{badges.find(s => !popped.includes(s)) === shape && <Hint delay={.3}/>}
            </button>}
        </span>)}
        {gift === 'yarn' && <span className="ce-center ce-yarn ce-hop"><Art name="yarn"/><i/></span>}
        {gift === 'blanket' && <span className="ce-center ce-snuggle ce-enter" style={{ backgroundColor: visit.fabric }}/>}
        {popped.length === 3 && <span className="ce-center ce-medal ce-enter"><Mark type={popped[2]}/></span>}
      </div>
      {need && !bath && <div className="ce-thought ce-enter" key={need}><Tool kind={need}/></div>}
      {clean.includes('leaf') && <span className="ce-jar ce-enter"><Art name="maple-leaf"/></span>}
      {healthy && gift && <span className="ce-center ce-love ce-bob"><Art name="red-heart"/></span>}
    </div>
    {!bath && <div className="ce-tools">
      {healthy ? ['blanket', 'yarn'].map((name, i) => <button key={name} className="ce-tile ce-care" aria-label={'Give ' + name}
        onClick={() => { offer(name); win() }}>
        {i ? <Art name="yarn" size="80%"/> : <span className="ce-cover" style={{ backgroundColor: visit.fabric }}/>}
        {!gift && !i && <Hint delay={.5}/>}
      </button>) : (Object.keys(tools) as Issue[]).map(issue => <button key={issue} data-drag
        className="ce-tile ce-care" aria-pressed={issue === tool} aria-label={tools[issue]} disabled={!remaining.includes(issue)}
        onPointerDown={e => {
          if (e.isPrimary && !e.button) { moved.current = false; e.currentTarget.setPointerCapture(e.pointerId) }
        }}
        onPointerMove={e => moveTool(e, issue)}
        onPointerUp={e => dropTool(e, issue)}
        onLostPointerCapture={e => { if (e.isPrimary) carry(undefined) }}
        onClick={e => { if (!e.detail || !moved.current) pickTool(issue) }}>
        <Tool kind={issue}/>{(tool === issue || clean.includes(issue)) && <Tick/>}
        {!tool && need === issue && <Hint delay={.3}/>}
      </button>)}
    </div>}
    {drag && <span className="ce-center ce-carried" style={at(drag.x,drag.y)}><Tool kind={drag.issue}/></span>}
  </Stage>
}
