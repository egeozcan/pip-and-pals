import { useState } from 'react'
import { Play, Undo2 } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { Pet } from './Pet'
import { Stage, Hint, range } from './common'
import './puppet.css'

const casts = [
  ['rabbit-face', 'kitten', 'magic-wand', 'hibiscus', 'volleyball'],
  ['penguin', 'frog', 'volleyball', 'bubbles', 'magic-wand'],
  ['bear', 'koala', 'hibiscus', 'maple-leaf', 'bubbles'],
]

function Puppet({ character, trick }: { character: string, trick?: string }) {
  return <span className={'ce-player ce-act-' + trick}>
    <svg viewBox="0 0 160 204" aria-hidden="true">
      <path d="M80 110V208" stroke="#794330" strokeWidth="17"/>
      <path d="M76 110V208" stroke="#ffcd84" strokeWidth="5"/>
      <path d="M51 92L4 117L17 139L40 130L27 170Q80 193 133 170L120 130L144 139L156 117L110 92Z"
        fill="#029896" stroke="#03495b" strokeWidth="5" strokeLinejoin="round"/>
      <path d="M33 160Q80 180 128 160M40 143Q80 162 122 143" stroke="#8fe7c9" strokeWidth="9" strokeDasharray="9 6" fill="none" />
      <path d="M52 100L46 120Q57 144 80 121Q103 144 114 120L108 100" fill="#fff5c3"/>
      <circle cx="80" cy="137" r="6" fill="#ffe17a"/>
    </svg>
    <span className="ce-actor-head">{character === 'kitten' ? <Pet name="kitten"/> : <Art name={character}/>}</span>
    {trick && <span className="ce-prop"><Art name={trick}/></span>}
    {trick && [0,1,2,3].map(i => <span className={'ce-effect ce-pop-' + i} key={i}>
      <Art name={trick === 'magic-wand' ? 'glowing-star' : trick === 'volleyball' ? 'sparkles' : trick}/>
    </span>)}
  </span>
}

export function PuppetShow({ round, win }: GameProps) {
  const [actor, pick] = useState(-1)
  const [script, write] = useState<string[]>([])
  const [take, again] = useState(0)
  const [show, play] = useState(false)
  const cast = casts[round % 3]
  const full = script.length === 3
  const started = actor !== -1
  function perform(next: string[]) {
    write(next)
    again(take + 1)
  }
  return <Stage id="puppet-show">
    <div className={'ce-theatre' + (show ? ' ce-showtime' : '')}>
      <div className="ce-light"/>
      <div className="ce-deck"/>
      <div className="ce-script">
        {range(3).map(i => <span key={i} style={{ animationDelay: .78 * i + 's' }}>
          {script[i] && <Art name={script[i]} className="ce-enter" size="87%"/>}
        </span>)}
      </div>
      {!started ? <div className="ce-audition">
        {cast.slice(0,2).map((name, i) => <button key={name} onClick={() => pick(i)} aria-label={'Choose ' + name}>
          <Puppet character={name}/>{!i && <Hint delay={.45}/>}
        </button>)}
      </div> : <>
        <div className="ce-scene">
          {(show ? script : [script.at(-1)]).map((trick, i) =>
            <div className="ce-performance" key={take + '-' + i + '-' + show} style={{ animationDelay: i * .78 + 's' }}>
              <Puppet character={cast[actor]} trick={trick}/>
            </div>)}
        </div>
        <span className="ce-audience">{cast[1 - actor] === 'kitten' ? <Pet name="kitten" happy/> : <Art name={cast[1 - actor]} key={take} className="ce-hop"/>}</span>
        {show && <div className="ce-ovation">
          {range(5).map(i => <Art key={i} name={i % 2 ? 'hibiscus' : 'red-heart'} size="17%"/>)}
        </div>}
      </>}
      <div className="ce-apron"/>
      {started && <div className="ce-tools">
        <button className="ce-tile ce-undo" aria-label="Undo" disabled={!script.length} onClick={() => perform(script.slice(0,-1))}>
          <Undo2 strokeWidth={3}/>
        </button>
        {cast.slice(2).map((prop, i) => <button key={prop} className="ce-tile ce-paddle" aria-label={'Perform ' + prop}
          onClick={() => perform([...script.slice(0, 2), prop])}>
          <Art name={prop} size="82%"/>{i === script.length && !full && <Hint key={take} delay={!take ? .25 : 3}/>}
        </button>)}
        <button className="ce-tile ce-play" aria-label="Play show" disabled={!full} onClick={() => { play(true); win() }}>
          <Play fill="currentColor"/>
          {full && !show && <Hint delay={.55}/>}
        </button>
      </div>}
    </div>
  </Stage>
}
