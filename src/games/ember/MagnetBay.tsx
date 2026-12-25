import { useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowLeftRight, ArrowRight, ArrowUpDown, RotateCw } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, Hand, range, Smile, Spray, Stage, Tick, useDrag, usePending } from './shared'
const sets=[
  ['steel key','rubber ball','iron bolt','wooden block'],
  ['paper pinwheel','steel washer','rubber ball','steel clip'],
  ['iron gear','paper pinwheel','wooden block','steel key'],
]
const metal=(item:string)=>item.startsWith('steel')||item.startsWith('iron')
function Find({name}:{name:string}){
  if(name==='iron bolt'||name==='steel clip'||name==='iron gear') return <Art name={name==='iron bolt'?'nut-and-bolt':name==='steel clip'?'paperclip':'gear'}/>
  return <svg viewBox="0 0 90 90" className="em-fill em-shadow" aria-hidden>
    {name==='paper pinwheel'?<>
      {range(4).map(n=><g key={n} transform={'rotate('+n*90+' 45 45)'}>
        <path d="M45 45L5 9H34Q52 16 45 45" fill={['#f54f71','#ffbb1a','#269ccf','#26bc87'][n]} stroke="#fff5da" strokeWidth="2"/>
        <path d="M45 45L5 9L25 40Z" fill="#573e742e"/>
      </g>)}
      <circle cx="45" cy="45" r="8" fill="#ffd031" stroke="#9e6843" strokeWidth="3"/>
    </>:name==='rubber ball'?<>
      <circle cx="45" cy="45" r="38" fill="#f35a6c" stroke="#a13e5f" strokeWidth="4"/>
      <path d="M9 34Q48 33 70 17Q87 30 81 53Q53 74 13 61Q7 46 9 34" fill="#ffe266"/>
      <path d="M11 45Q48 50 79 30" stroke="#fff3a6" strokeWidth="6" fill="none"/>
      <ellipse cx="34" cy="22" rx="13" ry="5" transform="rotate(-23 34 22)" fill="white"/>
    </>:name==='wooden block'?<g stroke="#975234" strokeWidth="3" strokeLinejoin="round">
      <path d="M9 21L31 7L81 12V61L58 82L9 74Z" fill="#ffd990"/>
      <path d="M9 21L58 26V82L9 74Z" fill="#eea65c"/>
      <path d="M58 82V26L81 12V61Z" fill="#c87840"/>
      <path d="M16 33Q35 41 45 34M19 54L41 58Q48 54 54 55M14 66Q32 61 47 71M68 28Q73 39 66 57" fill="none" stroke="#9e572b99"/>
      <ellipse cx="32" cy="48" rx="8" ry="4" fill="#bd663d"/>
    </g>:name==='steel key'?<g transform="rotate(42 45 45)" stroke="#4d6079" strokeWidth="4" strokeLinejoin="round">
      <path d="M37 33H52V60H65V71H58V80H37Z" fill="#abbfce"/>
      <path d="M45 39V71" stroke="white"/>
      <circle cx="45" cy="21" r="15" fill="none" strokeWidth="15"/>
      <circle cx="45" cy="21" r="15" fill="none" stroke="#bacedc" strokeWidth="9"/>
      <path d="M31 19Q35 6 46 7" fill="none" stroke="white"/>
    </g>:<>
      <circle cx="45" cy="45" r="27" stroke="#49617c" strokeWidth="26" fill="none"/>
      <circle cx="45" cy="45" r="27" stroke="#b4cfe3" strokeWidth="19" fill="none"/>
      <path d="M18 45Q20 19 43 18M71 45Q70 69 45 71" stroke="white" strokeWidth="8" strokeLinecap="round" fill="none"/>
    </>}
  </svg>
}
function Magnet(){
  return <svg viewBox="0 0 100 90" className="em-fill em-shadow" aria-hidden>
    <path d="M9 81V46C9 -8 91 -8 91 46V81H63V46C63 28 37 28 37 46V81Z" fill="#eb3c5a" stroke="#a02a55" strokeWidth="4" strokeLinejoin="round"/>
    <path d="M18 41Q20 17 47 15" stroke="#ff9aa1" strokeWidth="7" strokeLinecap="round" fill="none"/>
    {[8,62].map(x=><g key={x}>
      <rect x={x} y="61" width="30" height="22" rx="2" fill="#a5c9e6" stroke="#485d8b" strokeWidth="3"/>
      <path d={'M'+(x+6)+' 65v12'} stroke="white" strokeWidth="5"/>
    </g>)}
    <Smile x={50} y={19} k={.63}/>
  </svg>
}
function Flyer({slots,r,small,swap}:{slots:(string|undefined)[];r:number;small?:boolean;swap?:(i:number)=>void}){
  const body=['M12 50L19 25L40 40Q56 25 86 43L90 50Q64 72 43 58L14 65Z','M12 44Q31 22 70 35Q95 37 87 58Q50 76 12 55Z','M10 45L40 41L60 23L89 50L60 77L40 59L10 55Z'][r]
  return <div className="em-fill">
    <svg viewBox="0 0 100 100" className={swap?'em-fill em-bob':'em-fill'} aria-hidden>
      <path d="M33 53L40 12L60 12L67 53L60 89H40Z" fill="#ffc33b" stroke="#cc6a41" strokeWidth="2"/>
      <path d={body} fill={['#ff7b37','#16b496','#c36cd7'][r]} stroke="#68466b" strokeWidth="2"/>
      <circle cx="55" cy="49" r="15" fill="#b9f1ff" stroke="white" strokeWidth="2"/>
      <Smile x={55} y={47} k={.46}/>
    </svg>
    {slots.map((item,i)=>{
      const position=at([84,16,50,50][i],[50,50,17,83][i],small?8:18)
      if(swap && item) return <button key={i} className="em-at em-part" style={position}
        aria-label={'Swap '+item} onClick={()=>swap(i)}>
        <span className="em-fill em-pop" key={item}><Find name={item}/></span>
        <span>{i<2?<ArrowLeftRight/>:<ArrowUpDown/>}</span>
      </button>
      return <span key={i} style={position} className={'em-at '+(item?'em-pop':'em-blank')}>
        {item&&<Find name={item}/>}
      </span>
    })}
  </div>
}
export function MagnetBay({round,win}:GameProps) {
  const r=round%3
  const items=sets[r]
  const [picked,pick]=useState(-1)
  const [attempt,repeat]=useState(0)
  const [found,save]=useState<number[]>([])
  const [built,assemble]=useState(false)
  const [flying,launch]=useState(0)
  const [hover,aim]=useState(-1)
  const drag=useDrag()
  const [busy,start]=usePending(()=>{
    if(!found.includes(picked))save([...found,picked])
  },900)
  function tryItem(i:number){
    if(busy)return
    pick(i);repeat(attempt+1);start()
  }
  const slots=[true,false].flatMap(sticks=>{
    const parts=found.filter(i=>metal(items[i])===sticks)
    return [items[parts[0]],items[parts[1]]]
  })
  const x=(i:number)=>14+24*i
  const complete=found.length===4
  const sticky=picked>=0 && metal(items[picked])
  const ready=picked>=0 && !busy
  function swap(i:number) {
    const [a,b]=found.filter(n=>metal(items[n])===(i<2))
    save(found.map(n=>n===a?b:n===b?a:n))
  }
  if(built)return <Stage id="magnet-bay">
    <div className={'em-at em-machine '+(flying?'em-aviation':'')} style={{...at(50,43,64),scale:flying<0?'-1 1':'1'}}>
      <Flyer slots={slots} r={r} swap={flying?undefined:swap}/>{!!flying&&<Spray/>}
    </div>
    {!flying&&<div className="em-scoop"/>}
    {[-1,1].map(side=>!flying||side===flying?<button key={side} aria-label={'Fly '+(side===1?'right':'left')} className="em-at em-pull"
      style={at(50+side*32,84,28,21)} onClick={()=>{launch(side);win()}}>
      <Magnet/>{side===1?<ArrowRight/>:<ArrowLeft/>}{side===1&&<Hand left/>}
    </button>:null)}
  </Stage>
  return <Stage id="magnet-bay">
    <div className="em-at em-blueprint" style={at(50,16,30)} role="img" aria-label={'Parts '+slots.map(n=>n??'empty').join(', ')}>
      <Flyer slots={slots} r={r} small/>
    </div>
    {complete && <button className="em-at em-btn em-go em-lever" style={at(82,15)} aria-label="Assemble toy" aria-disabled={busy} onClick={()=>{if(!busy)assemble(true)}}>
      <i/><ArrowDown/>{!busy&&<Hand left/>}
    </button>}
    {ready&&<button className="em-at em-btn" aria-label="Try again" style={at(15,15)} onClick={()=>tryItem(picked)}><RotateCw/></button>}
    <div className="em-rail"/>
    <button className={'em-at em-crane'+(busy?' em-busy':'')} style={at(hover>=0?x(hover):picked<0?50:x(picked),45,23,20)}
      aria-label="Move magnet" aria-disabled={busy} {...drag(
        ()=>tryItem(complete?(picked+1)%4:items.findIndex((_,i)=>!found.includes(i))),
        (event,end)=>{
          if(busy)return
          const box=event.currentTarget.parentElement!.getBoundingClientRect()
          const i=Math.max(0,Math.min(3,Math.floor((event.clientX-box.x)*4/box.width)))
          aim(end?-1:i)
          if(end)tryItem(i)
        },()=>aim(-1)
      )}>
      <span className={'em-fill '+(busy?'em-lower':'')} key={attempt}><Magnet/></span>
      {ready && sticky && <Spray/>}
    </button>
    {items.map((item,i)=>{
      const seen=found.includes(i)
      const result=seen?metal(item)?' sticks':' stays':''
      const active=i===picked
      return <button key={i} aria-label={'Test '+item+result} aria-disabled={busy} className={'em-at em-well'+(seen?' em-tried':'')+(hover===i?' em-ring':'')}
        style={at(x(i),82,22,29)} onClick={()=>tryItem(i)}>
        {(!seen || active && (busy || sticky)) &&
          <span key={active?attempt:0} className={'em-at em-sample'+(active&&sticky?(busy?' em-cling':' em-lifted'):'')} style={at(50,42,18)}><Find name={item}/></span>}
        {seen && !(active && busy) && <span className={'em-fill em-result'+(metal(item)?' em-sticks':' em-stays')}>
          <span className="em-at" style={at(50,20,11,10)}><Magnet/></span>
          <span className="em-at" style={at(50,53,12)}>
            <Find name={item}/>
          </span>
        </span>}
        {i===items.findIndex((_,j)=>!found.includes(j)) && !busy && <Hand left={i===3} wait={picked!==-1}/>}
      </button>
    })}
  </Stage>
}
