import { useState } from 'react'
import { Check, RotateCw } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, Hand, Pal, pals, range, Stage, Sticker, Tick, Undo } from './shared'
type Pack = { kind:number; cells:number[] }
const snacks = [['strawberry','grapes','sandwich'],['lemon','cherries','carrot'],['kiwi-fruit','tangerine','cookie']]
const colors = ['#fa8da1','#56c4b1','#ffbc48']
function turn(shape:number[]) {
  const maxY=Math.max(...shape.map(i=>Math.floor(i/4)))
  return shape.map(i=>4*(i%4)+maxY-Math.floor(i/4)).sort((a,b)=>a-b)
}
function Tray({ name, shape }: { name:string; shape:number[] }) {
  const cols=shape.some(j=>j%4)?2:1, rows=shape.some(j=>j>3)?2:1
  const side=shape.length===1 ? 12 : 7.8
  return <span className="em-at" style={at(50,49,side*cols,side*rows)}>
    {shape.map((j,i)=><span className="em-at" style={at((j%4+.5)*100/cols,(Math.floor(j/4)+.5)*100/rows,side)} key={j}>
      <Art name={name}/>{!i && <Sticker name="star" x={18} y={16} size={4.6}/>}
    </span>)}
  </span>
}
function Ant({ name }: { name:string }) {
  return <span className="em-ant"><Art name={name}/>
    <svg viewBox="0 0 96 48" width="100%" aria-hidden>
      <path d="M56 17L51 1M71 17L78 3M41 25L54 13M34 28L26 45M49 28L46 45M26 27L9 42" stroke="#43234a" strokeWidth="5" strokeLinecap="round" fill="none"/>
      <ellipse cx="22" cy="24" rx="19" ry="15" fill="#6e3553"/><circle cx="45" cy="26" r="13" fill="#9d536d"/>
      <circle cx="67" cy="22" r="19" fill="#703b55"/><circle cx="73" cy="18" r="5" fill="white"/><circle cx="75" cy="18" r="3" fill="#371e39"/>
      <path d="M74 28Q79 34 85 27" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  </span>
}
export function PicnicPack({ round, win }: GameProps) {
  const r=round%3, rows=r===0 ? 2 : 3, cols=r===2 ? 4 : 3
  const names=snacks[r]
  // Shape offsets are stored on a four-wide grid, including on the tray.
  const [shapes,rotate]=useState([[0],r===1?[0,4]:[0,1],r===2?[0,1,5]:[0,1,4]])
  const [history, record]=useState<Pack[][]>([[]])
  const [kind,pick]=useState(1)
  const [start,point]=useState(0)
  const [miss,hint]=useState(0)
  const [done,finish]=useState(false)
  const [placed,recommend]=useState(false)
  const grid=range(rows*cols), packs=history.at(-1)!
  const used=(cell:number)=>packs.find(p=>p.cells.includes(cell))
  const full=grid.every(used)
  const placements=(shape:number[])=>grid.flatMap(origin=>{
    if (shape.some(i=>i%4 + origin%cols >= cols)) return []
    const cells=shape.map(i=>origin + i%4 + Math.floor(i/4)*cols)
    return cells.every(c=>c<grid.length && !used(c)) ? [cells] : []
  })
  const fits=shapes.map(placements)
  const tried=range(3).filter(i=>packs.some(pack=>pack.kind===i))
  // Look through every orientation before filling the last gaps with singles.
  // Only recommend the tray. Children still turn and place each pack themselves.
  const canFit=shapes.map((shape,k)=>{
    if(fits[k].length) return true
    const orientations=[1,2,4][k]
    for(let i=1;i<orientations;i++) {
      shape=turn(shape)
      if(placements(shape).length) return true
    }
    return false
  })
  const groups=[2,1].filter(k=>canFit[k])
  const best=groups.find(k=>!tried.includes(k)) ?? groups[0] ?? 0
  const suggestion=(placed || !canFit[kind]) && !full && best!==kind ? best : undefined
  const options=fits[kind]
  const preview=options.find(c=>c[0]===start) ?? options[0]
  const canRotate=!preview && canFit[kind] && suggestion===undefined
  function tray(k:number) {
    recommend(false)
    hint(0)
    const choices=fits[k]
    pick(k)
    const i=k===kind && choices.length ? (choices.indexOf(preview)+1)%choices.length : 0
    point(choices[i]?.[0] ?? 0)
    if (!choices.length) hint(miss+1)
  }
  function tap(i:number) {
    recommend(false)
    const pack=used(i)
    hint(0)
    if(pack) {
      record([...history,packs.filter(p=>p!==pack)])
      pick(pack.kind); point(pack.cells[0])
    } else if (preview?.includes(i)) {
      record([...history,[...packs,{kind,cells:preview}]])
      recommend(true)
      point(0)
    } else {
      const match=options.find(c=>c[0]===i) ?? options.find(c=>c[1]===i) ?? options.find(c=>c[2]===i)
      if(match) point(match[0])
      else hint(miss+1)
    }
  }
  const size=(rows===2?24:18)*(done?.86:1)
  return <Stage id="picnic-pack">
    {done && tried.map((k,i)=>{
      const friend=r*3+k
      return <span key={k} className="em-at em-bob em-picnicker" style={at(50+27*(i-(tried.length-1)/2),10,18)}
        role="img" aria-label={pals[friend]+' with '+names[k]}>
        <Pal n={friend}/><Sticker name={names[k]} x={94} y={71} size={10}/>
      </span>
    })}
    <div className={'em-at em-hamper'+(done?' em-unpacked':'')} style={{...at(50,done?48:46),width:cols*size+'cqmin',height:rows*size+'cqmin',gridTemplateColumns:'repeat('+cols+',1fr)'}}>
      {grid.map(i=>{
        const pack=used(i)
        const ghost=preview?.includes(i)
        const k=pack?.kind ?? (ghost?kind:-1)
        const owner=(d:number)=>pack && used(i+d)===pack
        const margin=(yes:boolean|undefined)=>yes?'0':'.6cqmin'
        return <button key={i} onClick={()=>tap(i)} className="em-slot"
          aria-label={'Space '+(i+1)+' '+(pack?'lift '+names[k]:ghost?'place '+names[k]:'empty')}>
          {pack && <span className="em-fill em-napkin" style={{backgroundColor:colors[k],inset:[margin(owner(-cols)),margin(owner(1)),margin(owner(cols)),margin(owner(-1))].join(' ')}}/>}
          {k>=0 && <span key={String(!!pack)+'-'+miss} className={'em-at '+(pack?'em-pop': 'em-preview '+(miss?'em-rock':''))} style={at(50,50,size*.92)}>
            <Art name={names[k]}/>
          </span>}
          {!pack && i===preview?.[0] && suggestion===undefined && <>
            <Sticker name="star" x={17} y={17} size={6}/><Tick/>
            <Hand wait={history.length>1&&!miss} left={i%cols===cols-1}/>
          </>}
        </button>
      })}
    </div>
    {!done ? <>
      {kind!==0 && !full && <button className={'em-at em-btn'+(canRotate?' em-ring':'')} style={at(11,10)} aria-label={'Rotate '+names[kind]}
        onClick={()=>{rotate(shapes.map((s,k)=>k===kind?turn(s):s));hint(0);recommend(false)}}>
        <RotateCw/><Sticker name={names[kind]} x={50} y={50} size={5}/>{canRotate&&suggestion===undefined&&<Hand/>}
      </button>}
      {names.map((name,i)=><span key={name} className="em-at em-basket-menu" style={at(36+14*i,9,11)}>
        <Art name={name}/>{packs.some(p=>p.kind===i)&&<Tick/>}
      </span>)}
      <Undo label="Undo packing" x={10} back={history.length>1?()=>{record(history.slice(0,-1));point(0);hint(0);recommend(false)}:undefined}/>
      {names.map((name,k)=><button key={k} className="em-at em-btn" style={at(30+k*20,88)} aria-pressed={kind===k}
        aria-label={'Tray '+name} onClick={()=>tray(k)}>
        <span className={'em-fill'+(canRotate && k===kind?' em-turn-tray':'')}><Tray name={name} shape={shapes[k]}/></span>
        {kind===k && <Tick/>}{suggestion===k && <Hand/>}
      </button>)}
      <button aria-label="Spread blanket" className="em-at em-btn em-go" style={at(90,88)} disabled={!full} onClick={()=>{finish(true);win()}}><Check/>{full&&<Hand left/>}</button>
    </> : <div className="em-ants">{packs.map((pack,k)=><Ant key={k} name={names[pack.kind]}/>)}</div>}
  </Stage>
}
