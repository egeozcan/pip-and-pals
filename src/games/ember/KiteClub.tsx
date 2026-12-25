import { useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { ArrowUp } from 'lucide-react'
import { Art, useStageHint, type GameProps } from '../../kit'
import { at, Hand, Pal, pals, range, Smile, Stage, Sticker, Tick, Undo } from './shared'
type Point={ x:number; y:number }
type Ribbon={ path:string; end:Point; reel:number; caught:number[] }
const paper = [
  'M0 -21L23 -4L0 23L-23 -4Z',
  'M0 -8C-25 -37 -32 -8 -15 0C-31 16 -9 23 0 7C9 23 31 16 15 0C32 -8 25 -37 0 -8',
  'M0 -7L6 -16L8 -8Q16 -18 27 -12Q21 -6 21 5Q8 2 0 17Q-8 2 -21 5Q-21 -6 -27 -12Q-16 -18 -8 -8L-6 -16Z',
]
const inks=[['#ed345f','#0977bc','#f58a14'],['#1b9a70','#af3bcc','#eb3151'],['#f8801c','#455bd7','#128e65']]
const palsBySky=[[2,0,1],[4,8,7],[6,3,5]]
const dash=['','3 3','.2 3.5']
const pt=(p:Point)=>p.x+' '+p.y
const clamp=(v:number)=>Math.min(93,Math.max(7,v))
const charms=['star','blossom','red-heart']
const trails=[
  [{x:34,y:62},{x:48,y:81},{x:80,y:75}],
  [{x:18,y:79},{x:51,y:64},{x:76,y:88}],
  [{x:75,y:59},{x:45,y:74},{x:18,y:86}],
]
// Test the whole stroke so a fast swipe can catch a charm between samples.
function nearSegment(p:Point,a:Point,b:Point) {
  const dx=b.x-a.x,dy=b.y-a.y
  const u=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)))
  return Math.hypot(p.x-a.x-u*dx,p.y-a.y-u*dy)<9
}

