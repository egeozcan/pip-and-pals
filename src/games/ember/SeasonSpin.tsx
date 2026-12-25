import { useState, type PointerEvent } from 'react'
import { Check, RotateCw } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, Hand, Pal, range, Smile, Spray, Stage, Sticker, Tick, useDrag } from './shared'
const motifs=['cherry-blossom','sun','maple-leaf','snowflake']
const seasonNames=['spring','summer','autumn','winter']
const crowns=[['blossom','womans-hat'],['ribbon','crown'],['butterfly','red-heart']]
const fruit=['red-apple','pear','cherries']
const leaves=['maple-leaf','fallen-leaf','leaf-fluttering-in-wind']
const flowers=['cherry-blossom','sunflower','hibiscus']
const tint=['#ffceb7','#56dfbe','#ffb247','#b6ddff']
const canopies=[
  [[26,42,19],[38,27,19],[63,26,21],[74,42,20],[57,49,21],[40,50,20]],
  [[29,48,21],[41,31,20],[49,20,18],[63,30,17],[72,48,21],[48,54,18]],
  [[20,39,16],[39,27,20],[61,22,18],[79,38,19],[59,42,20],[39,47,19]],
]
function Branches({r,s}:{r:number;s:number}){
  const tree=[['#ffacc4','#ffcb5c','#fe8f93'][r],'#5fbc4c','#fca541','#f7fcff'][s]
  const vein=['#936148','#865340','#a85742'][r]
  return <svg viewBox="0 0 100 100" className="em-fill em-shadow" aria-hidden>
    <ellipse cx="50" cy="93" rx="33" ry="5" fill="#40364233"/>
    <path d="M37 92Q46 83 44 38H56Q54 83 65 93Z" fill={vein} stroke="#693e33" strokeWidth="2"/>
    <path d="M45 87L49 69M56 87L55 81" stroke="#f49a53" strokeWidth="2.5" strokeLinecap="round"/>
    {canopies[r].map(([x,y,d],i)=><g key={i}>
      <path d={'M50 '+(61+i%2*4)+'Q'+x+' 57 '+x+' '+y} fill="none" stroke={vein} strokeWidth="5.6" strokeLinecap="round"/>
      {s===3 && <path d={'M'+x+' '+y+'l-6 -13m6 13l10 -11'} fill="none" stroke={vein} strokeWidth="3" strokeLinecap="round"/>}
    </g>)}
    {canopies[r].map(([x,y,d],i)=><g key={i}>
      <ellipse cx={x} cy={s===3?y-11:y} rx={s===3?d*.66:d} ry={s===3?5:d} fill={s===3?'#aacee6':'#865236'} />
      <ellipse cx={x} cy={s===3?y-13:y-2} rx={s===3?d*.65:d} ry={s===3?5:d} fill={tree}/>
      <ellipse cx={x-5} cy={s===3?y-14:y-11} rx="7" ry="3" fill="#fff5" transform={'rotate(-24 '+x+' '+(y-10)+')'}/>
      {s!==3 && <path d={'M'+(x+2)+' '+(y+6)+'q-1 -8 10 -7q0 8 -10 7'} fill="#56373438"/>}
    </g>)}
    <Smile x={50} y={76} k={.26}/>
  </svg>
}
function SnowFriend({r,top}:{r:number;top?:string}){
  return <div className="em-fill">
    <svg viewBox="0 0 88 100" className="em-fill em-shadow" aria-hidden>
      <path d="M20 70L4 53M67 70L84 47" fill="none" stroke="#825043" strokeWidth="4" strokeLinecap="round"/>
      <g fill="#fff" stroke="#94bcdf" strokeWidth="3">
        {[-1,1].map(n=><ellipse key={n} cx={44+n*15} cy="15" rx={r===1?10:7} ry={r===0?16:9}/>)}
        <ellipse cx="44" cy="68" rx="29" ry="27"/>
        <circle cx="44" cy="36" r="24"/>
      </g>
      <Smile x={44} y={34} k={.69}/>
      <path d="M44 35L59 38L42 41" fill="#f9972b"/>
      <path d="M24 55Q48 62 64 55" stroke="#ee5260" strokeWidth="8" fill="none" strokeLinecap="round"/>
      <path d="M43 69V84" stroke="#303e64" strokeWidth="6" strokeDasharray=".5 9" strokeLinecap="round"/>
    </svg>
    {top&&<span className="em-at" style={{...at(52,6),width:'58%',height:'48%'}}><Art name={top}/></span>}
  </div>
}
export function SeasonSpin({round,win}:GameProps) {
  const r=round%3
  const [season,turn]=useState([0,2,3][r])
  const [visited,keep]=useState<number[]>([])
  const [top,pick]=useState(crowns[r][0])
  const [choices,drop]=useState(false)
  const [tap,replay]=useState(0)
  const [done,frame]=useState(false)
  const [surprises,reveal]=useState([false,false,false,false])
  const gifts=['honeybee','sunflower','chestnut','snowman-without-snow']
  const pics=[flowers[r],fruit[r],leaves[r],'snowflake'].map((name,i)=>surprises[i]?gifts[i]:name)
  const drag=useDrag()
  const s=season
  const complete=visited.length===4
  const active=visited.includes(s)
  const missing=range(4).find(i=>!visited.includes(i))
  function discover(){
    replay(tap+1)
    if(active) reveal(surprises.map((v,i)=>i===s?!v:v))
    if(s===1)drop(true)
    if(!active)keep([...visited,s])
  }
  function advance(){turn((s+1)%4);drop(false)}
  function finish(){frame(true);win()}
  function spin(event:PointerEvent<HTMLElement>){
    const box=event.currentTarget.parentElement!.getBoundingClientRect()
    const right=event.clientX-box.x>box.width*.5
    const below=event.clientY-box.y>box.height*.78
    turn(below?(right?2:3):(right?1:0));drop(false)
  }
  return <Stage id="season-spin">
    <div className="em-fill em-sky" style={{background:'linear-gradient('+tint[s]+'69,transparent)'}}/>
    <div className="em-hill" style={{background:['#93d05e','#70c666','#e8a649','#ebfbff'][s]}}/>
    <button className="em-at em-tree" style={at(47,29,55,54)} aria-label={'Shake '+seasonNames[s]+' tree'} onClick={discover}>
      <div className={'em-fill '+(active || choices?'em-rock':'em-pop')} key={s+'-'+tap}>
        <Branches r={r} s={s}/>
        {canopies[r].map(([x,y],i)=><Sticker key={i} name={pics[s]} x={x} y={y-(s===3?11:0)} size={i%2 ? 7 : 9} className={i%2?'em-sway':''}/>)}
      </div>
      {!active&&!choices && <Hand/>}
      {active && !done && <span className="em-at em-secret" style={at(86,78,11)}>
        <RotateCw/><Art name={surprises[s]?motifs[s]:gifts[s]} size="52%"/>
      </span>}
    </button>
    <div className={'em-at '+(active && s===2?'em-dive':'em-bob')} key={s+'-'+tap} style={at(13,44,21)}>
      <Pal n={[2,3,0][r]}/>
      {!active&&<Sticker name={pics[s]} x={57} y={-21} size={11} className="em-thought"/>}
      {done&&<Sticker name={motifs[visited[0]]} x={52} y={17} size={12}/>}
    </div>
    {(active || choices) && <div key={s+'-'+tap+'-weather'} className="em-fill em-weather">
      {range(7).map(i=><Sticker key={i} name={pics[s]} x={21+i*8} y={i%2?54:51} size={7} className="em-fall"/>)}
      {s===0&&<Sticker name={surprises[s]?'honeybee':'butterfly'} x={81} y={31} size={23} className="em-flutter"/>}
      {s===1&&active&&<><Sticker name={fruit[r]} x={23} y={48} size={12}/><Sticker name={top} x={23} y={43} size={7}/></>}
      {s===2&&range(5).map(i=><Sticker key={i} name={pics[s]} x={6+i*4} y={51-i%2*3} size={10} className="em-pop"/>)}
    </div>}
    {(s===3 && active || done) && <div className="em-at em-pop" style={at(83,43,20,24)}><SnowFriend r={r} top={top}/></div>}
    {choices && !done && crowns[r].map((name,i)=><button key={i} className="em-at em-topping" style={at(86,15+27*i,22,23)} aria-label={'Top with '+name} aria-pressed={name===top} onClick={()=>pick(name)}>
      <span className="em-at" style={at(50,58,18,19)}><SnowFriend r={r} top={name}/></span>
      {name===top && <Tick/>}
    </button>)}
    <div className={done?"em-garland em-strung":"em-garland"}>
      {visited.map((i,j)=><Sticker key={pics[i]} name={pics[i]} size={done?13:9} x={done?17+22*j:38} y={done?64-Math.abs(j-1.5)*18:40} className="em-charm em-pop"/>)}
    </div>
    {!done ? <>
      <div className="em-at em-wheel" style={at(50,78)} aria-hidden
        {...drag<HTMLDivElement>(advance,spin,()=>{})}>
        <span className="em-at" style={{...at(50,50),rotate:(s*90-45)+'deg'}}/>
      </div>
      {motifs.map((m,i)=><button className={'em-at em-btn em-spoke'+(visited.includes(i)?'':' em-unseen')} key={i}
        style={at([30,70,70,30][i],[67,67,89,89][i])} aria-label={'Turn to '+seasonNames[i]} aria-pressed={i===s}
        {...drag<HTMLButtonElement>(()=>{turn(i);drop(false)},spin,()=>{})}>
        <Art name={m}/>{visited.includes(i)&&<Tick/>}{active&&missing===i&&<Hand left={i===1||i===2}/>}
      </button>)}
      <button className={'em-at em-btn em-spoke'+(complete?' em-go':'')} style={at(50,78)}
        aria-label={complete?'Make wreath':'Spin wheel'}
        {...drag(complete?finish:advance,(event,end)=>{
          if(!complete) return spin(event)
          if(!end) return
          const box=event.currentTarget.getBoundingClientRect()
          if(event.clientX>=box.left && event.clientX<=box.right && event.clientY>=box.top && event.clientY<=box.bottom) finish()
        },()=>{})}>
        {complete?<><Check/><Hand/></>:<RotateCw/>}
      </button>
    </> : <>
      {range(12).map(i=><Sticker key={i} name={pics[visited[i%4]]} x={50+33*Math.cos(i*Math.PI/6)} y={76+14*Math.sin(i*Math.PI/6)} size={11} className="em-sway"/>)}
      <Sticker name={top} x={50} y={76} size={18} className="em-bob"/><Spray/>
    </>}
  </Stage>
}
