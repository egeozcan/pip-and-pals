import { useState } from 'react'
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react'
import { Art, playScale, sfx, useStageHint, type GameProps } from '../../kit'
import { at, Hand, pct, range, Smile, Spray, Stage, Sticker, Tick } from './shared'
type Snack = { count:number; total:number; fruit:string }
const fruitSets=[['strawberry','tangerine','grapes'],['lemon','cherries','pear'],['kiwi-fruit','red-apple','strawberry']]
const portions=[[3,4,5],[4,5,4],[5,6,5]]
const shares=[[0,1,1],[2,1,0],[1,3,2]]

function Gator({ hungry=false }: { hungry?:boolean }){
  return <svg viewBox="0 0 116 96" className="em-fill em-shadow" aria-hidden>
    <path d="M12 41Q2 14 27 9Q41 5 54 19Q71 0 84 15L99 53Q110 98 52 92Q10 93 9 65Z" fill="#65c954" stroke="#1b7950" strokeWidth="4"/>
    {[29,68].map(x=><g key={x}>
      <ellipse cx={x} cy="28" rx="14" ry="15" fill="white"/><ellipse cx={x+2} cy="29" rx="8" ry="11" fill="#26324d"/><circle cx={x+5} cy="24" r="3" fill="white"/>
    </g>)}
    <path d="M26 57Q31 90 83 90Q110 91 103 65" fill="#f3ed80" stroke="#2d9055" strokeWidth="4"/>
    {hungry && <g>
      <path d="M26 53Q28 85 81 85T102 61" fill="#59213c"/>
      <ellipse cx="70" cy="79" rx="23" ry="6" fill="#f26886"/>
      <path d="M37 73L39 66L45 80M86 86L92 76L95 83" fill="white"/>
    </g>}
    <g transform={hungry?'rotate(-13 27 60)':''}>
      <path d="M21 57Q31 42 57 47Q108 27 111 53Q116 76 63 72Q24 73 21 57" fill="#83e658" stroke="#208255" strokeWidth="4"/>
      <path d="M41 70L47 79L52 72M79 72L84 82L90 71" fill="white" stroke="#21764f" strokeWidth="1.5"/>
      <ellipse cx="81" cy="52" rx="4" ry="3" fill="#24824d"/><ellipse cx="99" cy="50" rx="4" ry="3" fill="#24824d"/>
      <path d="M52 54L60 52" stroke="white" strokeLinecap="round" strokeWidth="4"/>
    </g>
    <ellipse cx="18" cy="48" rx="8" ry="5" fill="#ff9774"/>
  </svg>
}
function Turtle(){
  return <svg viewBox="0 0 116 96" className="em-fill em-shadow" aria-hidden>
    <path d="M15 68Q22 90 8 88M84 67Q95 91 74 87" stroke="#5dbe67" strokeWidth="11" strokeLinecap="round" fill="none"/>
    <path d="M6 69C5 4 87 -5 94 67Q54 94 6 69" fill="#359877" stroke="#205e5c" strokeWidth="4"/>
    <path d="M7 64Q38 77 91 63M15 40L30 48L42 36L40 25M30 48L25 67M42 36L56 43" stroke="#ffdf72" strokeWidth="6" fill="none"/>
    <circle cx="80" cy="47" r="32" fill="#98e877" stroke="#31855a" strokeWidth="3"/>
    <Smile x={80} y={46} k={.9}/>
  </svg>
}
function Wagon({snack}: {snack:Snack}) {
  const canopy=snack.total-snack.count===2
  return <div className="em-wagon em-pop" role="img" aria-label={'Car with '+snack.count+' '+snack.fruit}>
    {range(snack.count).map(i=><Art key={i} name={snack.fruit}/>)}
    <div className="em-at em-roof" style={at(50,-30)}>
      <span className="em-at" style={at(50,60)}><Turtle/></span>
      <div className={canopy?'em-canopy':'em-propeller'}>{range(snack.total-snack.count).map(i=><Art key={i} name={snack.fruit}/>)}</div>
    </div>
  </div>
}
export function ChompPond({round,win}:GameProps) {
  const r=round%3
  const [cars,record]=useState<Snack[]>([])
  const [share,setShare]=useState(shares[r][0])
  const [miss,hint]=useState(0)
  const [moves,move]=useState(0)
  const [change,transfer]=useState(0)
  const leg=Math.min(cars.length,2)
  const total=portions[r][leg],fruit=fruitSets[r][leg]
  const target=Math.floor(total/2)+1
  const ready=share>=target
  useStageHint(ready?'chomp-ready':undefined, 'crocodile', fruit)
  const reverse=r===1 || (r===2 && leg===1)
  const done=cars.length===3
  const order=range(total)
  if(reverse) order.reverse()
  function give(next:number) {
    if(next<0 || next>=total) { sfx('boing', { vol: 0.5, pitch: 0.9 }); return hint(miss+1) }
    playScale(next, 'marimba', 0.4)
    transfer(next-share)
    setShare(next); move(moves+1); hint(0)
  }
  function chomp() {
    if(!ready) { sfx('boing', { vol: 0.52, pitch: 0.86 }); return hint(miss+1) }
    sfx('chomp', { vol: 0.82 })
    record([...cars,{count:share,total,fruit}])
    move(0);hint(0);transfer(0)
    if(leg===2)win()
    else setShare(shares[r][leg+1])
  }
  const divider=(n:number)=>pct(100*(reverse?total-n:n)/total)
  return <Stage id="chomp-pond">
    <span role="status" className="em-speech">
      {done?'Train ready':`Gator has ${share}, turtle has ${total-share}. ${ready?'Ready to chomp!':'Give gator more.'}`}
    </span>
    <div className={'em-train em-at'+(done?' em-roll':'')} style={at(50,done ? 64 : 14)}>
      {cars.map((s,i)=><Wagon key={i} snack={s}/>)}
      {!done && range(3-cars.length).map(i=><div key={i} className="em-empty-car"/>)}
      {done && <div className="em-at em-engine" style={at(82,-136,23,20)}><Gator hungry/></div>}
    </div>
    {!done && <>
      {[0,1].map(side=>{
        const gator=side===(reverse?1:0)
        const n=gator?share:total-share
        const y=34+side*23
        const face=<span key={moves+'-'+miss} className={'em-fill '+(miss?'em-rock':'em-pop')}>{gator?<Gator hungry={ready}/>:<Turtle/>}</span>
        return <div className="em-fill em-dinner" key={side}>
          {gator ? <button className="em-at em-jaws" style={at(16,y,27,22)} aria-label={'Chomp '+share} onClick={chomp}>{face}
            {ready && <><Tick/><Hand/></>}
          </button>:<span className="em-at" style={at(16,y,25,21)}>{face}</span>}
          <button className="em-at em-plate" style={at(65,y)} onClick={()=>give(share+(gator?1:-1))}
            aria-label={(gator?'Gator':'Turtle')+' plate '+n} aria-description="Move one fruit to this plate">
            {range(total).map(i=><span key={i} className={i<n && i>=total-n ? 'em-extra':''}>
              {i<n && <Art name={fruit} className={i>=n-(gator?change:-change) ? (side?'em-share-down':'em-share-up'):'em-pop'}/>}
            </span>)}
            <strong>{n}</strong>
            {n<(gator?total-1:total) && <Plus/>}
            {gator && !ready && !miss && <Hand wait={!!moves}/>}
          </button>
        </div>
      })}
      <div className="em-at em-platter" style={at(50,84)}>
        {order.map(i=>{
          const guard=i===total-1
          const Arrow=(i<share)===reverse ? ArrowLeft : ArrowRight
          return <button key={i} aria-label={guard?'Turtle keeps one':'Give gator '+(i<share?i:i+1)} className={i<share?'em-gator-side':'em-turtle-side'}
            onClick={()=>give(i<share ? i : i+1)}>
            <Art name={fruit} className={guard&&miss?'em-rock':'em-pop'}/>
            {guard?<span className="em-paw"/>:<Arrow/>}
            {i===target-1 && !ready && miss>0 && <Hand left={reverse}/>}
          </button>
        })}
        <span className="em-break" style={{left:divider(share)}}/>
        {!ready && miss>0 && <span className="em-target" style={{left:divider(target)}}/>}
        {[false,true].map(end=><span key={String(end)} className="em-at em-sign" style={at(end?90:10,1,12,10)}>{end===reverse?<Gator/>:<Turtle/>}</span>)}
      </div>
    </>}
    {done && <Spray/>}
  </Stage>
}
