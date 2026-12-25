import { useState } from 'react'
import { Art, useStageHint, type GameProps } from '../../kit'
import { at, Hand, Pal, pals, range, Spray, Stage, Sticker, Undo, useDrag } from './shared'
const households = [[0,1],[2,3,4],[5,6,7]]
const blankets = ['#e86f84','#3998ce','#559b80']
const gifts = ['teddy-bear','duck','automobile','soccer-ball','butterfly','ribbon','doughnut','sunflower']
const lights = [['crescent-moon','star'],['blossom','red-heart'],['butterfly','high-voltage']]

export function PillowPairs({ round, win }: GameProps) {
  const r = round % 3
  const family = households[r]
  const cols = family.length
  const [past, setPast] = useState([[ [1,0,3,2], [1,2,0,5,4,3], [2,0,1,4,5,3] ][r]])
  const [chosen, choose] = useState(-1)
  const [carried,carry]=useState<{x:number;y:number}>()
  const drag=useDrag()
  const [help, hint] = useState(0)
  const [light, setLight] = useState('')
  const beds = past.at(-1)!
  const home = (i: number) => beds[i] % cols === i % cols
  const first = beds.findIndex((_,i)=>!home(i))
  useStageHint(first<0?'pillow-lights':undefined)
  const next = chosen<0 ? first : beds.findIndex((_,i)=>!home(i) && i%cols===beds[chosen]%cols)
  const x = (i: number) => 50+((i%cols)-(cols-1)/2)*(cols===3 ? 31 : 39)
  const y = (i: number) => i<cols ? 40 : 66
  function tuck(from:number,col:number) {
    const bed=beds.findIndex((_,i)=>!home(i) && i%cols===col)
    if(bed>=0 && col===beds[from]%cols) exchange(from,bed)
    else hint(help+1)
  }
  function select(i: number) {
    if (home(i)) return hint(help+1)
    hint(0)
    if (chosen<0 || chosen===i) return choose(chosen===i ? -1 : i)
    exchange(chosen,i)
  }
  function exchange(from:number,i:number) {
    if(home(i) || home(from) || beds[i]%cols===beds[from]%cols) {
      choose(from);hint(help+1);return
    }
    const swap = beds.slice()
    swap[i] = beds[from]
    swap[from] = beds[i]
    setPast([...past, swap])
    hint(swap[i]%cols!==i%cols && swap[from]%cols!==from%cols ? 1 : 0)
    choose(-1)
  }
  return <Stage id="pillow-pairs">
    {light && <div className="em-fill em-moonlight">{range(14).map(i=><Sticker key={i} name={light} x={6+(i*29)%90} y={7+(i*19)%86} size={11} className="em-bob"/>)}</div>}
    {family.map((n,col) => {
      const both=home(col) && home(col+cols)
      const looking=chosen>=0 && col===beds[chosen]%cols
      return <div key={n} data-family={col} className={'em-at em-quilt'+(looking?' em-ring':'')} style={{...at(x(col),51,29), height:'55%', backgroundColor:blankets[col]}}>
        <button className={'em-parent em-at '+(both?'em-kiss':'em-bob')} style={at(50,-19,23)}
          aria-label={'Parent '+pals[n]} onClick={()=>{
            if(chosen>=0) tuck(chosen,col)
            else choose(beds.findIndex((id,j)=>!home(j)&&id%cols===col))
          }}>
          <Pal n={n} sleep={!!light}/>{both && <Sticker name="red-heart" x={86} y={76} size={8}/>}
        </button>
      </div>
    })}
    {beds.map((id,i)=>{
      const toy = gifts[(id+2*r)%gifts.length]
      const here = home(i)
      const n = family[id%cols]
      return <button key={i} aria-label={'Bed '+(i+1)+' '+pals[n]+' with '+toy+' for '+pals[family[i%cols]]+(here?' asleep':' awake')}
        aria-pressed={i===chosen} className="em-bed em-at" data-bed={i} style={{...at(x(i),y(i),25), height:'22%'}}
        {...drag(()=>select(i),(event,end)=>{
          if(here) return
          if(end){
            carry(undefined)
            const hit=document.elementFromPoint(event.clientX,event.clientY)
            const dest=hit?.closest<HTMLElement>('[data-bed]')?.dataset.bed
            const family=hit?.closest<HTMLElement>('[data-family]')?.dataset.family
            if(dest!==undefined) exchange(i,Number(dest))
            else if(family!==undefined) tuck(i,Number(family))
            return
          }
          const box=event.currentTarget.parentElement!.getBoundingClientRect()
          choose(i)
          carry({x:100*(event.clientX-box.x)/box.width,y:100*(event.clientY-box.y)/box.height})
        },()=>carry(undefined))}>
        <div key={id+'-'+(here?help:0)} className={'em-at '+(here&&help?'em-rock':'em-pop')} style={{...at(50,chosen===i ? 20 : 39,20),opacity:carried&&chosen===i?.22:1}}>
          <Pal n={n} sleep={here}/>
        </div>
        <span className="em-cover" style={{backgroundColor:blankets[i%cols]}}><Pal n={family[i%cols]}/></span>
        <Sticker name={toy} x={light ? 83 : 24} y={light ? 9 : 75} size={light?12:9} className={light?'em-dream':'em-shadow'}/>
        {here && !light && <Sticker name="crescent-moon" x={85} y={10} size={7}/>}
        {i===next && <Hand wait={past.length>1 && !help && chosen<0} left={i%cols===cols-1}/>}
        {here && <Spray/>}
      </button>
    })}
    {carried && chosen>=0 && <span className="em-at em-shadow em-carried" style={at(carried.x,carried.y,23)}>
      <Pal n={family[beds[chosen]%cols]}/><Sticker name={gifts[(beds[chosen]+2*r)%gifts.length]} x={15} y={80} size={11}/>
    </span>}
    {chosen>=0 && <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="em-fill em-arc" aria-hidden>
      <path d={'M'+x(chosen)+' '+y(chosen)+' Q'+(x(chosen)+x(next))/2+' '+(Math.min(y(chosen),y(next))-24)+' '+x(next)+' '+y(next)} fill="none" stroke="#fff478" strokeWidth="1.7" strokeDasharray="1 3" strokeLinecap="round"/>
    </svg>}
    {!light ? <>
      <Undo label="Undo swap" x={first<0?16:50} y={89} back={past.length>1?()=>{setPast(past.slice(0,-1));choose(-1);hint(0)}:undefined}/>
      {first<0 && lights[r].map((name,i)=><button key={name} className="em-at em-btn" style={at(43+i*31,89)}
        onClick={()=>{setLight(name);win()}} aria-label={'Light '+name}><Art name={name}/>{!i && <Hand/>}</button>)}
    </> : lights[r].map((_,i)=><Sticker key={i} name={light} x={35+30*i} y={89} size={16} className="em-dream em-sway"/>)}
  </Stage>
}
