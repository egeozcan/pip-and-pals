import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Clover, Flower2, Heart, Moon, Palette, Star, Sun } from 'lucide-react'
import { useStageHint, type GameProps } from '../../kit'
import { at, Burst, Hand, Stage, useMotion } from './shared'
import './dragon.css'

const motifs = [
  { title: 'heart', Icon: Heart, color: '#fc6076' },
  { title: 'star', Icon: Star, color: '#ffc100' },
  { title: 'flower', Icon: Flower2, color: '#ad72ed' },
  { title: 'clover', Icon: Clover, color: '#3ec685' },
  { title: 'moon', Icon: Moon, color: '#65c9ff' },
  { title: 'sun', Icon: Sun, color: '#ff913c' },
]

function Badge({ index }: { index: number }) {
  const { Icon, color } = motifs[index]
  return <Icon fill={color} color="#4c3251" strokeWidth="1.85" aria-hidden />
}

function Head() {
  return <svg viewBox="0 0 174 114" className="du-fill du-shadow" aria-hidden>
    <g fill="#e84547" stroke="#982e42" strokeWidth="2" strokeLinejoin="round">
      <path d="M75 26L56 1L58 33L23 22L37 53L8 59L40 74L28 98Q50 81 63 89L109 103L150 89L127 69L155 58L131 42L145 16L109 30L113 2L97 27Z"/>
      <path d="M52 32L39 4L55 12L65 3L69 31 M104 32L111 3L120 12L136 5L122 33" fill="#ffda54" />
      <path d="M48 42Q53 17 87 30Q127 17 132 48L126 76Q89 126 47 76Z" fill="#ff9056" />
    </g>
    {[64,110].map(x => <g key={x}>
      <circle cx={x} cy="45" r="20" fill="#fffdf7"/>
      <circle cx={x} cy="45" r="12" fill="#202c4c"/>
      <circle cx={x - 3} cy="41" r="4" fill="white" />
    </g>)}
    <rect x="41" y="58" width="92" height="41" rx="20" fill="#ffc632" />
    <ellipse cx="76" cy="69" rx="3.2" ry="2.4" fill="#ad5738" />
    <ellipse cx="98" cy="69" rx="3.2" ry="2.4" fill="#ad5738" />
    <path d="M66 79 Q87 90 108 79 Q87 108 66 79" fill="#913349" />
    <path d="M78 88 Q87 83 96 88 Q87 94 78 88" fill="#ff7592" />
    <path d="M59 79C25 56 10 119 6 80 M116 79C153 55 163 119 169 80" fill="none" stroke="#ffe064" strokeWidth="5" strokeLinecap="round" />
  </svg>
}

