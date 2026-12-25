import { useState } from 'react'
import { ArrowLeftRight, ArrowRight } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, Hand, pct, range, Smile, Spray, Stage, Sticker, Undo } from './shared'

const stamps = ['star','tropical-fish','red-heart','crescent-moon','blossom','high-voltage']
const pastels = ['#ffc95d','#5dded2','#ff8eaf','#aeabff','#fac2f0','#c7ef74']
function Shell({ n }: { n: number }) {
  return <span className="em-shell">
    <svg viewBox="0 0 90 90" className="em-fill" aria-hidden>
      <path d="M37 78Q-4 58 8 40Q2 18 23 19Q28 4 43 12Q58 3 65 19Q85 17 82 40Q94 59 53 78L61 83H30Z" fill="#ce7853" stroke="#ad5a55" strokeWidth="4"/>
      <path d="M37 74Q-4 55 8 37Q2 15 23 16Q28 1 43 9Q58 0 65 16Q85 14 82 37Q94 56 53 74L61 80H30Z" fill={pastels[n]} stroke="#fff9db" strokeWidth="4"/>
      {[10,22,44,66,79].map((x,i) => <path key={x} d={'M45 73L'+x+' '+[39,17,10,17,39][i]} stroke="#fff8" strokeWidth="4"/>)}
      <circle cx="45" cy="43" r="29" fill="#fffdf3"/>
    </svg>
    <Art name={stamps[n]} size="60%" style={{ position:'relative' }}/>
  </span>
}

function Octopus({ n }: { n: number }) {
  return <svg viewBox="0 0 250 190" className="em-fill em-shadow" aria-hidden>
    <g fill="none" strokeLinecap="round">
      {range(8).map(i => {
        const d = 'M125 110Q'+(53+21*i)+' 202 '+(25+28*i)+' '+ (140+28*Math.sin(i*Math.PI/7)) + 'q-9 -5 -5 -15'
        return <g key={i} style={{animationDelay:-i*.24+'s'}} className="em-bob">
          <path d={d} stroke="#b53d7a" strokeWidth="26"/>
          <path d={d} stroke={i % 2 ? '#f86196':'#ff85b4'} strokeWidth="20"/>
          <path d={d} stroke="#ffd5d4" strokeDasharray=".5 13" strokeWidth="7" transform="translate(0 5)"/>
        </g>
      })}
    </g>
    <path d="M54 84C42 -18 212 -18 196 85Q189 145 125 142T54 84" fill="#ff86aa" stroke="#ba417d" strokeWidth="4"/>
    <path d="M58 90C92 136 153 145 194 82Q188 146 125 143T58 90" fill="#ed558e"/>
    <path d="M77 46Q89 28 111 27" stroke="#ffd7d9" strokeWidth="12" strokeLinecap="round" fill="none"/>
    <circle cx="68" cy="63" r="5" fill="#fff3d4"/>
    <Smile x={125} y={75} k={1.86}/>
    <g transform="translate(150 20) rotate(9)">
      <path d="M-19 9V-15L0 -4L13 -23L19 -3L36 -11L31 16Z" fill={pastels[n]} stroke="#bd6052" strokeLinejoin="round" strokeWidth="3"/>
      <path d="M-15 4L29 10" stroke="white" strokeWidth="4" strokeDasharray="4 5"/>
    </g>
  </svg>
}

