import { useState } from 'react'
import { Check, LockKeyhole, Undo2 } from 'lucide-react'
import { useStageHint, type GameProps } from '../../kit'
import { at, Face, Hand, Mark, range, Scene, Sparkles } from './shared'
import './honey.css'

function Bee({ crown }: { crown?: number }) {
  return (
    <span className="fj-full fj-bob">
      <svg viewBox="0 0 100 100" aria-hidden className="fj-shade">
        <g strokeWidth="3" stroke="#674032">
          {[-1, 1].map(s => (
            <g key={s} transform={`translate(50 0) scale(${s} 1)`}>
              <path d="M25 67C68 46 36 16 15 54Z" fill="#c9f8ff" stroke="#489bbd" />
              <path d="M28 52Q42 35 40 49" stroke="white" fill="none" strokeLinecap="round" />
              <path d="M5 38Q7 24 18 17" fill="none" />
              <circle cx="18" cy="17" r="4" fill="#674032" />
            </g>
          ))}
          <ellipse cx="50" cy="61" rx="31" ry="29" fill="#ffb923" />
          <path d="M21 57Q49 70 79 57V67Q48 81 21 67M28 80Q50 96 72 80L64 88H36Z" fill="#67372a" />
          <path d="M19 48Q13 24 48 26Q83 24 81 48Q83 67 50 68Q17 66 19 48Z" fill="#ffdd42" />
        </g>
        <Face x={50} y={45} s={1.42} />
      </svg>
      {crown !== undefined && (
        <span className="fj-at fj-bee-crown" style={at(50, 17)}>
          <Mark i={crown} />
        </span>
      )}
    </span>
  )
}

