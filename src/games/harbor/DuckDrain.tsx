import { useState, type CSSProperties } from 'react'
import { Bath, CircleHelp, Waves, Equal, MoveDown, MoveUp } from 'lucide-react'
import { asset } from '../../assets'
import { Art, type GameProps, sfx, useStageHint } from '../../kit'
import { Scene, Tile, Dock, Hand, Tick, pos, seq, dyes, useDelay } from './shared'
const hats = [
  'crown',
  'ribbon',
  'top-hat',
  'tulip',
  'star',
  'sunflower',
  'spiral-shell',
  'butterfly',
  'strawberry',
  'four-leaf-clover',
  'cherries',
  'pineapple',
]
function Duck({ i, shadow = false }: { i: number; shadow?: boolean }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden className="hb-shade">
      <g
        fill={shadow ? '#507e9a' : '#ffce37'}
        stroke={shadow ? '#507e9a' : '#ba6225'}
        strokeWidth="1.7"
        strokeLinejoin="round"
      >
        <path d="M25 29C15 31 9 30 4 25Q-1 54 28 55Q55 56 50 34Q57 11 38 11Q21 12 25 29" />
        {!shadow && (
          <>
            <path d="M27 33Q17 31 11 38Q19 53 34 44Q41 38 27 33" fill="#ffb02c" />
            <path d="M49 24L58 26Q57 34 48 32" fill="#ff7740" />
            <circle cx="41" cy="24" r="3.3" stroke="none" fill="#32263a" />
            <circle cx="40" cy="23" r="1" fill="white" stroke="none" />
            <ellipse cx="35" cy="30" rx="4" ry="2" fill="#fa8156" stroke="none" />
            <path d="M12 48Q24 54 38 49" stroke={dyes[i % 6]} strokeWidth="5" fill="none" />
            <image href={asset('pieces/' + hats[i] + '.svg')} x="22" y="-2" width="21" height="21" />
          </>
        )}
      </g>
    </svg>
  )
}
function Pool({ y }: { y: number }) {
  return (
    <div
      style={{
        ...pos(50, y, 99, 16),
        border: '1cqmin solid white',
        boxShadow: '0 1cqmin #3788b7',
        borderRadius: '3cqmin 3cqmin 12cqmin 12cqmin',
        background: 'linear-gradient(#72e4ed,#27a5df)',
      }}
    >
      {seq(9).map((i) => (
        <i
          key={i}
          style={{ ...pos(9 + i * 10, i % 2 ? 70 : 45, 4, 19), background: '#cbfcff', borderRadius: '50%' }}
        />
      ))}
    </div>
  )
}
export function DuckDrain({ round, win }: GameProps) {
  const n = round % 3
  const goals =
    round < 3
      ? [
          [2, 0],
          [2, 1, 0],
          [3, 1, 0],
        ][n]
      : [
          [1, 0],
          [3, 1, 0],
          [2, 1, 0],
        ][n]
  const [help, ask] = useState(false)
  const [step, advance] = useState(0)
  const [order, line] = useState<number[]>([])
  const [lead, choose] = useState(-1)
  const [ride, send] = useState(-1)
  const [depart, wave] = useState(false)
  const { busy, run } = useDelay()
  const count = 3 + n
  const remaining = count - order.length
  const goal = goals[step] ?? 0
  const done = step === goals.length
  useStageHint(done ? 'duck-lead' : undefined)
  const ducks = seq(count)
  const top = ducks.filter((d) => !order.includes(d))
  const extras = top.slice(0, Math.max(0, remaining - goal))
  const kept = top.slice(extras.length)
  const x = (i: number) => 50 + 19.9 * (i - (count - 1) / 2)
  const bottom = (i: number) => 50 + 19.9 * (i - (order.length - 1) / 2)
  const up = order.includes(ride)
  function move(i: number) {
    if (busy) return
    ask(false)
    send(i)
    sfx(order.includes(i) ? 'squeak' : 'splash', { pitch: 0.92 + i * 0.08, vol: 0.72 })
    run(850, () => {
      sfx('bubble', { vol: 0.55, pitch: 1.05 })
      line(order.includes(i) ? order.filter((j) => j !== i) : [...order, i])
      send(-1)
    })
  }
  const train = lead < 0 ? order : [lead, ...order.filter((i) => i !== lead)]
  return (
    <Scene id="duck-drain">
      {done ? (
        <>
          <svg style={pos(50, 37, 96, 68)} viewBox="0 0 100 70" aria-hidden>
            <path d="M10 60C10 -8 90 -8 90 60" fill="none" stroke="#90eafb" strokeWidth="10" />
            {seq(17).map((i) => (
              <circle
                key={i}
                cx={50 + 40 * Math.cos((Math.PI * i) / 16)}
                cy={58 - 50 * Math.sin((Math.PI * i) / 16)}
                r={5 + (i % 3)}
                fill="#e1fcff"
                stroke="white"
                strokeWidth="2"
              />
            ))}
          </svg>
          <Pool y={60} />
          {train.map((i, j) => (
            <span
              key={i}
              className="hb-parade-hat"
              style={{
                ...pos(100 - x(j), 13 + Math.abs(j - (count - 1) / 2) * 7, 14),
                background: lead === i ? '#ffe669' : 'white',
                borderRadius: '50%',
              }}
            >
              <Art name={hats[i + n * 3]} size="83%" />
            </span>
          ))}
          {train.map((i, j) => (
            <button
              key={i}
              style={{ ...pos(100 - x(j), 52, 19.2), transition: 'left .45s' }}
              aria-label={'Lead duck ' + (i + 1)}
              aria-pressed={i === lead}
              onClick={() => {
                sfx('squeak', { pitch: 0.95 + i * 0.1, vol: 0.75 })
                choose(i)
              }}
            >
              <span
                className={depart ? 'hb-hop' : 'hb-bob'}
                style={{ width: '95%', animationDelay: 0.13 * j + 's' }}
              >
                <Duck i={i + n * 3} />
              </span>
              {i === lead && <Tick />}
              {lead < 0 && !j && <Hand />}
            </button>
          ))}
          <Dock>
            <Tile
              name="Splash parade"
              disabled={lead < 0}
              hint
              go
              act={() => {
                sfx('splash', { vol: 0.85 })
                wave(true)
                win()
              }}
            >
              <Waves />
            </Tile>
          </Dock>
        </>
      ) : (
        <>
          <div
            className="hb-card hb-count"
            role="img"
            aria-label={
              'Keep ' +
              goal +
              ', ' +
              remaining +
              ' left. ' +
              (remaining === goal
                ? 'Ready'
                : extras.length
                  ? 'Slide ' + extras.length
                  : 'Lift ' + (goal - remaining))
            }
            style={pos(50, 10, 90, 15)}
          >
            <span style={{ color: '#088b87' }}>{goal}</span>
            {goal ? (
              seq(goal).map((i) => (
                <span
                  key={i}
                  style={{ width: '10cqmin', position: 'relative' }}
                  className={i < kept.length ? 'hb-kept' : 'hb-missing'}
                >
                  {i < kept.length ? <Duck i={kept[i] + 3 * n} /> : <Duck i={0} shadow />}
                  {help && i === kept.length && (
                    <span className="hb-lift-cue" style={pos(50, 50, 100)}>
                      <Duck i={order[order.length - 1] + 3 * n} />
                    </span>
                  )}
                </span>
              ))
            ) : (
              <Bath style={{ width: '12cqmin' }} />
            )}
            {remaining === goal ? (
              <Equal style={{ width: '11cqmin' }} />
            ) : extras.length ? (
              <>
                <MoveDown strokeWidth={3} style={{ width: '10cqmin', color: '#b54a30' }} />
                {extras.map((i, j) => (
                  <span key={i} className={'hb-extra' + (help && j === 0 ? ' hb-slide-cue' : '')}>
                    <Duck i={i + n * 3} />
                  </span>
                ))}
              </>
            ) : (
              <MoveUp strokeWidth={3} style={{ width: '10cqmin', color: '#155395' }} />
            )}
            {remaining}
          </div>
          <svg viewBox="0 0 100 100" style={pos(50, 50, 100)} aria-hidden>
            {['#be6736', '#ffc847', '#47ccef'].map((stroke, i) => (
              <path
                key={i}
                d="M9 34 C9 51 86 37 86 49 S13 41 13 55 Q13 62 77 63"
                fill="none"
                stroke={stroke}
                strokeWidth={11 - i * 2.7}
                strokeLinecap="round"
              />
            ))}
          </svg>
          <Pool y={36} />
          <Pool y={70} />
          {order.map((i) => (
            <span
              key={i}
              style={{ ...pos(x(i), 33, 13, 4), border: '.7cqmin solid #d6fcff', borderRadius: '50%' }}
            />
          ))}
          {ducks.map((i) => {
            const j = order.indexOf(i)
            const needed =
              remaining > goal
                ? i === ducks.find((d) => !order.includes(d))
                : remaining < goal && i === order.at(-1)
            return (
              <button
                key={i}
                className="hb-duck"
                style={pos(j < 0 ? x(i) : bottom(j), j < 0 ? 28 : 64, 19.2)}
                aria-label={(j < 0 ? 'Slide duck ' : 'Lift duck ') + (i + 1)}
                aria-disabled={busy}
                onClick={() => move(i)}
              >
                {ride !== i && <Duck i={i + 3 * n} />}
                {needed && !busy && <Hand later={!help} />}
              </button>
            )
          })}
          {busy && (
            <span
              className={up ? 'hb-up' : 'hb-slide'}
              style={
                {
                  ...pos(up ? bottom(order.indexOf(ride)) : x(ride), up ? 64 : 28, 19),
                  '--hb-end': (up ? x(ride) : 50 + (19.9 * order.length) / 2) + '%',
                } as CSSProperties
              }
            >
              <Duck i={ride + 3 * n} />
            </span>
          )}
          <Dock>
            {remaining === goal ? (
              <Tile go name="Open gate" disabled={busy} hint act={() => advance(step + 1)} />
            ) : (
              <Tile name="Show me a duck" act={() => ask(true)} disabled={busy}>
                <CircleHelp />
              </Tile>
            )}
          </Dock>
        </>
      )}
    </Scene>
  )
}
