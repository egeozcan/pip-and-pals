import { useState } from 'react'
import { Waves } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, Hand, Pal, range, Smile, Spray, Stage, Sticker, Tick, Undo } from './shared'
type Plot={ tower:number; crown?:number }
type Castle=(Plot|null)[]
const tops = [
  ['spiral-shell','triangular-flag','star'],
  ['hibiscus','beach-with-umbrella','crab'],
  ['crown','sunflower','butterfly'],
]
const roofs=[
  'M8 52V18H25V30H40V18H60V30H75V18H92V52Z',
  'M8 52C6 -7 94 -7 92 52Z',
  'M8 52L50 4L92 52Z',
]
const friends=[[4,2,7],[0,6,3],[8,1,5]]
const paint=['#f24f5e','#226da7','#149b79']
function Tower({ shape, r, mold=false, full=false }: { shape:number; r:number; mold?:boolean; full?:boolean }) {
  const rim=mold?paint[shape]:['#c76e35','#ac542e','#c9773e'][r]
  const sand=mold?['#ff8b7b','#4ec9f4','#66dca1'][shape]:['#ffd175','#ffa967','#ffe09a'][r]
  return <svg viewBox="0 0 100 130" className="em-fill em-shadow" aria-hidden>
    <g fill={sand} stroke={rim} strokeWidth="4" strokeLinejoin="round">
      <path d="M22 44H78L93 121Q50 132 7 121Z"/>
      <path d={roofs[shape]}/>
      <path d="M15 42H85Q92 42 92 50T85 58H15Q8 58 8 50T15 42" fill={mold?'#ffcd52':'#fff0ad'}/>
      <path d="M17 112Q50 119 83 112" fill="none" stroke="#fff9ba" strokeWidth="8"/>
    </g>
    <path d="M22 64L15 108L30 110L35 64Z" fill="#fff5"/>
    <path d="M66 61L72 120L89 118L76 61" fill="#a743411f"/>
    <path d="M23 51H79" stroke={rim} strokeDasharray={['5 9','16 7','.5 12'][r]} strokeWidth="6" strokeLinecap="round"/>
    {mold ? <>
      <path d="M16 74Q50 137 84 74" stroke="#fff" strokeWidth="7" strokeLinecap="round" fill="none"/>
      {full&&<path d="M7 120Q15 109 33 130Q60 161 93 120Q50 112 7 120" fill="#ffc65f" stroke="#b65c36" strokeWidth="4"/>}
    </> : <>
      <path d={r===1?'M31 112V80L50 65L69 80V112Z':'M30 112V87C30 58 70 58 70 87V112Z'} fill="#824445" stroke="#ffedac" strokeWidth="5"/>
      {range(8).map(i=><circle key={i} cx={i%2?78:22} cy={70+Math.floor(i/2)*10} r={i%3+1} fill="#b85c2c" opacity=".6"/>)}
      <rect x="25" y="106" width="50" height="9" rx="4" fill="#fff0b5" stroke={rim} strokeWidth="2"/>
    </>}
  </svg>
}
function BeachBuilder(){
  return <div className="em-at em-builder em-sway" style={at(50,33,45,33)}>
    <svg viewBox="0 0 170 120" className="em-fill em-shadow" aria-hidden>
      {[1,-1].map(side=><g key={side} transform={side===1?'':'translate(170 0) scale(-1 1)'}>
        <path d="M56 84Q33 78 24 95M58 90Q44 91 40 104M74 95L61 110M48 72Q24 72 22 49" stroke="#dc4535" strokeWidth="9" strokeLinecap="round" fill="none"/>
        <path d="M15 23Q-6 34 8 55Q20 68 36 53Q50 40 33 23L24 40Z" stroke="#aa3536" strokeWidth="3" strokeLinejoin="round" fill="#ff6850"/>
        <path d="M12 36L11 44" stroke="#ffd19f" strokeWidth="5" strokeLinecap="round"/>
      </g>)}
      <ellipse cx="85" cy="68" rx="49" ry="33" fill="#ff6c48" stroke="#c7373d" strokeWidth="3"/>
      <ellipse cx="85" cy="85" rx="29" ry="11" fill="#ff9d67"/>
      <Smile x={85} y={65} k={1.17}/>
      <path d="M54 46Q56 9 85 10T116 46" fill="#ffce39" stroke="#ca7829" strokeWidth="3"/>
      <path d="M48 44H122M85 11V33" stroke="#f8a923" strokeWidth="11" strokeLinecap="round"/>
      <path d="M65 32Q65 26 74 21" stroke="#fff1ba" strokeWidth="5" strokeLinecap="round" fill="none"/>
    </svg>
    <Sticker name="spiral-shell" x={-15} y={80} size={11}/>
    <Sticker name="star" x={113} y={67} size={9}/>
  </div>
}

