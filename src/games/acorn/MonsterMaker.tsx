import { useEffect, useState } from 'react'
import { Art, Done, sfx, type GameProps } from '../../kit'
import { HintHand, Sticker } from './common'

const hats = ['crown', 'top-hat', 'ribbon', 'billed-cap']
const labels = ['eyes', 'mouth', 'hat']
const colors = [['#a880e9', '#664797', '#e7dcff'], ['#62c9c4', '#297e86', '#bcf9ed'], ['#ff9182', '#b64462', '#ffe6ad']]

function Eyes({ index }: { index: number }) {
  const count = [2, 1, 3, 2][index]
  const size = [27, 38, 21, 28][index]
  return <svg viewBox="0 0 160 90" aria-hidden="true" className="ac-eyes">
    {Array.from({ length: count }, (_, i) => <g key={i} transform={'translate(' + (80 + (i - (count - 1) / 2) * (size * 2 + 8)) + ' 45)'}>
      <circle r={size + 2} fill="#49325944" />
      <circle r={size} cy="-2" fill="white" />
      {index === 3 ? <path d="M-15 2Q0 -18 15 2" stroke="#382446" strokeWidth="7" strokeLinecap="round" fill="none" /> :
        <g transform={'translate(' + (count === 3 ? -4 : 4) + ', -2)'}>
          <circle r={size * .64} fill="#382446" />
          <circle r={size * .21} cx={size * .22} cy={-size * .24} fill="white" />
        </g>}
    </g>)}
  </svg>
}

function Mouth({ index }: { index: number }) {
  return <svg viewBox="0 0 112 74" aria-hidden="true" className="ac-mouth">
    {index === 0 && <>
      <path d="M9 10Q56 24 103 10C94 89 18 89 9 10" fill="#46234b" />
      <path d="M29 52Q56 26 83 52Q56 78 29 52" fill="#ff658c" />
      <path d="M22 14L32 32L40 17M72 17L80 32L90 14" fill="white" />
    </>}
    {index === 1 && <g>
      <ellipse cx="56" cy="33" rx="26" ry="30" fill="#46234b" />
      <ellipse cx="56" cy="51" rx="15" ry="8" fill="#ff658c" />
    </g>}
    {index === 2 && <>
      <path d="M48 38L90 28C109 79 46 86 48 38" fill="#ff658c" />
      <path d="M10 19Q56 64 102 19" fill="none" stroke="#46234b" strokeWidth="9" strokeLinecap="round" />
    </>}
    {index === 3 && <path d="M11 20Q27 59 56 26Q85 59 101 20" fill="none" stroke="#46234b" strokeWidth="9" strokeLinecap="round" />}
  </svg>
}

export function MonsterMaker({ round, win }: GameProps) {
  const [parts, setParts] = useState([round % 4, round % 4, round % 4])
  const [changed, setChanged] = useState(false)
  const [dancing, dance] = useState(false)
  const [showFur, promptFur] = useState(false)
  useEffect(() => {
    if (changed) return
    const timer = setInterval(() => promptFur(prev => !prev), 3200)
    return () => clearInterval(timer)
  }, [changed])
  const [furTried, tryFur] = useState(false)
  const [announcement, announce] = useState('')
  const [coat, recolor] = useState(0)
  const [body, shade, stage] = colors[(round + coat) % 3]
  function swap(i: number) {
    sfx(['pop', 'squeak', 'pluck'][i] as 'pop' | 'squeak' | 'pluck', { pitch: 0.94 + parts[i] * 0.08, vol: 0.72 })
    setChanged(true)
    const names = [['Two round eyes', 'One big eye', 'Three little eyes', 'Two sleepy eyes'], ['Toothy smile', 'Surprised mouth', 'Silly tongue', 'Curly smile'], hats]
    announce(names[i][(parts[i] + 1) % 4])
    setParts(parts.map((part, j) => i === j ? (part + 1) % 4 : part))
  }
  return <div className="ac-stage ac-monsters" style={{ backgroundColor: stage }}>
    <span role="status" className="game-reader">{announcement}</span>
    <button className={'ac-monster' + (dancing ? ' ac-hop' : '')} aria-label="Tickle to change fur"
      onClick={() => { sfx('giggle', { pitch: 0.95 + coat * 0.12, vol: 0.78 }); recolor((coat + 1) % 3); setChanged(true); tryFur(true)
        announce(['Purple', 'Turquoise', 'Orange'][(round + coat + 1) % 3] + ' fur') }}>
      <svg viewBox="0 0 360 360" aria-hidden="true">
        <ellipse cx="180" cy="326" rx="130" ry="16" fill="#47385c29" />
        <path d="M109 306L96 321M251 306L264 321" stroke={shade} strokeWidth="34" strokeLinecap="round" />
        <path d="M82 220Q35 240 31 189M278 220Q325 240 329 189" fill="none" stroke={shade} strokeWidth="32" strokeLinecap="round" />
        <path d="M73 151Q40 108 67 66Q85 112 122 107M287 151Q320 108 293 66Q275 112 238 107" fill="#ffda67" stroke="#ed9955" strokeWidth="5" />
        <ellipse cx="180" cy="198" rx="118" ry="115" fill={body} stroke={body} strokeWidth="30" strokeDasharray="1 19" strokeLinecap="round" />
        <path d="M92 139Q117 91 188 94" stroke="#ffffff53" fill="none" strokeWidth="15" strokeLinecap="round" />
        <ellipse cx="180" cy="276" rx="53" ry="34" fill="#ffffff38" />
        {coat === 1 && [0,1,2].map(i => <circle key={i} cx={152+i*28} cy={i===1 ? 284 : 274} r="10" fill={shade}/>)}
        {coat === 2 && <path d="M143 273L156 284L168 272L180 284L192 272L204 284L217 273" fill="none" stroke={shade} strokeWidth="9" strokeLinecap="round"/>}
        <ellipse cx="105" cy="209" rx="19" ry="10" fill="#fd7299" />
        <ellipse cx="255" cy="209" rx="19" ry="10" fill="#fd7299" />
      </svg>
      <Eyes key={'eyes' + parts[0]} index={parts[0]} />
      <Mouth key={'mouth' + parts[1]} index={parts[1]} />
      <Sticker key={parts[2]} x={50} y={17} width={32} name={hats[parts[2]]} rotate={-8} effect="ac-wiggle" />
      {!furTried && (showFur || changed) && <span className="ac-tickle"><HintHand/></span>}
      {coat > 0 && <Sticker key={coat} x={15} y={24} width={18} name={coat===1 ? 'red-heart' : 'glowing-star'} effect="ac-hop"/>}
    </button>
    {[10, 87, 15, 91].map((x, i) => <Sticker key={x} x={x} y={[16, 29, 61, 58][i]}
      name={dancing ? 'glowing-star' : 'sparkles'} width="min(10cqw, 68px)" effect={dancing ? 'ac-hop' : 'ac-sway'} />)}
    <div className="ac-action-row ac-parts">
      {parts.map((part, i) => <button key={i} className="ac-tile" disabled={dancing} onClick={() => swap(i)} aria-label={'Change ' + labels[i]}>
        {i === 0 ? <Eyes index={(part + 1) % 4} /> : i === 1 ? <Mouth index={(part + 1) % 4} /> :
          <Art name={hats[(part + 1) % 4]} size="78%" />}
        {!changed && !showFur && i === 0 && <HintHand />}
      </button>)}
      <Done disabled={!changed || dancing} onClick={() => { dance(true); win() }} />
    </div>
  </div>
}
