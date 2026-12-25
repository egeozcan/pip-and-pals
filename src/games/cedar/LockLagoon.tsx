import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, Check } from 'lucide-react'
import { Art, useStageHint, type GameProps } from '../../kit'
import { Stage, Announce, Hint, range } from './common'
import './lagoon.css'

const marks = ['glowing-star', 'crescent-moon', 'sun', 'red-heart']
const friends = ['penguin', 'frog', 'fox', 'panda', 'koala', 'rabbit-face']

export function LockLagoon({ round, win }: GameProps) {
  const level = round % 3
  const [side, choose] = useState(-1)
  const [steps, turn] = useState([0, 0, 0])
  const [last, touched] = useState(-1)
  const [pickedUp, board] = useState(false)
  const [misses, nudge] = useState(0)
  const rings = useRef<(HTMLButtonElement | null)[]>([])
  const dock = useRef<HTMLButtonElement>(null)
  const active = side >= 0
  const mark = (i: number) => marks[(i + level) % marks.length]
  const friend = (i: number) => friends[level * 2 + i]
  const target = mark(Math.max(0, side))
  const wheels = steps.map((step, i) => {
    const faces = level + 2
    const distance = 1 + ((i + side + 1) % (faces - 1))
    const offset = (faces - distance + step) % faces
    const face = (n: number) => mark(((offset + n) % faces + Math.max(0, side)) % faces)
    return { face: face(0), preview: face(1), locked: active && !offset }
  })
  const lit = wheels.every(w => w.locked)
  const next = wheels.findIndex(w => !w.locked)
  const emblem = (name: string) => name.replaceAll('-', ' ')
  const destination = active ? friend(side) + ' with the ' + emblem(target) : ''
  useStageHint(!active ? 'visit-friend' : lit ? 'match-light' : undefined,
    active ? target : friend(0), active ? 'triangular-flag' : friend(1))
  useLayoutEffect(() => {
    if (!active) return
    const control = lit ? dock.current : rings.current[next]
    control?.focus({preventScroll:true})
  }, [active, lit, next])
  function spin(i: number) {
    if (!active || lit || (!level && wheels[i].locked)) return
    turn(steps.map((s, j) => i === j ? s + 1 : s))
    touched(i)
  }
  function sail(i: number) {
    if (!active) return choose(i)
    if (!lit) return
    if (i !== side) return nudge(misses + 1)
    board(true)
    win()
  }
  return <Stage id="lock-lagoon">
    <Announce>{!active ? 'Choose a friend' : lit ? 'Pick up ' + destination :
      'Sailing to ' + destination + '. ' + wheels.filter(w => w.locked).length + ' of 3 rings match.'}</Announce>
    <div className={'ce-lagoon' + (active ? ' ce-chosen' : '')}>
      <div className={'ce-beam ce-beam-' + side} hidden={!lit} />
      <svg className="ce-tower" viewBox="0 0 300 440" preserveAspectRatio="none" aria-hidden="true">
        <path d="M75 112V50H225V112L261 385H39Z" fill="#fff2c2" stroke="#6b4250" strokeWidth="5"/>
        <path d="M150 8V28M91 53V99M210 53V99" stroke="#5d4152" strokeWidth="9" strokeLinecap="round"/>
        <circle cx="150" cy="11" r="10" fill="#ffb628"/>
        <path d="M49 49L150 12L250 49Z" fill="#ed604c" stroke="#853335" strokeWidth="4" strokeLinejoin="round"/>
        <path d="M76 42L127 24L111 42Z" fill="#ff9985"/>
        <path d="M55 100H245M23 384H277" stroke="#325279" strokeWidth="17" strokeLinecap="round"/>
        <path d="M110 379V346A40 40 0 0 1 190 346V379" fill="#46759b" stroke="#25486f" strokeWidth="5"/>
      </svg>
      {active && <div key={steps.join()} className="ce-target ce-hop"><Art name={target}/></div>}
      {active && <div className="ce-door"><Art name={target}/></div>}
      {wheels.map((wheel, i) => <button key={i} style={{ top: (24.5 + 15.6 * i) + '%', width: (43 + 4 * i) + '%' }}
        ref={node => { rings.current[i] = node }}
        className={'ce-drum' + (wheel.locked ? ' ce-locked' : '')} disabled={!active || lit || (!level && wheel.locked)}
        aria-label={'Turn ring ' + (i + 1) + ', showing ' + emblem(wheel.face) +
          (active ? (wheel.locked ? ', matches ' : ', find ') + destination : '')} onClick={() => spin(i)}>
        <span className="ce-roll">{wheel.locked ? <Check strokeWidth={4}/> : <ArrowLeft strokeWidth={4}/>}</span>
        <span className="ce-medallion"><Art key={steps[i]} className={steps[i] ? 'ce-rotate-in' : ''} name={wheel.face}/></span>
        {!wheel.locked && <span className="ce-preview"><Art name={wheel.preview}/></span>}
        {active && (last >= 0 && !wheels[last].locked ? i === last : i === next) &&
          <Hint key={steps.join()} delay={last < 0 ? .4 : last === i ? .6 : 3}/>}
      </button>)}
      {[0, 1].map(i => <button key={i} aria-label={(lit ? 'Pick up ' : 'Sail to ') + friend(i) + ' with the ' + emblem(mark(i)) +
          (side === i ? ', your destination' : '')} disabled={active && !lit} ref={side === i ? dock : undefined}
        onClick={() => sail(i)} className={'ce-pennant ce-side-' + i + (side === i ? ' ce-destination' : '') + (lit ? ' ce-dock' : '')}>
        <span className="ce-flag"><Art name={mark(i)}/></span>
        {!(pickedUp && side === i) && <span className="ce-castaway ce-bob"><Art name={friend(i)}/></span>}
        {!active && <Hint delay={.45}/>}
        {lit && !pickedUp && i === side && <Hint key={misses} delay={misses ? 0 : .65}/>}
      </button>)}
      <div className={'ce-ship' + (pickedUp ? ' ce-sail-' + side : '')}>
        {pickedUp && <span className="ce-guest"><Art name={friend(side)}/></span>}
        <svg viewBox="0 0 150 84" aria-hidden="true">
          <path d="M68 4V58" stroke="#724242" strokeWidth="6" strokeLinecap="round"/>
          <path d="M63 3L12 49H63Z" fill={['#f88b5d','#77dfbf','#f9d354'][level]} stroke="white" strokeWidth="3" />
          <path d="M72 12L112 47H72Z" fill="#fff5da"/>
          <path d="M2 54H148L123 80H27Z" fill="#bb563b" stroke="#7d362b" strokeWidth="4" strokeLinejoin="round"/>
          <path d="M4 54H146" stroke="#ffce73" strokeWidth="6" strokeLinecap="round"/>
          {range(3).map(i => <circle key={i} cx={43 + i * 32} cy="67" r="8" fill={wheels[i].locked ? '#fff869' : '#173258'} stroke="#fff0b0" strokeWidth="3"/>)}
        </svg>
        {lit && <span className="ce-mast ce-enter" key={misses}><Art name={target}/></span>}
      </div>
    </div>
  </Stage>
}
