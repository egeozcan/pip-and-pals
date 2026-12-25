import { useState } from 'react'
import { Art, useStageHint, type GameProps } from '../../kit'
import { at, Burst, Hand, Stage, useMotion } from './shared'
import './frog.css'

function Frog({ caught }: { caught: boolean }) {
  return <svg viewBox="0 0 100 100" className="du-fill du-shadow" aria-hidden>
    <ellipse cx="50" cy="68" rx="33" ry="25" fill="#30914b" />
    <ellipse cx="50" cy="71" rx="22" ry="19" fill="#effba3" />
    {[-1,1].map(s => <g key={s} transform={`translate(50 0) scale(${s} 1)`}>
      <ellipse cx="27" cy="72" rx="14" ry="16" fill="#56c727"/>
      <path d="M17 86Q3 95 25 94Q35 101 38 93Q52 93 41 85Z" fill="#91ea2e"/>
      <circle cx="23" cy="29" r="20" fill="#65c735"/>
    </g>)}
    <ellipse cx="50" cy="49" rx="44" ry="25" fill="#30914b" />
    <ellipse cx="50" cy="45" rx="44" ry="25" fill="#95ec3d" />
    {[27,73].map(x => <g key={x}>
      <circle cx={x} cy="29" r="15" fill="white"/>
      <circle cx={x+2} cy="28" r="10" fill="#25304d"/>
      <circle cx={x-1} cy="24" r="3.5" fill="white"/>
      <ellipse cx={x} cy="51" rx="8" ry="4" fill="#fc888b"/>
    </g>)}
    <path d="M35 51Q50 58 65 51Q50 81 35 51" fill="#843249" />
    <path d="M43 58Q50 54 57 58Q50 65 43 58" fill="#fd828c" />
    {caught && <path d="M50 58Q69 52 51 9" className="du-tongue" stroke="#fd8689" strokeWidth="7" strokeLinecap="round" fill="none" />}
  </svg>
}

const flights = [[1,3,2],[2,1,3],[3,2,1],[2,3,1]]
const meals = ['fly', 'butterfly', 'honeybee', 'lady-beetle']

export function FrogBounce({ round, win }: GameProps) {
  const [score, setScore] = useState(0)
  const [step, setStep] = useState(0)
  const [travel, setTravel] = useState(0)
  const [misses, setMisses] = useState(0)
  const [busy, setBusy] = useState(false)
  const [preview, countTo] = useState(0)
  const after = useMotion()
  const goal = flights[round % 4][score % 3]
  const insect = meals[(round + score) % meals.length]
  useStageHint(insect === 'fly' ? undefined : 'count-bug')
  const points = [0,1,2,3].map(n => [13 + n * 24.7, n % 2 === (round + score) % 2 ? 52 : 42])
  const [x,y] = points[step]
  const caught = travel === goal && step === goal
  function jump(count: number) {
    if (busy) return
    countTo(0)
    setBusy(true)
    setTravel(count)
    function hop(n: number) {
      setStep(n)
      if (n < count) return after(375, () => hop(n+1))
      after(810, () => {
        if (count === goal) {
          if (score === 2) { setScore(3); win(); return }
          setScore(score + 1)
          setMisses(0)
          setTravel(0)
        } else setMisses(misses + 1)
        setStep(0)
        setBusy(false)
      })
    }
    hop(1)
  }
  return <Stage id="frog-bounce">
    <div className="du-pos du-pond-score" style={at(50,10)}>
      {['blossom','hibiscus','sunflower'].map((name,i) => <span key={name}>{score > i && <Art name={name} className="du-pop" />}</span>)}
    </div>
    <svg className="du-fill" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      {points.slice(1).map(([px,py],i) =>
        <path key={i} d={`M${points[i][0]} ${points[i][1]}Q${px - 12} 21 ${px} ${py}`} stroke="white" fill="none"
          strokeDasharray="1 2.5" strokeWidth="1.25" opacity={i < goal ? 1 : .45} strokeLinecap="round" />)}
    </svg>
    {points.map(([px,py],i) => <div key={i} className="du-pos du-pad" style={at(px,py,22)}>
      <svg viewBox="0 0 100 100" className="du-fill" aria-hidden>
        <ellipse cx="50" cy="61" rx="49" ry="34" fill="#086e8766"/>
        <path d="M49 56L10 32C32 -4 98 18 98 54C98 103 2 103 2 54Q2 48 5 41Z" fill="#338850"/>
        <path d="M49 51L10 27C32 -9 98 13 98 49C98 98 2 98 2 49Q2 43 5 36Z" fill="#8bd539" stroke="#cdf556" strokeWidth="3"/>
        <path d="M80 27L51 48L85 64 M45 74L51 48L28 63" stroke="#56ac39" strokeWidth="4" strokeLinecap="round" fill="none" />
      </svg>
      {i > 0 && <button className="du-fill du-count-pad" aria-label={'Count to pad ' + i}
        aria-pressed={i <= preview} disabled={busy} onClick={() => countTo(i)}>
        <span className={'du-pos du-pebble' + (i <= (busy ? step : preview || travel) ? ' du-gold' : '')} style={at(50,52)}>
          {(preview || misses || busy) && <b key={preview} className="du-pop" style={{animationDelay:i * .1 + 's'}}>{i}</b>}
        </span>
      </button>}
      {i === step && step > 0 && <span className="du-ripple" />}
      {goal === i && score < 3 && <span className={'du-pos du-bait' + (caught ? ' du-gulp' : '')} style={at(50,-22,14)} role="img" aria-label={insect.replace('-',' ') + ' on pad ' + goal}>
        <Art name={insect} className="du-bob" />
      </span>}
      {score === 3 && i > 0 && <span className="du-pos du-bob" style={at(50,24,19)}><Frog caught={false} /><Burst /></span>}
    </div>)}
    {score < 3 && <span className="du-pos du-frog" style={at(x, y - 6, 25)}>
      <span className={'du-fill ' + (busy ? 'du-leap' : 'du-bob')} key={step}><Frog caught={caught} /></span>
    </span>}
    <div className="du-pos du-feet" style={at(50,83)}>
      {[1,2,3].map(n => <button key={n} className={'du-btn du-foot' + ((preview ? n === preview : misses && n === goal) ? ' du-ring' : '')}
        aria-disabled={busy} aria-label={'Jump ' + n} onClick={() => jump(n)}>
        <b>{n}</b><span>{Array.from({ length: n }, (_, j) => <i key={j} className={n === preview ? 'du-preview-step' : ''}/>)}</span>
        {!busy && !preview && n === goal && ((score === 0 && !round) || misses > 0) && <Hand left={n === 3} />}
      </button>)}
    </div>
  </Stage>
}
