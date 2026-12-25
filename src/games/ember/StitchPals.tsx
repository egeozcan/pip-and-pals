import { useState } from 'react'
import { Cloud, Heart } from 'lucide-react'
import { useStageHint, type GameProps } from '../../kit'
import { at, Hand, Pal, range, Spray, Stage, Tick, Undo, useDrag } from './shared'
const yarn=[['#d01d52','#1569b5','#07a16a'],['#752796','#dd4429','#03757c'],['#db256a','#116bae','#863bac']]
const cloth=['#ffafcb','#db9965','#ffbd5b']
const patterns=['','5 3','.4 4']
const angles=[[-90,-18,54,126,198],[-90,-30,30,90,150,210],[-118,-62,0,56,124,180]]
type Knot={ hole:number; spool:number }
function Spool({n,color}:{n:number;color:string}){
  return <svg viewBox="0 0 56 56" aria-hidden>
    <rect x="10" y="6" width="36" height="44" rx="8" fill={color}/>
    <path d="M7 6H49M7 50H49" stroke="#ae7442" strokeWidth="9" strokeLinecap="round"/>
    <path d="M8 4H48M8 48H48" stroke="#ffda91" strokeWidth="4" strokeLinecap="round"/>
    {[17,27,37].map(y=><path key={y} d={'M12 '+(y+3)+'L44 '+(y-3)} stroke="white" strokeWidth="3" strokeLinecap="round" strokeDasharray={patterns[n]} opacity=".9"/>)}
  </svg>
}