export function ShellChain({ round, win }: GameProps) {
  const r = round % 3
  const total = 3 + r
  const [history, record] = useState([[r * 2]])
  const chain=history.at(-1)!
  const [miss, setMiss] = useState(0)
  const tip = chain.at(-1)!
  const done = chain.length > total
  // Generate a fresh fork, even when the child circles back to an old motif.
  const next = (d: number) => (tip + d) % (4+r)
  const tiles = [[tip,next(1)], [next(3),next(1)], [next(2),tip]]
  const turn = (r + chain.length - 1) % 3
  const offers = range(3).map(i => {
    const pair = tiles[(i+turn)%3]
    return (r + i + chain.length)%3 ? pair : pair.slice().reverse()
  })
  function place(pair: number[]) {
    if (!pair.includes(tip)) { setMiss(miss+1); return }
    setMiss(0)
    record([...history,[...chain, pair.find(n => n !== tip)!]])
    if (chain.length === total) win()
  }
  return <Stage id="shell-chain">
    <div className="em-at em-bob" style={at(50, done ? 43 : 24, done ? 78 : 56, done ? 59 : 43)}><Octopus n={tip}/>
      {chain.slice(1).map((n,i) => <Sticker key={i} name={stamps[n]} x={50+(i-(total-1)/2)*17} y={done?72+5*(i%2):87+6*(i%2)} size={done ? 12 : 9} className={done ? 'em-juggle' : 'em-pop'}/>)}
    </div>
    <div className="em-neck em-at" style={at(50,done ? 80 : 52)} role="img" aria-label={'Shell chain '+chain.map(n=>stamps[n]).join(' ')}>
      <svg className="em-fill" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden>
        <path d="M0 -7Q50 29 100 -7" fill="none" stroke="#9e5537" strokeWidth="2"/>
        <path d="M0 -7Q50 29 100 -7" fill="none" stroke="#ffda7c" strokeWidth="1.5" strokeDasharray="2 1"/>
      </svg>
      {range(total+1).map(i => {
        const u=(i+.5)/(total+1)
        const active=!done && i===chain.length-1
        return <span key={i} style={at(u*100, -35+360*u*(1-u), done ? 14 : 12)} className={'em-at em-link'+(active?' em-ring':'')}>
          {i<chain.length && <span key={chain[i]} className="em-fill em-pop"><Shell n={chain[i]}/>{active&&<Spray/>}</span>}
        </span>
      })}
    </div>
    {done ? range(8).map(i=><span key={i} className="em-at em-bubble" style={at(9+82*(i%2),11+19*Math.floor(i/2),12)}><Art name={stamps[chain[i%chain.length]]}/></span>) :
      <>
        <Undo label="Undo shell" x={12} y={14} back={history.length>1 ? ()=>{ record(history.slice(0,-1)); setMiss(0) } : undefined}/>
        {chain.length>1 && <button className="em-at em-btn em-flip" style={at(88,14)} aria-label={'Turn chain to '+stamps[chain[0]]}
          onClick={()=>{record([...history.slice(0,-1),chain.slice().reverse()]);setMiss(0)}}>
          <Sticker name={stamps[chain[0]]} x={50} y={33} size={9}/><ArrowLeftRight/>
        </button>}
        <div className="em-at em-request" role="img" aria-label={'Join '+stamps[tip]} style={at(50,68)}>
          <div className={miss ? 'em-rock' : 'em-pop'} key={tip+'-'+miss}><Shell n={tip}/></div>
          <ArrowRight color="#fff4b8" strokeWidth={4}/><div className="em-socket"><Art name={stamps[tip]} size="63%"/></div>
        </div>
        {offers.map((pair,i) => {
          const fits=pair.includes(tip)
          return <button aria-label={'Join '+pair.map(n=>stamps[n]).join(' and ')} onClick={()=>place(pair)} className="em-offer em-at" key={i} style={{...at(18+32*i,88),width:pct(30)}}>
            {pair.map(n=><span key={n} className={miss && n===tip ? 'em-ring' : ''}><Shell n={n}/></span>)}
            {fits && <span key={chain.join('-')+'-'+miss} className="em-match-tip" style={{left:pair[0]===tip?'25%':'75%'}}>
              <Hand wait={!miss}/>
            </span>}
            {miss>0 && !fits && <span key={miss} className="em-fill em-rock"><Spray color="#97ecff"/></span>}
          </button>
        })}
      </>}
  </Stage>
}
