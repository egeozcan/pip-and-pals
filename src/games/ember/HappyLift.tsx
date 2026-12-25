import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ArrowDown, ArrowUp, ChevronsDown, ChevronsUp } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, Hand, Pal, pals, range, Spray, Stage, Sticker, Tick } from './shared'
const rooms=[['star','red-heart','crescent-moon'],['blossom','tropical-fish','high-voltage','butterfly'],['duck','sunflower','soccer-ball','red-apple']]
const stops=[[2,1,3],[3,4,1],[3,1,4]]
const riders=[[4,0,2],[8,7,5],[6,1,3]]
const gates=['#299684','#d85363','#7c58c5','#417dc5']
function Ticket({floor,r}: {floor:number;r:number}) {
  return <span className="em-ticket" style={{background:gates[floor-1]}}>
    <Art name={rooms[r][floor-1]}/>
    <strong>{floor}</strong>
    <span>{range(floor).map(i=><i key={i}/>)}</span>
  </span>
}
function Cabin() {
  return <svg viewBox="0 0 96 90" className="em-fill em-shadow" aria-hidden>
    <rect x="3" y="6" width="90" height="80" rx="14" fill="#ec4146" stroke="#942f45" strokeWidth="4"/>
    <rect x="11" y="14" width="74" height="56" rx="9" fill="#783448" stroke="#ffa585" strokeWidth="3"/>
    <path d="M17 79H78" strokeLinecap="round" strokeWidth="6" stroke="#ffcd55" strokeDasharray="1 9"/>
    <path d="M17 9H56" strokeLinecap="round" strokeWidth="4" stroke="#ffe697"/>
  </svg>
}
function Doors(){
  return <svg viewBox="0 0 50 50" aria-hidden>
    <rect x="2" y="3" width="46" height="44" rx="4" fill="#dd3953" stroke="#912543"/>
    <path d="M17 4V46H33V4" fill="#94efff" stroke="#992748" strokeWidth="2"/>
    <path d="M20 24H7L12 18M7 24L12 30M30 24H43L38 18M43 24L38 30" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
}
export function HappyLift({ round, win }:GameProps) {
  const r=round%3
  const floors=rooms[r].length
  const [level,setLevel]=useState([1,4,1][r])
  const [passenger,board]=useState(0)
  const [visits,deliver]=useState<number[]>([])
  const [miss,hint]=useState(0)
  const [crossed,light]=useState(0)
  const [moving,travel]=useState(false)
  const [queued,request]=useState(false)
  const controls=useRef<HTMLButtonElement>(null)
  const firstGuest=useRef<HTMLButtonElement>(null)
  const waiting=passenger<0
  const queue=range(3).filter(i=>!visits.includes(i))
  const done=visits.length===3
  const goal=stops[r][passenger]
  const express=level<=2?2:-2
  const y=(n:number)=>24+(floors-n)*(floors===3?29:21)
  useLayoutEffect(()=>{
    if(!visits.length || done) return
    const ref=waiting ? firstGuest : controls
    ref.current?.focus({preventScroll:true})
  },[passenger])
  useEffect(()=>{
    if(!moving) return
    const timer=window.setTimeout(()=>travel(false),480)
    return ()=>window.clearTimeout(timer)
  },[level,moving])
  useEffect(()=>{
    if(!moving && queued) stop()
  },[moving,queued])
  function ride(delta:number){
    if(waiting||done) return
    const next=level+delta
    if(next<1 || next>floors) { hint(miss+1); return }
    light(Math.abs(delta)>1 ? (next+level)/2 : 0)
    request(false)
    travel(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    hint(0);setLevel(next)
  }
  function stop(){
    if(level!==goal) {hint(miss+1);return}
    if(moving){request(true);return}
    request(false)
    deliver([...visits,passenger]);board(-1);hint(0);light(0)
    if(visits.length===2)win()
  }
  function key(e:KeyboardEvent){
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();ride(e.key==='ArrowUp'?1:-1)
    }
  }
  const cue=goal-level
  return <Stage id="happy-lift">
    <div className="em-at em-guidewire" style={at(16,44)}/>
    <div className="em-at em-bough" style={at(48,55)}/>
    {range(floors).map(i=>{
      const n=i+1
      const guest=visits.find(v=>stops[r][v]===n)
      const peek=miss && level===n && guest===undefined && goal!==n
      const current=n===level
      return <button key={n} aria-label={'Floor '+n+(guest!==undefined?' home '+pals[riders[r][guest]]:'')}
        className="em-at em-room" style={at(46,y(n),27,18.3)} aria-current={current?'step':undefined}
        onKeyDown={key} aria-disabled={waiting} onClick={()=>{
          if(!waiting) current?stop():ride(n-level)
        }}>
        {(guest!==undefined||peek) ? <>
          <span className="em-at em-pop" style={at(44,45,17)}><Pal n={guest!==undefined?riders[r][guest]:((r+3)%9)}/></span>
          <Sticker name={rooms[r][i]} x={81} y={65} size={8}/>{guest!==undefined&&<Tick/>}
        </>:<span className={'em-at '+(goal===n&&(miss||cue===0)?'em-ring em-rock':'')} style={at(50,50,24,16)}><Ticket floor={n} r={r}/></span>}
        <i className={'em-cable'+(n<=level?' em-lit':'')+(n===crossed?' em-spark':'')}/>
        {current && !waiting && !moving && <span className={'em-bridge'+(cue===0?' em-arrival':'')}/>}
      </button>
    })}
    <div className="em-at em-elevator" style={at(16,y(level),25,21)} role="img" aria-label={'Lift at '+level}>
      <Cabin/>{!waiting && <span className="em-at em-pop" style={at(50,41,17)} key={passenger}><Pal n={riders[r][passenger]}/></span>}
      {waiting && <Spray/>}
    </div>
    <div className="em-log">
      {range(3).map(i=><span key={i} style={{background:visits[i]===undefined?'#fff5':'white'}}>
        {visits[i]!==undefined && <Pal n={riders[r][visits[i]]}/>}
      </span>)}
    </div>
    {!waiting && <div onKeyDown={key}>
      <div className={'em-at em-wanted'+(miss?' em-rock':'')} role="img" aria-label={'Going to '+goal} style={at(83,14,26,18)}><Ticket floor={goal} r={r}/></div>
      {(r===2?[1,express,-1]:[1,-1]).map((d,i)=>{
        const fast=Math.abs(d)>1
        const Icon=fast ? d>0?ChevronsUp:ChevronsDown : d>0?ArrowUp:ArrowDown
        return <button key={i} className="em-at em-btn em-button-pip" onClick={()=>ride(d)} style={at(83,34+(r===2?18:24)*i)} aria-label={(d>0?'Up ':'Down ')+Math.abs(d)}>
          <Icon/>{range(Math.abs(d)).map(j=><i key={j} style={at(fast?43+j*14:50,80,1.8)}/>)}
          {(d===Math.sign(cue) && (r!==2 || Math.abs(cue)!==2) || fast&&cue===d) && <Hand left wait={visits.length>0&&!miss}/>}
        </button>
      })}
      <button ref={controls} className={'em-at em-btn'+(cue===0?' em-go':'')} style={at(83,89)} aria-label="Open doors" onClick={stop}>
        <Doors/>{queued?<Tick/>:cue===0&&<Hand left/>}
      </button>
    </div>}
    {waiting && !done && queue.map((p,j)=><button className="em-at em-rider" key={p} ref={j?undefined:firstGuest}
      onClick={()=>board(p)} aria-label={'Board '+pals[riders[r][p]]+' to '+stops[r][p]} style={at(83,queue.length===1 ? Math.min(80, y(level)) : 33+43*j,27,34)}>
      <span className="em-at em-pop" style={at(50,22,18)}><Pal n={riders[r][p]}/></span>
      <span className="em-at" style={at(50,72,25,17)}><Ticket floor={stops[r][p]} r={r}/></span>
      {!j&&<Hand left/>}
    </button>)}
    {!waiting && visits.length===1 && <span className="em-at em-airlift" style={at(64,y(level),10)}>
      <Sticker name="balloon" x={50} y={-45} size={11}/><Pal n={riders[r][queue.find(i=>i!==passenger)!]}/>
    </span>}
    {done && visits.slice().reverse().map((p,i)=><div key={p} className="em-at em-bob" style={at(83,25+31*i,19)}>
      <Sticker name="balloon" x={68} y={-5} size={16}/>
      <span className="em-fill"><Pal n={riders[r][p]}/></span>
      {i===1 && <Sticker name={rooms[r][stops[r][p]-1]} x={2} y={49} size={11}/>}
    </div>)}
  </Stage>
}
