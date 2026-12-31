import { useEffect, useState, type CSSProperties } from 'react'
import { Star } from 'lucide-react'
import { Art, playScale, sfx, useStageHint, type GameProps } from '../../kit'
import { Stage, Announce, Hint, range } from './common'
import './bowling.css'

const clusters = [[[1,2], [3,1]], [[1,2,1], [1,3,1]], [[2,1,2], [3,2,1]]]
const colors = ['#047dc1', '#ea5d53', '#9261e1']

function Pin() {
  return <svg viewBox="0 0 52 104" aria-hidden="true">
    <path d="M12 16Q12 2 26 2Q40 2 40 16C40 30 30 34 39 48Q58 75 43 99Q26 104 9 99Q-6 75 13 48C22 34 12 30 12 16" fill="#fffcdf" stroke="#674458" strokeWidth="3.5"/>
    <path d="M16 28H36M16 37H36" stroke="#e44352" strokeWidth="5"/>
    <path d="M26 50L32 62L46 64L36 74L39 89L26 82L13 89L16 74L6 64L20 62Z" fill="#ffca31" stroke="#eb8920" strokeWidth="1.5" strokeLinejoin="round"/>
    <circle cx="21" cy="69" r="2" fill="#4a2935"/><circle cx="31" cy="69" r="2" fill="#4a2935"/>
    <path d="M22 74q4 5 8 0" fill="none" stroke="#4a2935" strokeWidth="2" strokeLinecap="round"/>
  </svg>
}

function Ball({ index, level }: { index: number, level: number }) {
  return <svg viewBox="0 0 80 80" aria-hidden="true">
    <circle cx="40" cy="40" r="38" fill={colors[index]} stroke="#fff9db" strokeWidth="4"/>
    <path d="M6 48Q47 75 75 34A36 36 0 0 1 6 48" fill="#26003c40"/>
    <path d="M14 25Q20 14 31 12" fill="none" stroke="#fffa" strokeWidth="6" strokeLinecap="round"/>
    <g fill="#382554">
      <circle cx="44" cy="17" r="5"/><circle cx="57" cy="23" r="5"/><circle cx="43" cy="33" r="5"/>
    </g>
    <path d={['M16 42Q37 78 66 44','M16 42L24 54L39 47L49 58L66 44','M17 50H64'][level]}
      fill="none" stroke="#fff1cd" strokeWidth="6" strokeLinecap="round" strokeDasharray={level === 2 ? '1 11' : undefined}/>
  </svg>
}

