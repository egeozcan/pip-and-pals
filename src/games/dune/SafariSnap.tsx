import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ArrowDown, ArrowUp, Camera, Check, Minus, Plus, RotateCcw, Scan, Sparkles } from 'lucide-react'
import { Art, Backdrop, useStageHint, type GameProps } from '../../kit'
import { at, Burst, Hand, Stage } from './shared'
import './safari.css'

const subjects = [['giraffe','zebra','elephant'],['lion','hippopotamus','flamingo'],['monkey','tiger','gorilla']]
const accessories = ['butterfly','banana','cherries','parrot','crown','strawberry','top-hat','ribbon','pineapple']
const colors = ['#fc8186','#fbc140','#43cba3']

type Spot = { x: number, y: number }
const initialSpot = {x: 58, y: 22}
const clamp = (n: number) => Math.min(84, Math.max(16,n))

function Photo({ subject, prop, scale = 66, spot = initialSpot }: { subject: string; prop?: string; scale?: number; spot?: Spot }) {
  return <span className="du-portrait">
    <Backdrop id="safari-snap" style={{ scale: String(.75 + scale / 180) }} />
    <span className="du-pos du-model" style={{ ...at(50,56), width: scale+'%', height: scale+'%' }}>
      <Art name={subject} className="du-shadow" />
    </span>
    {prop && <Art name={prop} key={prop} size="29%" className="du-pos du-pop du-shadow du-accessory" style={at(spot.x,spot.y)} />}
  </span>
}