function Drop({ i }: { i?: number }) {
  return (
    <span className={'fj-drop' + (i !== undefined ? ' fj-pop' : '')}>
      <svg viewBox="0 0 40 44" aria-hidden>
        <path
          d="M20 2C14 9 2 17 2 27C2 47 38 47 38 27C38 17 27 9 20 2Z"
          fill={i === undefined ? '#fff5cf' : '#ffce21'}
          stroke={i === undefined ? '#82492b' : '#da7012'}
          strokeWidth="2"
          strokeDasharray={i === undefined ? '4 3' : undefined}
        />
        <path d="M9 21L15 14" stroke="white" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {i !== undefined && (
        <span className="fj-at" style={{ ...at(50, 61), width: '62%', height: '57%' }}>
          <Mark i={i} />
        </span>
      )}
    </span>
  )
}
const names = ['flower', 'heart', 'star', 'moon', 'triangle', 'cross']
export function HoneyHive({ round, win }: GameProps) {
  const size = 4 + (round % 3)
  const [split, divide] = useState(round === 0 ? 1 : 0)
  useStageHint(split ? undefined : 'honey-share')
  const [first, seal] = useState<number[]>([])
  const [drops, fill] = useState<number[]>([])
  const [help, nudge] = useState(0)
  const [done, serve] = useState(false)
  const [last, visit] = useState(0)
  const second = first.length > 0
  const needed = second ? size - split : split
  const ready = drops.length === needed
  const mark = (i: number) => (round * 2 + i) % 6
  const cells = range(size)
  const spare = cells.filter(i => !drops.includes(i) && !first.includes(i))
  const next = cells.find(i => !drops.includes(i) && !first.includes(i))
  const several = size - first.length - drops.length > 1
  function position(i: number) {
    const row = i >= Math.ceil(size / 2)
    const length = row ? Math.floor(size / 2) : Math.ceil(size / 2)
    const col = row ? i - Math.ceil(size / 2) : i
    return { x: 50 + (col - (length - 1) / 2) * 25, y: row ? 41 : 16.5 }
  }
  function tap(i: number) {
    if (first.includes(i) || (ready && !drops.includes(i))) return nudge(help + 1)
    fill(drops.includes(i) ? drops.filter(n => n !== i) : [...drops, i])
    visit(i)
    nudge(0)
  }
  function close() {
    if (!ready) return nudge(help + 1)
    if (second) {
      serve(true)
      win()
    } else {
      seal(drops)
      fill([])
      nudge(0)
    }
  }
  const pos = position(last)
  if (!split) {
    const small = Math.max(1, size-4)
    return (
      <Scene id="honey-hive">
        {[0, 1].map(i => (
          <span key={i} className="fj-at" style={at(26 + i*48, 13, 26)}>
            <Bee crown={mark(i)} />
          </span>
        ))}
        {[small, size-2].map((left, row) => (
          <button key={left} className="fj-at fj-share-jars" style={{ ...at(50, 42 + row*37), width:'92%' }}
            aria-label={`Share ${left} and ${size-left} drops`} onClick={() => divide(left)}>
            {[left, size-left].map((amount, jar) => (
              <span className="fj-jar" key={jar}>
                <span className="fj-jar-lid"><Mark i={mark(jar)} /></span>
                <span className="fj-drops">{range(amount).map(i => <Drop key={i} />)}</span>
              </span>
            ))}
            {!row && <span className="fj-at" style={at(48, 48, 6)}><Hand later /></span>}
          </button>
        ))}
      </Scene>
    )
  }
  return (
    <Scene id="honey-hive">
      {!done ? (
        <>
          {cells.map(i => {
            const { x, y } = position(i)
            const locked = first.includes(i),
              taken = drops.includes(i)
            const name = names[mark(i)]
            const unavailable = ready && !taken && !locked
            return (
              <button
                key={i}
                className="fj-at fj-cell"
                style={at(x, y, 23.5)}
                disabled={unavailable}
                aria-label={(locked ? 'Sealed ' : taken ? 'Return ' : unavailable ? 'Save for next jar ' : 'Pour ') + name}
                onClick={() => tap(i)}
              >
                <svg viewBox="0 0 100 100" aria-hidden className="fj-shade">
                  <path d="M50 2L94 25V75L50 98L6 75V25Z" fill="#ffc731" stroke="#aa5016" strokeWidth="4" strokeLinejoin="round" />
                  <path
                    d="M50 9L86 29V71L50 91L14 71V29Z"
                    fill={locked ? '#f8b745' : taken ? '#fddea2' : '#fff7c0'}
                    stroke="#d56d23"
                    strokeWidth="3"
                  />
                </svg>
                <span className="fj-at fj-cell-mark" style={at(50, 49, 15)}>
                  {locked ? (
                    <LockKeyhole />
                  ) : taken ? (
                    <>
                      <Mark i={mark(i)} />
                      <Undo2 className="fj-at fj-cell-return" style={at(80, 76)} />
                    </>
                  ) : (
                    <Drop i={mark(i)} />
                  )}
                </span>
                {!ready && i === next && <Hand key={help} later={!help && several} />}
              </button>
            )
          })}
          <div className="fj-at fj-worker" style={at(pos.x + (pos.x > 50 ? -11 : 11), pos.y - 7, 18)}>
            <Bee crown={mark(Number(second))} />
          </div>
        </>
      ) : null}
      {[first, drops].map((recipe, j) => {
        const active = !done && j === Number(second)
        const preview = j === 1 && !second
        if (preview && !round) return null
        const x = second || round ? 26 + j * 48 : 50
        const undo = second && !done && !active && !drops.length
        const badge = <span className="fj-at fj-jar-badge" style={at(4,8,10)}
          role="img" aria-label={names[mark(j)] + ' bee'}><Mark i={mark(j)} /></span>
        if (preview) return (
          <div key={j} className="fj-at fj-jar fj-reserve" style={at(x,75)} role="img"
            aria-label={`Second jar needs ${size-split} drops, ${spare.length} left`}>
            <span className="fj-jar-lid">
              {spare.map(i => <span key={i}><Mark i={mark(i)} /></span>)}
            </span>
            {badge}
            <span className="fj-drops">
              {range(size-split).map(i => <Drop key={i} i={ready ? mark(spare[i]) : undefined} />)}
            </span>
          </div>
        )
        const level = active ? drops.length / needed : 1
        const contents = (
          <>
            <span className="fj-honey-level" style={{ height: level * 80 + '%' }} />
            <span className="fj-jar-lid">{active && ready ? <Check /> : active ? <Drop /> : undo ? <Undo2 /> : <LockKeyhole />}</span>
            {badge}
            <span key={help} className={'fj-drops' + (active && help ? ' fj-wiggle' : '')}>
              {range(active ? needed : recipe.length).map(n => {
                const i = active ? drops[n] : recipe[n]
                return <Drop key={i ?? 'slot' + n} i={i === undefined ? undefined : mark(i)} />
              })}
            </span>
            {ready && active && (
              <span className="fj-at" style={at(50, 10, 5)}>
                <Hand left={second} />
              </span>
            )}
          </>
        )
        return active || undo ? (
          <button
            key={j}
            className={'fj-at fj-jar' + (active && ready ? ' fj-ready' : '')}
            aria-label={undo ? 'Reopen first jar' : 'Seal jar ' + (j + 1)}
            aria-description={active ? drops.length + ' of ' + needed + ' honey drops' : undefined}
            style={at(x, 75)}
            onClick={undo ? () => { fill(first); seal([]); nudge(0) } : close}
          >
            {contents}
          </button>
        ) : (
          <div key={j} className="fj-at fj-jar" style={at(x, 75)}>
            {contents}
            {done && (
              <>
                <span className="fj-at" style={at(50, -77, 40)}>
                  <Bee crown={mark(j)} />
                  <Sparkles />
                </span>
                <span className="fj-at fj-honey-stick" style={at(50, -19)} role="img"
                  aria-label={names[mark(j)] + ' bee gets ' + recipe.map(i => names[mark(i)]).join(', ')}>
                  {recipe.map(i => <Drop key={i} i={mark(i)} />)}
                </span>
              </>
            )}
          </div>
        )
      })}
    </Scene>
  )
}
