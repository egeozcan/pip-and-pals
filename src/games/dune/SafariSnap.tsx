import { useState } from 'react'
import { ArrowDown, ArrowUp, Camera, Check, Minus, Plus, Scan, Sparkles } from 'lucide-react'
import { Art, Backdrop, type GameProps } from '../../kit'
import { at, Burst, Hand, Stage } from './shared'
import './safari.css'

const subjects = [['giraffe','zebra','elephant'],['lion','hippopotamus','flamingo'],['monkey','tiger','gorilla']]
const accessories = ['butterfly','banana','cherries','parrot','crown','strawberry','top-hat','ribbon','pineapple']
const colors = ['#fc8186','#fbc140','#43cba3']

function Photo({ subject, prop, scale = 66 }: { subject: string; prop?: string; scale?: number }) {
  return <span className="du-portrait">
    <Backdrop id="safari-snap" style={{ scale: String(.75 + scale / 180) }} />
    <span className="du-pos du-model" style={{ ...at(50,56), width: scale+'%', height: scale+'%' }}>
      <Art name={subject} className="du-shadow" />
      {prop && <Art name={prop} size="44%" className="du-pos du-pop du-shadow" style={at(62,2)} />}
    </span>
  </span>
}

export function SafariSnap({ round, win }: GameProps) {
  const animals = subjects[round % 3]
  const [book, setBook] = useState<{ animal: number; prop: string }[]>([])
  const [selected, setSelected] = useState(-1)
  const [zoom, setZoom] = useState(1)
  const [choice, setChoice] = useState(0)
  const [print, setPrint] = useState(false)
  const [lifted, setLifted] = useState(-1)
  const done = book.length === 3
  const framing = selected !== -1
  const focus = zoom === 2
  const scale = [23,38,66,126,185][zoom]
  const fresh = animals.findIndex((_,i) => !book.some(p => p.animal === i))
  const props = [0,1].map(n => accessories[(selected * 2 + round * 3 + n + accessories.length) % accessories.length])
  function choose(i: number) {
    const saved = book.findIndex(photo => photo.animal === i)
    if (saved !== -1) { setLifted(saved); return }
    setLifted(-1)
    setSelected(i)
    setPrint(false)
    setChoice(0)
    setZoom([[1,3,0],[3,1,4],[1,4,0]][round%3][book.length])
  }
  function snap() {
    if (!focus) { setPrint(true); return }
    setBook([...book,{ animal:selected, prop: props[choice] }])
    setSelected(-1)
    if (book.length === 2) win()
  }
  return <Stage id="safari-snap">
    {!framing ? <>
      <div className={'du-pos du-album' + (done ? ' du-complete' : '')} style={at(50,done ? 50 : 17)}>
        {[0,1,2].map(n => <span className={'du-print' + (lifted === n ? ' du-raised' : '')}
          style={{ backgroundColor: colors[n], rotate: (n-1)*6 + 'deg' }} key={n}>
          {book[n] ? <Photo subject={animals[book[n].animal]} prop={book[n].prop} /> : <Camera />}
          {done && <Burst />}
        </span>)}
      </div>
      {!done && animals.map((name,i) => <button key={i} aria-label={'Photograph ' + name} onClick={() => choose(i)}
        className="du-pos du-subject" style={{ ...at(20+i*30, i === 1 ? 76 : 53), width: '29%', height: '32%' }}>
        <Art name={name} className="du-shadow" />
        <span className="du-pos" style={at(50,90,10)}>{book.some(p => p.animal === i) ? <Check /> : <Camera />}</span>
        {fresh === i && <Hand left={i === 2} />}
      </button>)}
    </> : <>
      <span className={'du-pos du-view' + (focus ? ' du-good' : '')} style={at(50,31,56)}>
        <Photo subject={animals[selected]} prop={focus ? props[choice] : undefined} scale={scale} />
        {!focus && <Art name={animals[selected]} size="66%" className="du-pos du-ghost" style={at(50,56)} />}
        <Scan />
        {focus && <><Sparkles className="du-pos" style={at(93,12,10)} /><Camera className="du-pos" style={at(8,88,10)} /></>}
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
