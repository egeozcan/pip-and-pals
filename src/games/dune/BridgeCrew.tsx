import { useLayoutEffect, useRef, useState } from 'react'
import { Circle, Diamond, Heart, Star, Undo2 } from 'lucide-react'
import { Art, useStageHint, type GameProps } from '../../kit'
import { at, Burst, Hand, pals, Stage, useMotion } from './shared'
import './bridge.css'

const stamps = [Circle, Diamond, Heart, Star]
const paint = ['#ffc95a','#ff8a6e','#70e2af','#b498f4']
const spans = [[2,3,4],[3,4,2],[4,2,3]]

function Beam({ size, extra = 0 }: { size: number; extra?: number }) {
  const Stamp = stamps[size - 1]
  return <span className="du-beam" style={{ backgroundColor: paint[size-1] }}>
    {Array.from({ length: size },(_,i) => <span className={i >= size - extra ? 'du-extra' : ''} key={i}>
      <Stamp fill="#fffadd" strokeWidth={2.2} />
    </span>)}
  </span>
}

function Playground({ bridges }: { bridges: number[][] }) {
  return <div className="du-pos du-playground" style={at(71,14)}>
    <span className="du-pool" style={{ opacity: bridges.length >= 2 ? 1 : .24 }} />
    <Art name="playground-slide" className="du-slide" style={{ opacity: bridges.length >= 1 ? 1 : .24 }} />
    <span className="du-diving" style={{ opacity: bridges.length >= 3 ? 1 : .24 }} />
    <span className="du-platform">
      {bridges.flat().map((n, i) => <span key={i} style={{ flex: n }}><Beam size={n} /></span>)}
    </span>
  </div>
}

export function BridgeCrew({ round, win }: GameProps) {
  const [bridges, setBridges] = useState<number[][]>([])
  const [laid, setLaid] = useState<number[]>([])
  const [trial, setTrial] = useState(0)
  const [crossing, setCrossing] = useState(false)
  const after = useMotion()
  const crossingNo = Math.min(bridges.length, 2)
  const width = spans[round % 3][crossingNo]
  const prefix = round % 3 > 0 && width < 4 ? 1 : 0
  const used = laid.reduce((a,b) => a+b,0)
  const left = width - used
  useStageHint(!left ? 'drive-across' : undefined)
  const options = width === 4 && round > 0 ? [1,2,3] : [1, width === 4 ? 2 : 3, width === 3 ? 2 : width]
  const rack = [0,1,2].map(n => options[(n+round+crossingNo) % 3])
  const step = 80 / (prefix + width - 1 + Math.max(...rack))
  const start = 18 + prefix * step
  const edge = start + step * width
  const guide = Math.max(...rack.filter(n => n <= left))
  const friend = (n: number) => pals[(round * 3 + n + 4) % pals.length]
  const wagon = useRef<HTMLButtonElement>(null)
  const firstPlank = useRef<HTMLButtonElement>(null)
  const ready = left === 0
  useLayoutEffect(() => {
    if (crossing) return
    if (ready) wagon.current?.focus({preventScroll:true})
    else if (crossingNo > 0 || laid.length) firstPlank.current?.focus({preventScroll:true})
  }, [ready, crossing, crossingNo])

  function build(n: number) {
    if (crossing) return
    if (n > left) { setTrial(n); return }
    setTrial(0)
    const next = [...laid, n]
    setLaid(next)
  }
  function cross() {
    if (left || crossing) return
    setCrossing(true)
    after(910, () => {
      setBridges([...bridges,laid])
      if (bridges.length === 2) { win(); return }
      setLaid([])
      setCrossing(false)
    })
  }
  return <Stage id="bridge-crew">
    <span className="du-pos du-worker" style={at(15,13,22)}><Art name="beaver" /><Art name="rescue-workers-helmet" size="52%" /></span>
    <Playground bridges={bridges} />
    <div className="du-abutment" style={{ width: start + '%' }} />
    <div className="du-abutment" style={{ width: (100-edge) + '%', right: 0 }} />
    {prefix > 0 && <span className="du-laid du-fixed" style={{ left:'18%', width:step + '%' }}><Beam size={1} /></span>}
    <div className="du-span" style={{ left: start + '%', width: step * width + '%' }} role="img" aria-label={'Gap of ' + left}>
      {Array.from({ length: width },(_,i) => <span key={i}><i>{i >= used && i-used+1}</i></span>)}
    </div>
    <div className="du-laid" style={{ left: start + '%', width: used * step + '%' }}>
      {laid.map((n,i) => <span key={i} className="du-pop" style={{ flex: n }}><Beam size={n} /></span>)}
      {crossing && <Burst />}
    </div>
    {trial > 0 && <div className="du-laid du-jiggle" key={'trial-' + trial} style={{ left: (start + used*step) + '%', width: trial*step + '%' }}>
      <Beam size={trial} extra={trial-left} />
    </div>}
    <button key={crossingNo} className="du-pos du-wagon" style={at(crossing ? Math.min(89,edge+4) : 10, 30, 17)}
      ref={wagon} aria-label="Drive across" onClick={cross} disabled={!!left || crossing} aria-disabled={crossing}>
      <Art name={friend(crossingNo)} size="84%" /><span className="du-cart" />
      {!left && !crossing && <Hand/>}
    </button>
    {bridges.length === 3 && bridges.map((_,n) => <span key={n} className="du-pos du-splash-friends" style={{ ...at(62+n*9,13,10), animationDelay: n * .15 + 's' }}>
      <Art name={friend(n)} />
    </span>)}
    <div className="du-stock">
      {!left && <div className="du-build-sum du-pop">
        {laid.length === 1 && <span className="du-measure"><Beam size={width}/></span>}
        {laid.map((n,i) => <span key={i}>{i > 0 && '+'}<b style={{background:paint[n-1]}}>{n}</b></span>)}
        {laid.length > 1 && ' = ' + width}
      </div>}
      {!!left && rack.map((n,i) => {
        const beginning = start + used * step
        const quiet = !trial && (round !== 0 || bridges.length > 0 || laid.length > 0)
        return <button key={i} ref={i === 0 ? firstPlank : undefined} aria-label={'Place plank ' + n} onClick={() => build(n)}
          className={'du-stock-piece' + (quiet ? ' du-quiet' : '')} aria-disabled={crossing}
          style={{ top: (16+i*33.3) + '%', left: beginning + '%', width: `max(50px, ${step*n}cqw)` }}>
          <span style={{ width: (step * n) + 'cqw', height: '100%' }}><Beam size={n} /></span>
          {guide === n && !crossing && <Hand left={beginning + n * step > 87} />}
        </button>
      })}
    </div>
    <button className="du-pos du-btn du-back" disabled={crossing || (!laid.length && !trial)} aria-label="Undo plank" style={at(9,76)}
      onClick={() => { if (!trial) setLaid(laid.slice(0,-1)); setTrial(0) }}><Undo2 /></button>
  </Stage>
}