export function SafariSnap({ round, win }: GameProps) {
  const animals = subjects[round % 3]
  const [book, setBook] = useState<{ animal: number; prop: string; spot: Spot }[]>([])
  const [spot, place] = useState(initialSpot)
  const [selected, setSelected] = useState(-1)
  const [zoom, setZoom] = useState(1)
  const [choice, setChoice] = useState(0)
  const [print, setPrint] = useState(false)
  const [lifted, setLifted] = useState(-1)
  const [done, finish] = useState(false)
  const [positioned, moved] = useState(false)
  const full = book.length === 3
  const framing = selected !== -1
  const focus = zoom === 2
  useStageHint(framing && focus ? 'place-prop' : undefined)
  const scale = [23,38,66,126,185][zoom]
  const fresh = animals.findIndex((_,i) => !book.some(p => p.animal === i))
  const propsFor = (id: number) => [0,1].map(n => accessories[(id * 2 + round * 3 + n + accessories.length) % accessories.length])
  const props = propsFor(selected)
  function choose(i: number, retake = false) {
    const saved = book.findIndex(photo => photo.animal === i)
    if (saved !== -1 && !retake) { setLifted(saved); return }
    setLifted(-1)
    setSelected(i)
    setPrint(false)
    setChoice(retake ? propsFor(i).indexOf(book[saved].prop) : 0)
    moved(false)
    place(retake ? book[saved].spot : initialSpot)
    setZoom(retake ? 2 : [[1,3,0],[3,1,4],[1,4,0]][round%3][book.length])
  }
  function snap() {
    if (!focus) { setPrint(true); return }
    const photo = {animal:selected, prop:props[choice], spot}
    setBook(book.some(p => p.animal === selected) ? book.map(p => p.animal === selected ? photo : p) : [...book,photo])
    setSelected(-1)
  }
  function nudge(event: KeyboardEvent) {
    const {key} = event
    if (!key.startsWith('Arrow')) return
    event.preventDefault()
    moved(true)
    place({x: clamp(spot.x + (key === 'ArrowLeft' ? -12 : key === 'ArrowRight' ? 12 : 0)),
      y: clamp(spot.y + (key === 'ArrowUp' ? -12 : key === 'ArrowDown' ? 12 : 0))})
  }
  return <Stage id="safari-snap">
    {lifted >= 0 ? <>
      <div className="du-pos du-print du-review du-pop" style={at(50,37,59)}>
        <Photo subject={animals[book[lifted].animal]} prop={book[lifted].prop} spot={book[lifted].spot}/>
      </div>
      <button className="du-pos du-btn" style={at(32,83)} aria-label="Retake photo"
        onClick={() => choose(book[lifted].animal,true)}><RotateCcw/></button>
      <button className="du-pos du-btn du-go" style={at(68,83)} aria-label="Keep photo"
        onClick={() => setLifted(-1)}><Check/></button>
    </> : !framing ? <>
      <div className={'du-pos du-album' + (full ? ' du-complete' : '') + (done ? '' : ' du-editable')} style={at(50,full ? done ? 50 : 38 : 17)}>
        {[0,1,2].map(n => <button className="du-print" disabled={!book[n] || done}
          aria-label={book[n] ? 'View print of ' + animals[book[n].animal] : 'Empty print ' + (n+1)}
          onClick={() => setLifted(n)}
          style={{ backgroundColor: colors[n], rotate: (n-1)*6 + 'deg' }} key={n}>
          {book[n] ? <Photo subject={animals[book[n].animal]} prop={book[n].prop} spot={book[n].spot} /> : <Camera />}
          {done && <Burst />}
        </button>)}
      </div>
      {full && !done && <button className="du-pos du-btn du-go" style={at(50,87)} aria-label="Finish album"
        onClick={() => { finish(true); win() }}><Check/><Hand/></button>}
      {!full && animals.map((name,i) => <button key={i}
        aria-label={book.some(p => p.animal === i) ? 'Preview ' + name + ' photo' : 'Photograph ' + name} onClick={() => choose(i)}
        className="du-pos du-subject" style={{ ...at(20+i*30, i === 1 ? 76 : 53), width: '29%', height: '32%' }}>
        <Art name={name} className="du-shadow" />
        <span className="du-pos" style={at(50,90,10)}>{book.some(p => p.animal === i) ? <Check /> : <Camera />}</span>
        {fresh === i && <Hand left={i === 2} />}
      </button>)}
    </> : <>
      <span className={'du-pos du-view' + (focus ? ' du-good' : '')} style={at(50,31,56)}>
        <Photo subject={animals[selected]} prop={focus ? props[choice] : undefined} scale={scale} spot={spot} />
        {!focus && <Art name={animals[selected]} size="66%" className="du-pos du-ghost" style={at(50,56)} />}
        <Scan />
        {focus && <><Sparkles className="du-pos" style={at(93,12,10)} /><Camera className="du-pos" style={at(8,88,10)} /></>}
        {focus && <button className="du-fill du-position" aria-label="Move prop in picture" onKeyDown={nudge}
          onClick={e => {
            moved(true)
            if (!e.detail) return place(spot.x > 50 ? {x:22,y:35} : initialSpot)
            const box = e.currentTarget.getBoundingClientRect()
            place({x: clamp(100*(e.clientX-box.x)/box.width), y: clamp(100*(e.clientY-box.y)/box.height)})
          }}>
          <span className="du-pos du-grip" style={at(spot.x,spot.y)}>{!positioned && <Hand left/>}</span>
        </button>}
      </span>
      {print && !focus && <span className="du-pos du-print du-jiggle" style={at(zoom < 2 ? 85 : 15,59,23)}>
        <Photo subject={animals[selected]} scale={scale} /><ArrowDown className="du-pos" style={at(50,106,9)} />
      </span>}
      {focus ? props.map((prop,i) => <button className="du-pos du-pose" key={prop} aria-label={'Pose with ' + prop}
        aria-pressed={i===choice} style={at(38 + i * 24, 68, 17)} onClick={() => setChoice(i)}>
        <Photo subject={animals[selected]} prop={prop} />
        {choice === i && <Check className="du-pos" style={at(95,85,7)} />}
      </button>) : <div className="du-pos du-lens-meter" style={at(50,68)} role="img" aria-label={'Zoom level ' + (zoom + 1)}>
        {[0,1,2,3,4].map(n => <span key={n} className={zoom === n ? 'du-current' : ''}>
          {n===2 && <Camera />}{n===zoom && <ArrowUp />}
        </span>)}
      </div>}
      {[-1,1].map(sign => <button className="du-pos du-btn du-zoom" key={sign} aria-label={sign === 1 ? 'Zoom in' : 'Zoom out'}
        style={at(50+sign*31,87)} disabled={zoom+sign < 0 || zoom+sign > 4}
        onClick={() => { setZoom(zoom + sign); setPrint(false) }}>
        <Art name={animals[selected]} size={sign === 1 ? '70%' : '42%'} />
        {sign === 1 ? <Plus /> : <Minus />}
        {Math.sign(2 - zoom) === sign && <Hand left={sign === 1} />}
      </button>)}
      <button className={'du-pos du-btn du-shutter' + (focus ? ' du-go' : '')} aria-label="Take picture" onClick={snap}
        style={at(50,87,20)}><Camera />{focus && <Hand />}</button>
    </>}
  </Stage>
}
