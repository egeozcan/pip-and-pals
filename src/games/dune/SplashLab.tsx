import { useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, RotateCcw, Waves } from 'lucide-react'
import type { GameProps } from '../../kit'
import { Art, sfx } from '../../kit'
import { at, Burst, Hand, Stage, useMotion } from './shared'
import './splash.css'

const items = ['soccer-ball','key','wood','brick','red-apple','nut-and-bolt']
const sets = [[0,1,2], [3,4,5], [2,5,0], [1,4,3]]

function Sample({ picture, floats }: { picture: string; floats: boolean }) {
  return <span className="du-mini-tank">
    <i />
    <Art name={picture} size="67%" style={{ position: 'absolute', top: floats ? '-1%' : '31%', left: '16%' }} />
    <b />
  </span>
}

function Fountain() {
  return <svg viewBox="0 0 120 90" className="du-fill" aria-hidden>
    <g fill="none" stroke="#27c8f2" strokeWidth="7" strokeLinecap="round">
      <path d="M58 84Q52 16 15 39 M62 84Q72 20 107 34 M61 83L60 23" />
      <path d="M56 82Q40 47 28 62 M66 82Q93 43 99 59" stroke="#7eeaff" />
    </g>
    {[[60,8],[42,16],[78,13],[11,53],[107,45]].map(([x,y]) => <circle cx={x} cy={y} key={x} r="5" fill="#33ccff" stroke="white" />)}
  </svg>
}

export function SplashLab({ round, win }: GameProps) {
  const [tests, reorder] = useState(sets[round % sets.length])
  const [index, setIndex] = useState(0)
  const [guess, setGuess] = useState<boolean>()
  const [falling, setFalling] = useState(false)
  const [show, setShow] = useState(false)
  const after = useMotion()
  const item = tests[index]
  const tested = guess !== undefined
  const floats = item % 2 === 0
  const Result = guess === floats ? Check : floats ? ArrowUpRight : ArrowDownRight
  function test(prediction: boolean) {
    if (falling || tested) return
    sfx(floats ? 'splash' : 'thud', { vol: 0.72 })
    if (!floats) window.setTimeout(() => sfx('bubble', { vol: 0.6, pitch: 0.88 }), 160)
    setGuess(prediction)
    setFalling(true)
    after(900, () => {
      sfx(prediction === floats ? 'ding' : 'pop', { vol: 0.65 })
      setFalling(false)
    })
  }
  function advance() {
    if (index === 2) { sfx('splash', { vol: 0.82 }); setShow(true); win(); return }
    sfx('pop', { vol: 0.65 })
    setGuess(undefined)
    setIndex(index+1)
  }
  return <Stage id="splash-lab">
    <span className="du-observation" role="status">{tested && !falling ?
      items[item].replaceAll('-',' ') + (floats ? ' floats.' : ' sinks.') : ''}</span>
    {!show && <div className="du-pos du-notes" style={at(30,11)} role="group" aria-label="Test results">
      {tests.map((n,i) => <button key={n} disabled={tested || i < index} aria-label={'Try ' + items[n]}
        aria-pressed={i === index && !tested}
        onClick={() => reorder(tests.map((v,j) => j === index ? n : j === i ? item : v))}>
        {(i < index || (i === index && tested && !falling)) ?
        <Sample picture={items[n]} floats={n % 2 === 0} /> :
        <Art name={items[n]} />}</button>)}
    </div>}
    <div className="du-tank"><span className="du-waterline" />
      <Art name="duck" size="21%" style={{ position: 'absolute', left: 0, top: '11%' }} className="du-bob" />
      <Art name="rock" size="21%" style={{ position: 'absolute', right: 0, bottom: '5%' }} />
      <Art name="spiral-shell" size="12%" style={{ position: 'absolute', left: '9%', bottom: '4%' }} />
      <Art name="crab" size="17%" style={{ position: 'absolute', left: '18%', bottom: '4%' }} className={show ? 'du-leap' : ''} />
      {[11,24,39,58,77,88].map((x,i) => <i key={x} style={{ left: x + '%', animationDelay: i * -.5 + 's' }} />)}
    </div>
    {show ? <>
      <span className="du-pos du-pop" style={at(50,22,42)}><Fountain /><Burst color="#44cfff" /></span>
      {tests.map((n,i) => <span key={n} className={'du-pos ' + (n%2 ? 'du-jiggle' : 'du-drift')} style={at(29 + 21*i, n%2 ? 56 : 33,18)}>
        <Art name={items[n]} />
      </span>)}
    </> : <>
      {tested && <span className="du-pos du-prediction" style={at(30, guess ? 33 : 56, 17)} role="img" aria-label={guess ? 'Guessed float' : 'Guessed sink'}>
        <Art name={items[item]} />
      </span>}
      {tested && !falling && <Result className="du-pos du-result du-pop" strokeWidth={4}
        style={at(44, guess === floats ? (floats ? 33 : 56) : 45, 10)} />}
      <span key={item} className={'du-pos du-lab-item' + (tested ? floats ? ' du-floats' : ' du-sinks' : '')}
        role="img" aria-label={items[item] + (!tested ? ' ready' : floats ? ' floats' : ' sinks')}
        style={at(tested ? 59 : 73, tested ? floats ? 33 : 56 : 12, 21)}>
        <Art name={items[item]} className={tested && floats ? 'du-bob' : 'du-shadow'} />
        {tested && <Burst color="#a6faff" />}
      </span>
      {!tested ? [true, false].map((answer,i) =>
        <button key={i} className="du-btn du-pos du-predict" onClick={() => test(answer)}
          aria-label={answer ? 'Guess float' : 'Guess sink'} style={at(i ? 70 : 30, 83)}>
          <Sample picture={items[item]} floats={answer} />
        </button>) : !falling && <>
          <button className="du-btn du-pos" aria-label="Test again" onClick={() => setGuess(undefined)} style={at(33,83)}><RotateCcw /></button>
          <button className="du-btn du-pos du-next-test" aria-label={index < 2 ? 'Next object' : 'Start fountain'} onClick={advance} style={at(65,83)}>
            {index === 2 ? <><Waves /><span className="du-pos" style={at(50,40,18)}><Fountain /></span></> :
              <><Art name={items[tests[index+1]]} size="56%"/><ArrowRight /></>}
            <Hand />
          </button>
        </>}
    </>}
    <div className="du-glass" />
  </Stage>
}