export function DragonDance({ round, win, hintTarget }: GameProps) {
  const [phrase, setPhrase] = useState(0)
  const [design, setDesign] = useState<number[]>([])
  const [placed, setPlaced] = useState(0)
  const [wrong, setWrong] = useState({ value: -1, count: 0 })
  const [busy, setBusy] = useState(false)
  const after = useMotion()
  const make = (part: number) => {
    const k = (round * 2 + part) % motifs.length
    const unit = round % 3 === 0 ? [0,1] : round % 3 === 1 ? [0,0,1] : [0,1,2]
    return { unit, pattern: Array.from({ length: 6 }, (_, j) => (k + unit[j % unit.length]) % motifs.length) }
  }
  const { unit, pattern: sample } = make(phrase)
  const composing = phrase > 0 && design.length < unit.length
  useStageHint(composing ? 'invent-pattern' : undefined)
  const pattern = phrase ? sample.map((n,i) => design[i % unit.length] ?? n) : sample
  const choices = [0,1,2].map(n => (sample[0] + (n + round + phrase) % 3) % motifs.length)
  const cursor = composing ? design.length : 6 - unit.length + placed
  const correct = pattern[cursor]
  const compare = cursor - unit.length
  const help = !composing && (wrong.value !== -1 || !placed)
  function pick(value: number) {
    if (busy) return
    if (composing) return setDesign([...design,value])
    setWrong({ value: value === correct ? -1 : value, count: wrong.count + 1 })
    if (value !== correct) return
    setPlaced(placed + 1)
    if (cursor === 5) {
      setBusy(true)
      if (phrase) return win()
      after(850, () => { setPhrase(1); setPlaced(0); setBusy(false) })
    }
  }
  return <Stage id="dragon-dance">
    {hintTarget && !composing && createPortal(
      <span className="du-pattern-example">
        {pattern.map((n,i) => <span key={i} className={i === cursor ? 'du-next-symbol' : ''} data-motif={motifs[n].title}>
          <Badge index={n}/>
        </span>)}
      </span>, hintTarget
    )}
    {phrase > 0 && <div className="du-pos du-garland" style={at(50,8)}>
      {make(0).pattern.map((n,i) => <span key={i}><Badge index={n} /></span>)}
    </div>}
    <div key={placed + '-' + design.length} className={'du-pos ' + (placed || design.length ? 'du-jiggle' : 'du-bob')} style={{ ...at(50,26), width: '48cqmin', height: '32cqmin' }}>
      <Head />
      {composing && <Palette className="du-pos du-design" style={at(-12,60,14)} />}
      {!composing && (placed > 0 || design.length > 0) && [-1,1].map(s => <span className="du-pos du-exhale" style={at(s === -1 ? -11 : 111, 63, 12)} key={s}>
        <Badge index={pattern[cursor-1]} />
      </span>)}
    </div>
    <svg viewBox="0 0 100 100" className="du-fill" preserveAspectRatio="none" aria-hidden>
      <path d="M2 54 H98" stroke="#bd363f" strokeWidth="9" strokeLinecap="round" />
      {Array.from({ length: 6 / unit.length }, (_,i) => {
        const first = 2 + i * unit.length * 16
        const last = first + unit.length * 16 - 1
        return <path key={i} d={`M${first} 63 Q${first} 67 ${first+4} 67H${last-4} Q${last} 67 ${last} 63`}
          stroke="#914830" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      })}
      {help && !busy && <path d={`M${10 + 16 * compare} 51 q${unit.length * 8} -24 ${unit.length * 16} 0`}
        fill="none" stroke="#ffad13" strokeWidth="1.5" strokeDasharray="2 1" />}
    </svg>
    {pattern.map((n,i) => <span key={i} role="img" aria-label={'Medallion ' + (i+1) + ' ' + (i < cursor ? motifs[n].title : i === cursor ? 'next' : 'blank')}
      className={'du-pos du-medal' + (i === cursor || (i === compare && help && !busy) ? ' du-ring' : '')}
      style={{ ...at(10+i*16,54), width: '14.8%', maxWidth: '18cqmin', aspectRatio: '1' }}>
      {i < cursor ? <span className="du-shimmy" key={cursor} style={{ animationDelay: (5-i) * 45 + 'ms' }}><Badge index={n} /></span> :
        composing && i % unit.length < design.length ? <span className="du-echo"><Badge index={n}/></span> :
        <i className="du-empty" />}
      {i === compare && help && wrong.value !== -1 && <span key={'try-' + wrong.count} className="du-pos du-try-badge du-jiggle" style={at(50,-49,12)}><Badge index={wrong.value} /></span>}
      {busy && phrase === 1 && <Burst color={motifs[n].color} />}
    </span>)}
    <div className={'du-pos du-badges' + (composing ? ' du-palette' : '')} style={at(50,83)}>
      {choices.map((n,i) => <button key={i} className={'du-btn' + (n === correct && !help && !composing ? ' du-quiet' : '')} aria-label={(composing ? 'Design with ' : 'Add ') + motifs[n].title}
        aria-disabled={busy} onClick={() => pick(n)}>
        <Badge index={n} />
        {!composing && n === correct && !busy && <Hand left={i === 2} />}
      </button>)}
    </div>
  </Stage>
}
