import { useState } from 'react'
import { type GameProps } from '../../kit'
import { HintHand, Sticker, range, shuffle } from './common'

function Firefly() {
  return <svg viewBox="0 0 64 62" className="ac-firefly" aria-hidden="true">
    <g fill="#ccfefe" stroke="#88ccc8" strokeWidth="2">
      <ellipse cx="17" cy="24" rx="10" ry="17" transform="rotate(-46 17 24)" />
      <ellipse cx="47" cy="24" rx="10" ry="17" transform="rotate(46 47 24)" />
    </g>
    <ellipse cx="32" cy="39" rx="16" ry="18" fill="#ffff74" stroke="#fbb43f" strokeWidth="3" />
    <ellipse cx="32" cy="43" rx="9" ry="10" fill="#fffdb8" />
    <path d="M25 14L21 5M39 14L43 5" stroke="#29324c" strokeWidth="4" strokeLinecap="round" />
    <circle cx="32" cy="21" r="13" fill="#29324c" />
    <circle cx="27" cy="20" r="2.5" fill="#fff" />
    <circle cx="37" cy="20" r="2.5" fill="#fff" />
  </svg>
}

function Constellation({ size }: { size: number }) {
  const dots = size === 1 ? [[32, 30]] : size === 2 ? [[13, 30], [51, 30]] : [[13, 45], [51, 45], [32, 12]]
  return <svg viewBox="0 0 64 60" aria-label={size + ' stars'} className="ac-pop">
    <polygon points={dots.map(p => p.join(',')).join(' ')} fill="none" stroke="#ffed97" strokeWidth="2" />
    {dots.map(([x, y]) => <path key={x} transform={'translate(' + x + ' ' + y + ')'} fill="#fff38d"
      d="M0 -12L4 -4L12 -3L6 3L8 11L0 7L-8 11L-6 3L-12 -3L-4 -4Z" />)}
  </svg>
}

export function FireflyCount({ round, win }: GameProps) {
  const count = Math.min(5, 3 + round)
  const [pads] = useState(() => shuffle(range(round ? 3 : 2).map(i => i + 1)))
  const [groups, setGroups] = useState<number[]>([])
  const [miss, setMiss] = useState({ group: 0, tries: 0 })
  const filled = groups.reduce((sum, n) => sum + n, 0)
  const left = count - filled

  function invite(n: number) {
    if (n > left) {
      setMiss({ group: n, tries: miss.tries + 1 })
      return
    }
    setGroups([...groups, n])
    setMiss({ group: 0, tries: 0 })
    if (n === left) win()
  }
  return <div className="ac-stage ac-fireflies">
    <Sticker x={9} y={11} width="min(13cqw, 75px)" name="crescent-moon" />
    <Sticker x={89} y={26} width="min(10cqw, 59px)" name="sparkles" />
    <Sticker x={6} y={68} width="min(14cqw, 106px)" name="herb" />
    <Sticker x={94} y={72} width="min(16cqw, 123px)" name="herb" />
    <div className="ac-stars">
      {groups.map((size, i) => <Constellation key={i} size={size} />)}
    </div>
    <div className="ac-jar" style={{ boxShadow: '0 0 ' + (15 + filled * 9) + 'px #fff87588' }}>
      <span className="ac-lid">{count}</span>
      <div className="ac-sockets" role="status" aria-label={filled + ' of ' + count}>
        {range(count).map(i => i < filled ? <span key={i} className="ac-lit"><Firefly /></span> :
          <span key={i + '-' + miss.tries} className={miss.tries ? 'ac-empty ac-shimmer' : 'ac-empty'} />)}
      </div>
      {!left && range(count).map(i => <div key={i} className="ac-wisp" style={{ left: 10 + i * 18 + '%', animationDelay: i * 80 + 'ms' }} />)}
    </div>
    <div className="ac-action-row ac-pads">
      {pads.map(n => <button key={n} disabled={!left} onClick={() => invite(n)} aria-label={'Invite ' + n}>
        <span key={miss.tries + '-' + groups.length} className={miss.group === n ? 'ac-wiggle' : 'ac-pop'}>
          {range(n).map(i => <Firefly key={i} />)}
        </span>
        {n === 1 && !!left && <HintHand key={'help-' + groups.length + '-' + miss.tries} delay={miss.tries >= 2 ? 0 : (groups.length ? 6 : .4)} />}
      </button>)}
    </div>
  </div>
}