export function StitchPals({ round, win }:GameProps) {
  const r=round%3
  const holes=angles[r]
  const [spool,wind]=useState(0)
  const [knots,lace]=useState<Knot[]>([{hole:0,spool:0}])
  const [fluff,stuff]=useState(0)
  const [miss,hint]=useState<number[]>([])
  const [done,hug]=useState(false)
  const [needle,move]=useState<number[]>()
  const [thread,dragThread]=useState<number[]>()
  const drag=useDrag()
  const index=(hole:number)=>knots.findIndex(k=>k.hole===hole)
  const sewn=(i:number)=>index(i)!==-1
  const neighbor=(i:number,d:number)=>(i+holes.length+d)%holes.length
  const open=(i:number)=>!sewn(i) && (sewn(neighbor(i,1))||sewn(neighbor(i,-1)))
  const options=range(holes.length).filter(open)
  const distance=(i:number)=>Math.abs(i-miss.at(-1)!)
  const near=(i:number)=>Math.min(distance(i),holes.length-distance(i))
  const next=miss.length?options.slice().sort((a,b)=>near(a)-near(b))[0]:options[0]
  const closed=knots.length===holes.length
  useStageHint(closed?'stitch-hug':undefined)
  const point=(i:number)=>
    [50+40*Math.cos(holes[i]*Math.PI/180),50+40*Math.sin(holes[i]*Math.PI/180)]
  const path=(i:number)=>{
    const end=point(neighbor(i,1))
    return 'M'+point(i).join(' ')+'A40 40 0 0 1 '+end.join(' ')
  }
  const last=yarn[r][knots.at(-1)!.spool]
  function sew(i:number,selected=spool){
    if (!open(i)) return hint([...miss,i])
    lace([...knots,{hole:i,spool:selected}]);hint([])
  }
  return <Stage id="stitch-pals">
    <div className={'em-at em-plush'+(done?' em-hugs em-hug-'+r:'')} style={at(50,done?48:39,done?85:71+fluff*2)}>
      <svg viewBox="0 0 100 100" className="em-fill em-shadow" aria-hidden>
        <circle cx="50" cy="50" r="44" fill={cloth[r]} stroke="#945453" strokeWidth="1.5"/>
        <circle cx="50" cy="50" r="41.5" fill="none" stroke="#ffe8ce" strokeWidth="5"/>
        <circle cx="50" cy="50" r="40" fill="none" stroke="#875759" strokeWidth="1.25" strokeDasharray="2 2"/>
        <ellipse cx="50" cy="61" rx={21+fluff*2} ry={19+fluff*2} fill="#fff1cd" stroke="#915047" strokeWidth="1.5" strokeDasharray="2 1.6"/>
        {[-1,1].map(n=><g key={n}>
          <ellipse cx={50+16*n} cy="73" rx="10" ry={9+fluff} fill={cloth[r]} stroke="#b86956" strokeWidth="1.4"/>
          <ellipse cx={50+16*n} cy="74" rx="6" ry="5" fill="#ffddbb"/>
          <ellipse cx={50+(done?13:24)*n} cy={done?64:57} rx={8+fluff} ry="9" fill={cloth[r]} stroke="#a75450" strokeWidth="1.4"/>
        </g>)}
        {holes.map((_,i)=>{
          const a=index(i),b=index(neighbor(i,1))
          if(a<0 || b<0) return null
          const color=knots[Math.max(a,b)].spool
          return <g key={i} strokeLinecap="round" fill="none" className="em-seam">
            <path d={path(i)} stroke={yarn[r][color]} strokeWidth="4"/>
            <path d={path(i)} stroke="#fffa" strokeWidth="1.3" strokeDasharray={patterns[color]}/>
          </g>
        })}
        {!closed && (needle ? <g strokeLinecap="round">
          <path d={'M'+point(knots.at(-1)!.hole).join(' ')+'L'+needle.join(' ')} stroke={yarn[r][spool]} strokeWidth="3.5"/>
          <circle cx={needle[0]} cy={needle[1]} r="3" fill={yarn[r][spool]} stroke="white" strokeWidth="1.5"/>
        </g> : options.map(hole=>{
          const before=neighbor(hole,-1)
          return <path key={hole} d={path(sewn(before)?before:hole)} stroke={yarn[r][spool]} strokeWidth="3"
            fill="none" strokeDasharray="2 4" strokeLinecap="round" />
        }))}
      </svg>
      <span className="em-at em-plush-head" style={at(50,35,done ? 51 : 34+fluff*4)}><Pal n={[2,3,0][r]} sleep={!done}/></span>
      {holes.map((_,i)=>{
        const [x,y]=point(i)
        const dot=<span className={'em-grommet'+(open(i)?' em-ready':'')} style={{background:sewn(i)?yarn[r][knots[index(i)].spool]:undefined}}/>
        return closed ? <span key={i} style={at(x,y,9)} className="em-at">{dot}</span> :
          <button key={i} className="em-at em-loop" data-loop={i} style={at(x,y,18)} aria-label={'Loop '+(i+1)+(sewn(i)?' sewn':open(i)?' open':' waiting')}
            {...drag(()=>sew(i),(event,end)=>{
              const rect=event.currentTarget.parentElement!.getBoundingClientRect()
              const px=(event.clientX-rect.x)*100/rect.width
              const py=(event.clientY-rect.y)*100/rect.height
              const hit=options.find(j=>{
                const [hx,hy]=point(j)
                return Math.hypot(px-hx,py-hy)<14
              })
              const stitch=hit ?? (!needle && open(i) ? i : undefined)
              if(stitch!==undefined) sew(stitch)
              move(end || (stitch!==undefined && knots.length===holes.length-1)?undefined:[px,py])
            },()=>move(undefined))}>
            {dot}
            {!needle && next===i&&<Hand left={x>65} wait={!miss.length && knots.length>1}/>}
            {miss.at(-1)===i && <span className="em-fill em-rock" key={miss.length}><Spray color={yarn[r][spool]}/></span>}
          </button>
      })}
      {fluff>0 && <Spray key={fluff}/>}
      {done && <Heart className="em-at em-pop" style={at(50,66,21)} fill={last} stroke="#fff4e1" strokeDasharray="1 1" strokeWidth={1}/>}
    </div>
    {!done && <Undo x={11} label="Undo stitch" back={knots.length>1 ? ()=>{
      if(fluff)stuff(fluff-1);else lace(knots.slice(0,-1))
      hint([])
    }:undefined}/>}
    {thread && <span className="em-at em-carried" style={at(thread[0],thread[1],14)}><Spool n={spool} color={yarn[r][spool]}/></span>}
    {!closed && yarn[r].map((c,i)=><button key={c} className="em-at em-btn em-spool" style={at(34+i*22,88)} aria-pressed={i===spool} aria-label={'Spool '+(i+1)}
      {...drag(()=>wind(i),(e,end)=>{
        wind(i)
        if(end){
          const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-loop]')
          if(hit) sew(Number(hit.dataset.loop),i)
          dragThread(undefined)
        }else{
          const rect=e.currentTarget.parentElement!.getBoundingClientRect()
          dragThread([(e.clientX-rect.x)*100/rect.width,(e.clientY-rect.y)*100/rect.height])
        }
      },()=>dragThread(undefined))}>
      <Spool n={i} color={c}/>{i===spool&&<Tick/>}
    </button>)}
    {closed && !done && <>
      <button className="em-btn em-at" aria-label="Add stuffing" style={at(46,88)} onClick={()=>stuff(fluff+1)} disabled={fluff>=2}><Cloud fill="white" color="#6996d3"/>{!fluff&&<Hand/>}</button>
      <button className="em-btn em-go em-at" aria-label="Hug toy" style={at(76,88)} disabled={!fluff} onClick={()=>{hug(true);win()}}><Heart fill="#fd5368"/>{fluff>0&&<Hand/>}</button>
    </>}
  </Stage>
}