function Bow({ ink, n }: { ink:string; n:number }) {
  return <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M0 0Q-10 -10 -8 -1Q-10 8 0 1Q10 8 8 -1Q10 -10 0 0" fill={ink} stroke="white" strokeWidth=".8"/>
    <path d="M-6 -1H6" stroke="#fff9" strokeWidth="1.2" strokeDasharray={dash[n]}/>
    <circle r="2" fill="#ffdd4c" stroke="#9d593c" strokeWidth=".6"/>
  </g>
}
function Kite({ r }: { r:number }) {
  return <g transform="translate(50 25)">
    <path d={paper[r]} fill={inks[r][0]} stroke="#fffce1" strokeWidth="1.6"/>
    {r===0 && <path d="M0 -21V23L-23 -4H23L0 -21" fill="#ffcd33" stroke="#fff8b6" strokeWidth=".8"/>}
    {r===1 && [-1,1].map(n=><g key={n}><circle r="6" cx={n*16} cy="-9" fill="#ffd443"/><circle r="4" cx={n*12} cy="9" fill="#ffd3e7"/></g>)}
    {r===2 && <path d="M-21 -11L-11 0L-8 -7M21 -11L11 0L8 -7" fill="none" stroke="#ffcc5e" strokeWidth="2"/>}
    <circle r="10.5" cy="-2" fill={inks[r][2]} stroke="white" strokeWidth=".8"/>
    <Smile x={0} y={-3} k={.32}/>
    <path d="M0 7V23" stroke="white" strokeWidth="1.3"/>
  </g>
}
export function KiteClub({ round, win }: GameProps) {
  const r=round%3
  const [lines, record]=useState<Ribbon[]>([])
  const [ink, select]=useState(0)
  const [flight, fly]=useState(false)
  useStageHint(flight?'kite-invite':undefined, ['rabbit-face', 'baby-chick', 'fox'][r])
  const [passengers, board]=useState<number[]>([])
  const [draft, draw]=useState<Point[]>([])
  const [cursor, steer]=useState<Point>({x:28,y:77})
  const [miss,hint]=useState(0)
  const knot=lines.at(-1)?.end ?? {x:50,y:48}
  function section(points:Point[]):Ribbon {
    // A first touch on the kite itself should still leave a visible tail.
    if(!lines.length && points.every(p=>p.x>=20 && p.x<=80 && p.y<53)) points=[trails[r][0]]
    const end=points.at(-1)!
    const tap=points.length<3
    const bend={x:knot.x*.33+end.x*.67,y:Math.min(96,Math.max(end.y,knot.y)+9)}
    const close=Math.hypot(end.x-knot.x,end.y-knot.y)<7
    const path='M'+pt(knot)+(tap ? close
      ? ' c-18 -14 18 -14 0 0L'+pt(end)
      : ' Q'+pt(bend)+' '+pt(end)
      : ' L'+points.map(pt).join(' '))
    const stroke=tap && !close ? range(11).map(i=>{
      const t=i/10,u=1-t
      return {x:u*u*knot.x+2*t*u*bend.x+t*t*end.x,y:u*u*knot.y+2*t*u*bend.y+t*t*end.y}
    }) : [knot,...points]
    const caught=range(3).filter(i=>stroke.some((p,j)=>j>0 && nearSegment(trails[r][i],stroke[j-1],p)))
    return {path,end,reel:ink,caught}
  }
  function pointer(e:PointerEvent<HTMLButtonElement>) {
    if(!e.isPrimary || e.button>0) return
    const box=e.currentTarget.getBoundingClientRect()
    const p={ x:clamp((e.clientX-box.x)*100/box.width),y:clamp((e.clientY-box.y)*100/box.height) }
    if (e.type==='pointerdown') {
      e.currentTarget.setPointerCapture(e.pointerId)
      draw([p])
    } else if (draft.length && e.currentTarget.hasPointerCapture(e.pointerId)) {
      const prev=draft.at(-1)!
      const next=Math.hypot(prev.x-p.x,prev.y-p.y)>.7?[...draft,p]:draft
      if(e.type==='pointerup') { record([...lines,section(next)]); draw([]) }
      else draw(next)
    }
  }
  function move(e: KeyboardEvent) {
    if(!e.key.startsWith('Arrow')) return
    e.preventDefault()
    steer({x:clamp(cursor.x+(e.key==='ArrowRight'?8:e.key==='ArrowLeft'?-8:0)),
           y:clamp(cursor.y+(e.key==='ArrowDown'?8:e.key==='ArrowUp'?-8:0))})
  }
  const done=passengers.length===2
  const sky=palsBySky[r]
  const x=(i:number)=>[21,50,79][i]
  const y=(i:number)=>[[71,81,71],[81,70,78],[71,79,83]][r][i]
  const target=passengers.at(-1)
  const home=target===undefined ? 50 : Math.max(34,x(target))
  const ribbons=[...lines,...(draft.length?[section(draft)]:[])]
  const badges=new Set(ribbons.flatMap(line=>line.caught))
  const craft=<svg className="em-fill em-shadow" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
    {!ribbons.length && <path d={'M50 48L'+trails[r].map(pt).join(' ')} stroke="white" fill="none" strokeWidth="1.5" strokeDasharray="3 3"/>}
    {ribbons.map(({path,end,reel},i)=><g key={i} className="em-ribbon">
      <path d={path} stroke="white" strokeWidth="4"/>
      <path d={path} stroke={inks[r][reel]} strokeWidth="3.1"/>
      <path d={path} stroke="#fff9" strokeWidth="1" strokeDasharray={dash[reel]}/>
      <g transform={'translate('+pt(end)+')'}><Bow ink={inks[r][reel]} n={reel}/></g>
    </g>)}
    <Kite r={r}/>
    <circle cx="50" cy="48" r="2.1" fill="#fcb93b" stroke="white" strokeWidth="1"/>
  </svg>
  const patches=trails[r].map((p,i)=>{
    const sewn=badges.has(i)
    if(!sewn && flight) return null
    return <span key={i} className={'em-at em-patch'+(sewn?' em-earned':'')}
      style={at(sewn?[34,50,66][i]:p.x,sewn?[19,10,19][i]:p.y,flight?6:11)}>
      <Art name={charms[r]}/>
    </span>
  })
  if(flight) return <Stage id="kite-club">
    {done && <svg viewBox="0 0 100 100" className="em-fill" preserveAspectRatio="none" aria-hidden>
      {passengers.map((n,i)=><path key={n} d={'M'+x(n)+' '+y(n)+'Q50 '+(39+i*8)+' '+home+' 31'} stroke={inks[r][i]} fill="none" strokeWidth="1.3" strokeDasharray="3 2"/>)}
    </svg>}
    <div className={'em-at em-flying'+(done?' em-glide':'')} style={{...at(home,21,39,36),
      ...(done ? { '--em-dx': (x(passengers[0])-home)+'cqw','--em-dy':(y(passengers[0])-y(target!))*.5+'cqh' } : {})}}>
      <svg className="em-fill" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><path d="M36 19L22 132H78L64 19" stroke="#815738" strokeWidth="1.25" fill="none"/></svg>
      {craft}{patches}
      <div className="em-at em-gondola" style={at(50,129,28,12)}>
        {range(2).map(i=>i>=passengers.length && <span key={i} className="em-at em-seat" style={at(27+46*i,16,12)}/>)}
        {passengers.map((i,j)=><span className="em-at em-pop" style={at(27+46*j,16,14)} key={i}>
          <Pal n={sky[i]}/>{j===0 && <Sticker name="goggles" x={50} y={23} size={9}/>}
        </span>)}
      </div>
    </div>
    {sky.map((n,i)=>{
      const collected=passengers.includes(i)
      return <button key={i} className="em-at em-cloud" aria-label={(collected?'On board ':'Invite ')+pals[n]}
        style={at(x(i),y(i),26,25)} onClick={()=>{
          if(collected) return hint(miss+1)
          board([...passengers,i]);hint(0)
          if(passengers.length) win()
        }}>
        {!collected&&<span className="em-at em-bob" style={at(50,24,17)}><Pal n={n}/></span>}
        <Sticker name="cloud" x={50} y={65} size={26} className="em-shadow"/>
        {collected && <Tick/>}{sky.findIndex((_,j)=>!passengers.includes(j))===i && <Hand wait={passengers.length>0&&!miss}/>}
      </button>
    })}
    {!done && <Undo label={passengers.length?'Remove passenger':'Back to kite'} x={12} y={14} back={()=>{if(passengers.length)board([]);else fly(false)}}/>}
  </Stage>
  return <Stage id="kite-club">
    <button className="em-at em-canvas" style={at(50,39)} aria-label="Draw ribbon" onPointerDown={pointer} onPointerMove={pointer}
      onPointerUp={pointer} onPointerCancel={()=>draw([])} onClick={e=>{if(!e.detail)record([...lines,section([cursor])])}} onKeyDown={move}>
      {craft}{patches}
      {!lines.length && !draft.length && <span className="em-at" style={at(74,70,10)}><Hand/></span>}
      <span className="em-at aim-cursor" style={at(cursor.x,cursor.y,9)}/>
    </button>
    <Undo label="Undo ribbon" x={10} back={lines.length?()=>record(lines.slice(0,-1)):undefined}/>
    {range(3).map(i=><button key={i} className="em-at em-btn" style={at(30+i*20,88)} aria-label={'Ribbon '+(i+1)} aria-pressed={ink===i} onClick={()=>select(i)}>
      <svg viewBox="-10 -10 20 20" aria-hidden><Bow n={i} ink={inks[r][i]}/></svg>{ink===i&&<Tick/>}
    </button>)}
    <button className="em-at em-btn em-go" style={at(90,88)} disabled={!lines.length} onClick={()=>fly(true)} aria-label="Fly kite">
      <ArrowUp/>{!!lines.length && <Hand wait left/>}
    </button>
  </Stage>
}
