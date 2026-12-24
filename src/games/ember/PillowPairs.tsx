import { useState } from 'react'
import { Art, type GameProps } from '../../kit'
import { at, Hand, Pal, pals, range, Spray, Stage, Sticker, Undo } from './shared'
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
  const [help, hint] = useState(0)
  const [light, setLight] = useState('')
  const beds = past.at(-1)!
  const home = (i: number) => beds[i] % cols === i % cols
  const first = beds.findIndex((_,i)=>!home(i))
  const next = chosen<0 ? first : beds.findIndex((_,i)=>!home(i) && i%cols===beds[chosen]%cols)
  const x = (i: number) => 50+((i%cols)-(cols-1)/2)*(cols===3 ? 31 : 39)
  const y = (i: number) => i<cols ? 40 : 66
  function select(i: number) {
    if (home(i)) return hint(help+1)
    hint(0)
    if (chosen<0 || chosen===i) return choose(chosen===i ? -1 : i)
    const swap = beds.slice()
    swap[i] = beds[chosen]
    swap[chosen] = beds[i]
    setPast([...past, swap])
    if (swap[i]%cols!==i%cols && swap[chosen]%cols!==chosen%cols) hint(1)
    choose(-1)
  }
  return <Stage id="pillow-pairs">
    {light && <div className="em-fill em-moonlight">{range(14).map(i=><Sticker key={i} name={light} x={6+(i*29)%90} y={7+(i*19)%86} size={11} className="em-bob"/>)}</div>}
    {family.map((n,col) => {
      const both=home(col) && home(col+cols)
      return <div key={n} className="em-at em-quilt" style={{...at(x(col),51,29), height:'55%', backgroundColor:blankets[col]}}>
        <div className={'em-parent em-at '+(both?'em-kiss':'em-bob')} style={at(50,-19,23)}>
          <Pal n={n} sleep={!!light}/>{both && <Sticker name="red-heart" x={86} y={76} size={8}/>}
        </div>
      </div>
    })}
    {beds.map((id,i)=>{
      const toy = gifts[(id+2*r)%gifts.length]
      const here = home(i)
      const n = family[id%cols]
      return <button key={i} aria-label={'Bed '+(i+1)+' '+pals[n]+' with '+toy+' for '+pals[family[i%cols]]+(here?' asleep':' awake')}
        aria-pressed={i===chosen} className="em-bed em-at" style={{...at(x(i),y(i),25), height:'22%'}} onClick={()=>select(i)}>
        <div key={id+'-'+(here?help:0)} className={'em-at '+(here&&help?'em-rock':'em-pop')} style={at(50,chosen===i ? 20 : 39,20)}>
          <Pal n={n} sleep={here}/>
        </div>
        <span className="em-cover" style={{backgroundColor:blankets[i%cols]}}><Pal n={family[i%cols]}/></span>
        <Sticker name={toy} x={light ? 83 : 24} y={light ? 9 : 75} size={light?12:9} className={light?'em-dream':'em-shadow'}/>
        {here && !light && <Sticker name="crescent-moon" x={85} y={10} size={7}/>}
        {i===next && <Hand wait={past.length>1 && !help && chosen<0} left={i%cols===cols-1}/>}
        {here && <Spray/>}
      </button>
    })}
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