export function StarBowling({ round, win }: GameProps) {
  const level = round % 3
  const [scores, award] = useState<number[]>([])
  const [aim, roll] = useState(-1)
  const [misses, hint] = useState(0)
  const [counted, mark] = useState<number[]>([])
  const [settled, settle] = useState(false)
  const [showAnswer, reveal] = useState(false)
  const frame = Math.min(1, scores.length)
  const sets = clusters[level][frame]
  const count = sets.reduce((a, b) => a + b)
  const left = count - sets[aim]
  // Cover every possible roll first. Fill any duplicate counts with nearby alternatives.
  const possible = [...new Set([...sets, ...range(count - 1).map(i => i + 1)])]
  const options = range(sets.length).map(i => count - possible[(i + level + frame) % sets.length])
  const done = scores.length === 2
  useStageHint(aim >= 0 && !done ? 'standing-pins' : undefined)
  useEffect(() => {
    if (aim === -1) return
    sfx('whoosh', { vol: 0.65 })
    const thud = window.setTimeout(() => sfx('thud', { vol: 0.72 }), 300)
    // Leave room for both the roll and the impact. Also guard against accidental double taps.
    const timer = window.setTimeout(() => settle(true),
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 350 : 780)
    return () => { clearTimeout(thud); clearTimeout(timer) }
  }, [aim])
  // A motion preference should never shorten a child's time to count.
  useEffect(() => {
    if (!settled) return
    const timer = window.setTimeout(() => reveal(true), misses ? 400 : 4000)
    return () => window.clearTimeout(timer)
  }, [settled, counted, misses])
  const center = (i: number) => (sets.slice(0,i).reduce((a,b) => a+b, 0) + sets[i] / 2) / count
  function match(n: number) {
    if (!settled) return
    reveal(false)
    if (n !== left) {
      sfx('boing', { vol: 0.52, pitch: 0.88 })
      return hint(misses + 1)
    }
    sfx('yay', { vol: 0.75 })
    award([...scores, aim])
    mark([])
    settle(false)
    hint(0)
    if (frame) win()
    else roll(-1)
  }
  return <Stage id="star-bowling">
    <Announce>{settled && counted.length + (counted.length === 1 ? ' pin counted.' : ' pins counted.')}</Announce>
    <div className="ce-alley">
      <div className="ce-lane"/>
      <div className="ce-scores">
        {[0, 1].map(i => <span key={i} style={{ backgroundColor: colors[scores[i]] }}>
          <Star fill={scores[i] === undefined ? 'none' : '#ffda54'} className={scores[i] === undefined ? '' : 'ce-enter'}/>
        </span>)}
      </div>
      <div className={'ce-pins' + (settled || done ? ' ce-settled' : '')} key={frame}>
        {sets.map((n, lane) => <div key={lane} className="ce-cluster" style={{ flex: n }}>
          {range(n).map(i => <span key={i} className={'ce-pin' + (aim === lane ? ' ce-down' : '')}>
            <span key={aim === lane ? 0 : misses} className={misses && aim !== lane ? 'ce-hop' : ''}
              style={misses && aim !== lane ? { animationDelay: .15 * (sets.slice(0, lane).reduce((a,b) => a+b, 0) + i) + 's' } : undefined}>
              <Pin/>
            </span>
            {aim === lane && <Art name="glowing-star" className="ce-hit-star"/>}
            {settled && aim !== lane && !done && <button className="ce-pin-counter"
              aria-label={'Count pin in ' + ['left', sets.length === 2 ? 'right' : 'middle', 'right'][lane] + ' group' +
                (n > 1 ? ', ' + (i === 0 ? 'left' : i === n - 1 ? 'right' : 'middle') : '') +
                (counted.includes(lane * 3 + i) ? ', counted as ' + (counted.indexOf(lane * 3 + i) + 1) : '')}
              aria-pressed={counted.includes(lane * 3 + i)}
              onClick={() => {
                const id = lane * 3 + i
                reveal(false)
                hint(0)
                const next = counted.includes(id) ? counted.filter(p => p !== id) : [...counted,id]
                playScale(next.length - 1, 'marimba')
                mark(next)
              }}>
              {counted.includes(lane * 3 + i) ? <span className="ce-enter">{counted.indexOf(lane * 3 + i) + 1}</span> : <i/>}
              {!showAnswer && !misses && !counted.length && i === 0 && lane === Number(aim === 0) && <Hint delay={.15}/>}
            </button>}
          </span>)}
        </div>)}
      </div>
      {aim < 0 && <svg className="ce-aim-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {sets.map((_, i) => {
          const start = 100 * (i + .5) / sets.length
          const end = 100 * center(i)
          return <g key={i} stroke={colors[i]} strokeWidth="4" fill="none">
            <path vectorEffect="non-scaling-stroke" strokeDasharray="8 7" d={'M' + start + ' 98L' + end + ' 4'}/>
            <path vectorEffect="non-scaling-stroke" d={'M' + (end - 3) + ' 14L' + end + ' 1L' + (end + 3) + ' 14'}/>
          </g>
        })}
      </svg>}
      {aim >= 0 && !done && <>
        <span className="ce-rolling" style={{ left: 3 + 94 * (aim + .5) / sets.length + '%', '--land': 6 + 88 * center(aim) + '%' } as CSSProperties}>
          <Ball level={level} index={aim}/>
        </span>
        {misses > 0 && <div className="ce-ghost-pins">{range(left).map(i => <Pin key={i}/>)}</div>}
      </>}
      {!done ? <div className="ce-rack">
        {aim === -1 ? sets.map((_, i) => <button key={'roll' + i} className="ce-ball"
          aria-label={'Roll ball ' + (i + 1)} onClick={() => roll(i)}>
          <Ball level={level} index={i}/>{i === frame && <Hint delay={.5}/>}
        </button>) : settled && options.map(n => <button key={'guess' + n} className="ce-tile ce-answer"
          aria-label={n + ' standing'} onClick={() => match(n)}>
          {range(n).map(i => <Pin key={i}/>)}
          <span className="ce-number">{n}</span>
          {left === n && showAnswer && <Hint/>}
        </button>)}
      </div> : <div className="ce-trophy ce-enter">
        <Art name="trophy" size="73%"/>
        <div>{scores.map((s, i) => <Ball key={i} index={s} level={level}/>)}</div>
      </div>}
    </div>
  </Stage>
}