export function SandPalace({ round, win }: GameProps) {
  const r=round%3
  const [history, record]=useState<Castle[]>([[null,null,null]])
  const [mode, decorate]=useState(false)
  const [pick, choose]=useState(-1)
  const [miss,hint]=useState(0)
  const [done, finish]=useState(false)
  const castle=history.at(-1)!
  const empty=castle.findIndex(p=>!p)
  const bare=castle.findIndex(p=>p?.crown===undefined)
  const ready=castle.some(p=>p?.crown!==undefined)
  const target=mode ? Math.max(0,bare) : Math.max(0,empty)
  function apply(i:number) {
    if(pick===-1) return hint(miss+1)
    const next=castle.slice()
    next[i]=mode ? {...castle[i]!,crown:pick} : { ...castle[i],tower:pick }
    record([...history,next])
    choose(-1)
    hint(0)
    if(!next.includes(null)) decorate(true)
  }
  return <Stage id="sand-palace">
    <div className={'em-shore'+(done?' em-surf':'')}/>
    {castle.every(plot=>!plot) && pick<0 && <BeachBuilder/>}
    {castle.map((plot,i)=>{
      const x=19+31*i
      const y=[[47,47,47],[49,39,49],[52,46,40]][r][i]
      const ghost=!mode && pick>=0
      return <button key={i} className="em-at em-plot" style={at(x,y,29,44)} aria-label={'Plot '+(i+1)+(plot?' tower '+(plot.tower+1):' empty')} onClick={()=>apply(i)}>
        <span className="em-sandbase"/>
        {plot && <span className="em-fill em-drop" key={plot.tower+'-'+history.length}>
          <Tower r={r} shape={plot.tower}/>
          <span className={'em-at '+(done?'em-bob':'')} style={at(50,68,12)}><Pal n={friends[r][i]}/></span>
          {plot.crown!==undefined && <Sticker name={tops[r][plot.crown]} size={14} x={50} y={5} className="em-sway"/>}
          <Spray color="#ffc266"/>
        </span>}
        {ghost && <span className="em-fill em-ghost"><Tower shape={pick} r={r}/></span>}
        {mode && pick>=0 && <Sticker name={tops[r][pick]} x={50} y={2} size={14} className="em-ghost"/>}
        {!plot && !ghost && <div className="em-dune"/>}
        {i===target && pick>=0 && <Hand left={i===2}/>}
      </button>
    })}
    {done ? castle.map((plot,i)=><div className="em-at em-boat" key={i} style={{...at(19+31*i,84+3*(i%2),21,15),animationDelay:-i*.4+'s'}}>
      <Sticker name={tops[r][plot?.crown??1]} x={50} y={13} size={14}/>
      <svg className="em-fill" viewBox="0 0 90 60" aria-hidden><path d="M4 28H86L69 52H24Z" fill={paint[i]} stroke="white" strokeWidth="4"/><path d="M34 40H58" stroke="#fff4b1" strokeDasharray="1 11" strokeLinecap="round" strokeWidth="6"/></svg>
    </div>) : <>
      {pick>=0 && <span className="em-at em-pop" style={at(50,13,16,19)}>
        {mode ? <Art name={tops[r][pick]}/> : <span className="em-fill em-tip"><Tower shape={pick} r={r} mold full/></span>}
      </span>}
      <Undo label="Undo castle" x={10} back={history.length>1 ? ()=>{
        const previous=history.slice(0,-1)
        record(previous);choose(-1);decorate(!previous.at(-1)!.includes(null));hint(0)
      }:undefined}/>
      {range(3).map(i=><button key={i} className="em-at em-btn" aria-pressed={i===pick} aria-label={mode?'Decorate '+tops[r][i]:'Fill bucket '+(i+1)}
        style={at(30+i*20,88)} onClick={()=>{choose(i);hint(0)}}>
        {mode?<Art name={tops[r][i]}/>:<span className="em-at" style={at(50,49,12,15)}><Tower shape={i} r={r} mold/></span>}
        {pick===i && <Tick/>}
        {pick<0 && i===target && (!ready||miss>0) && <Hand wait={!miss && history.length>1 && !mode}/>}
      </button>)}
      {mode && <button className="em-at em-btn" aria-label="Build towers" style={at(11,14)} onClick={()=>{decorate(false);choose(-1)}}>
        <span className="em-at" style={at(50,49,12,15)}><Tower shape={1} r={r} mold/></span>
      </button>}
      <button className="em-at em-btn em-go" aria-label="Bring wave" style={at(90,88)} disabled={!ready} onClick={()=>{finish(true);choose(-1);win()}}>
        <Waves/>{ready && <Hand left wait/>}
      </button>
      {miss>0 && <span className="em-at em-rock" key={miss} style={at(30+20*target,69,11,14)}>{mode?<Art name={tops[r][target]}/>:<Tower r={r} shape={target} mold/>}</span>}
    </>}
  </Stage>
}
