import { useState } from 'react'
import { Check, ChevronsLeftRight, Undo2 } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, Burst, Hand, Stage, useIdleHint } from './shared'
import './snow.css'

const tones = [['#78e6fa','#198fa8'], ['#ffa4c3','#c2467e'], ['#b2a1ff','#7750ce']]
const edges = ['L50 -86.6', 'Q-30 -105 0 -89 Q30 -105 50 -86.6', 'L0 -107 L50 -86.6']
const stamps = [
  'M0 -11 L10 0 L0 11 L-10 0Z',
  'M0 10 C-23 -4 -6 -15 0 -6 C6 -15 23 -4 0 10Z',
  'M-10 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0',
  'M0 -12L3 -4L12 -3L5 3L7 11L0 6L-7 11L-5 3L-12 -3L-3 -4Z',
  'M0 -6Q9 -16 6 -4Q18 -2 6 3Q10 15 0 7Q-12 15 -6 3Q-18 -2 -6 -4Q-9 -16 0 -6Z',
]
const slots = [[0,-31],[-17,-66],[17,-66]]
const shapes = ['diamond','heart','circle','star','flower']
type PaperProps = { round: number; color: number; pattern: number; cuts: number[]; full?: boolean; uid: string }

function Paper({ round, color, pattern, cuts, full = false, uid }: PaperProps) {
  const [ink, rim] = tones[color]
  const edge = 'M0 0 L-50 -86.6 ' + edges[pattern] + ' Z'
  const stamp = (n: number) => stamps[(round + n - 1) % stamps.length]
  return (
    <svg viewBox={full ? '-111 -111 222 222' : '-54 -111 108 112'} width="100%" height="100%" aria-hidden>
      <defs>
        <mask id={uid} maskUnits="userSpaceOnUse" x="-54" y="-111" width="108" height="112">
          <path d={edge} fill="white" />
          {cuts.map((n, i) => n > 0 && <path key={i} d={stamp(n)} transform={`translate(${slots[i].join(' ')})`} />)}
        </mask>
      </defs>
      {Array.from({ length: full ? 6 : 1 }, (_, i) =>
        <g key={i} className={uid === 'du-full' ? 'du-open' : ''} style={{ rotate: i * 60 + 'deg' }}>
          <g mask={'url(#' + uid + ')'}>
            <path d={edge} fill={ink} stroke={rim} strokeWidth="2" />
            <path d="M0 0V-110L53 -87Z" fill="#ffffff49" />
            <path d={edge} fill="none" stroke="#fff9" strokeWidth="1.5" strokeDasharray="2 2" transform="scale(.91)" />
            <path d="M-6 -14 L0 -19 L6 -14 L0 0Z" fill="white" />
            <circle cy="-79" r="3" fill="white" />
          </g>
          {!full && slots.map(([x, y], j) => <g key={j} transform={`translate(${x} ${y})`}>
            <circle r="14" fill="#ffffff33" stroke={rim} strokeWidth=".8" strokeDasharray="2 2"/>
            <g transform={cuts[j] ? 'translate(' + (j === 1 ? -23 : 23) + ' 0) scale(.66)' : ''}>
              {cuts[j] > 0 && <circle r="14" fill="#fffbed" stroke={rim} strokeWidth="1.5"/>}
              <path d={cuts[j] === stamps.length ? 'M-6 0H6' : stamp(cuts[j] + 1)}
                fill="none" stroke="#333763" strokeWidth={cuts[j] ? 2 : 1.6} strokeDasharray={cuts[j] ? undefined : "2 1.5"}/>
            </g>
          </g>)}
        </g>)}
    </svg>
  )
}

export function SnowLace({ round, win }: GameProps) {
  const [cuts, setCuts] = useState([0,0,0])
  const [last, setLast] = useState(-1)
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(false)
  const [color, dye] = useState(round % tones.length)
  const [pattern, trim] = useState(round % edges.length)
  const nextColor = (color + 1) % tones.length
  const nextEdge = (pattern + 1) % edges.length
  const paper = {round, color, pattern, cuts}
  const ready = cuts.some(n => n > 0)
  const hint = useIdleHint(cuts.join() + open)
  const shape = (n: number) => n ? shapes[(round + n - 1) % stamps.length] : 'no cut'
  return <Stage id="snow-lace" className={done ? 'du-snow-window' : ''}>
    {open ? <>
      <div className="du-pos du-lace" style={at(50, done ? 50 : 39, done ? 86 : 76)}>
        <Paper uid="du-full" {...paper} full />
        {done && <Burst color={tones[color][0]} />}
      </div>
      {!done && <>
        <button className="du-pos du-btn" style={at(16, 87)} onClick={() => setOpen(false)} aria-label="Fold back"><Undo2 /></button>
        <button className="du-pos du-btn du-paper-choice" style={at(39,87)} onClick={() => dye(nextColor)}
          aria-label={'Dye paper ' + ['blue','pink','purple'][nextColor]}>
          <svg viewBox="0 0 50 50" aria-hidden><path d="M25 2Q58 45 25 47Q-8 45 25 2" fill={tones[nextColor][0]} stroke={tones[nextColor][1]} strokeWidth="3"/>
            <path d="M15 31q0 7 6 8" stroke="white" fill="none" strokeWidth="4" strokeLinecap="round"/></svg>
        </button>
        <button className="du-pos du-btn du-paper-choice" style={at(61,87)} onClick={() => trim(nextEdge)}
          aria-label={'Trim ' + ['straight','scalloped','pointed'][nextEdge] + ' edges'}>
          <Paper uid="du-trim" {...paper} pattern={nextEdge} cuts={[]} full />
        </button>
        <button className="du-pos du-btn du-go" style={at(84, 87)} onClick={() => { setDone(true); win() }} aria-label="Hang snowflake"><Check /><Hand left /></button>
      </>}
      {done && [14,36,68,88].map((x,i) => <span className="du-pos du-flurry" style={{ ...at(x,i % 2 ? 88 : 12, 17), animationDelay: -i + 's' }} key={x}>
        <Paper uid={'du-mini' + i} {...paper} full />
      </span>)}
    </> : <>
      <div className="du-pos du-folded" style={at(50, 37)}>
        <Paper uid="du-cut" {...paper} />
        {slots.map(([x,y], i) => <button key={i} className="du-pos" style={at((x + 54) / 108 * 100, (y + 111) / 112 * 100, 19)}
          aria-label={'Snip spot ' + (i + 1) + ', ' + shape(cuts[i]) + ', next ' + shape((cuts[i]+1) % (stamps.length+1))} onClick={() => {
            setCuts(cuts.map((n, j) => j === i ? (n + 1) % (stamps.length + 1) : n))
            setLast(i)
          }}>
          {cuts[i] > 0 && <span className="du-snip-preview" style={{left: (i === 1 ? -73 : 73) + '%'}}/>}
          {last === i && <span className="du-snip" key={cuts[i]}><Art name="scissors" /></span>}
          {!ready && i === 1 && <Hand />}
          {cuts[i] !== 0 && last === i && <Burst key={'burst'+cuts[i]} color={tones[color][0]} />}
        </button>)}
      </div>
      {last < 0 && <span className="du-pos du-shadow" style={at(17, 56, 20)}><Art name="scissors" /></span>}
      <button className="du-pos du-btn du-unfold" style={at(50, 84)} disabled={!ready} onClick={() => setOpen(true)} aria-label="Open snowflake">
        <ChevronsLeftRight />
        <span><Paper uid="du-sample" {...paper} full /></span>
        {ready && hint && <Hand />}
      </button>
    </>}
  </Stage>
}
