import { useState } from 'react'
import { ArrowDownToLine, ArrowRightLeft, ArrowUpFromLine, MoveRight, Waves } from 'lucide-react'
import { Art, type GameProps, playScale, sfx, useStageHint } from '../../kit'
import { Scene, Tile, Dock, Hand, Tick, pos, seq, dyes, useDelay } from './shared'
const rails = [
  [1, 3, 2],
  [2, 1, 3],
  [3, 2, 1],
]
function Ball({ heavy }: { heavy: boolean }) {
  return (
    <svg viewBox="-20 -20 40 40" className="hb-shade" aria-hidden>
      <circle r="18" fill={heavy ? '#575072' : '#ffe395'} stroke="#fff" strokeWidth="2" />
      {heavy ? (
        <>
          {[-1, 1].map((d) => (
            <circle key={d} cx={d * 8} cy="3" r="4" fill="#afa9cf" />
          ))}
          <circle cy="-9" r="4" fill="#afa9cf" />
        </>
      ) : (
        <>
          <path d="M-10 -15Q5 -7 17 5Q-4 -1 -10 -15" fill="#16a9ce" />
          <path d="M-10 -15Q1 -2 -1 18Q-12 8 -10 -15" fill="#f35a52" />
        </>
      )}
      <ellipse cx="-8" cy="-9" rx="4" ry="3" fill="#fff9" />
    </svg>
  )
}
function Wheel({ active, i }: { active: boolean; i: number }) {
  return (
    <svg viewBox="-25 -25 50 50" className={active ? 'hb-spin' : 'hb-shade'} aria-hidden>
      {seq(5).map((j) => (
        <g key={j} transform={'rotate(' + j * 72 + ')'}>
          <path
            d="M0 0L-8 -8Q-12 -20 4 -23Q11 -15 0 0"
            fill={dyes[(i + j) % 6]}
            stroke="white"
            strokeWidth="1.5"
          />
          <path d="M0 0L-8 -8Q0 -11 4 -23" fill="#50255947" />
        </g>
      ))}
      <circle r="5" fill="#ffdb58" stroke="#984843" strokeWidth="2" />
    </svg>
  )
}
export function FountainFox({ round, win }: GameProps) {
  const n = round % 3
  const levels =
    round < 3
      ? rails[n]
      : [
          [3, 1, 2],
          [1, 2, 3],
          [2, 3, 1],
        ][n]
  const railX = (i: number) => 16 + 26 * i
  const { busy, run } = useDelay()
  const [pump, set] = useState(n === 2 ? 2 : 0)
  const [nozzle, aim] = useState(0)
  const [heavy, swap] = useState(n === 1)
  const [used, hit] = useState<(boolean | null)[]>([null, null, null])
  const [stars, light] = useState<number[]>([])
  const [mark, markLast] = useState(-1)
  const [won, launch] = useState(false)
  const height = Math.max(0, pump - Number(heavy))
  const absorbed = pump === 1 && heavy
  const [complete, showStars] = useState(false)
  useStageHint(complete ? 'fox-jets' : undefined)
  const goal = levels[nozzle]
  const hint = used[nozzle] !== null ? 3 : height > goal ? 0 : pump === 3 ? 2 : 1
  const top = (h: number) => 60 - 15 * h
  function change(p: number, h: boolean, i: number) {
    if (busy) return
    sfx('bubble', { vol: 0.62, pitch: 0.85 + p * 0.14 })
    markLast(height)
    set(p)
    swap(h)
    aim(i)
    if (p - Number(h) === levels[i] && used[i] === null) {
      playScale(used.filter((v) => v !== null).length, 'bell')
      sfx('splash', { vol: 0.72 })
      const next = used.map((v, j) => (j === i ? h : v))
      hit(next)
      if (next.every((v) => v !== null)) run(850, () => showStars(true), 500)
    }
  }
  return (
    <Scene id="fountain-fox">
      <span className="hb-sr" role="status" aria-atomic="true">
        {complete
          ? stars.length + ' sprays open.'
          : 'Wheel ' +
            (nozzle + 1) +
            ' at ' +
            goal +
            '. ' +
            (heavy ? 'Heavy' : 'Light') +
            ' ball. Lift ' +
            height +
            '. Pump ' +
            pump +
            '. ' +
            (absorbed ? 'The first pump holds up the heavy ball. ' : '') +
            used.filter((v) => v !== null).length +
            ' of 3 wheels hit.'}
      </span>
      <span
        className="hb-card"
        style={{
          ...pos(50, 70, 95, 11),
          borderRadius: '3cqmin 3cqmin 10cqmin 10cqmin',
          background: '#41cadb',
        }}
      />
      {levels.map((level, i) => {
        const x = railX(i)
        const show = complete ? stars.includes(i) : nozzle === i
        const h = complete ? level : height
        const filled = used[i] !== null
        return (
          <div key={i}>
            <span
              style={{
                ...pos(x, 39, 6, 56),
                background: 'linear-gradient(90deg,#fbd269,#ffefb5,#a9622e)',
                borderRadius: '3cqmin',
              }}
            />
            <span
              style={{
                ...pos(x, (65 + top(level)) / 2, 11, 65 - top(level)),
                background: '#7fdef36b',
                border: '.9cqmin dashed white',
                borderRadius: '5cqmin',
              }}
            />
            {seq(level).map((j) => (
              <span key={j} className="hb-depth" style={pos(x - 9, top(j) - 7, 5, 2)} />
            ))}
            <span style={pos(x, top(level), 22)}>
              <Wheel active={filled} i={i} />
              {filled && (
                <>
                  <Art name="star" style={pos(92, 9, 47)} />
                  <span style={pos(8, 9, 38)}>
                    <Ball heavy={!!used[i]} />
                  </span>
                </>
              )}
            </span>
            {show && (
              <>
                <span
                  className="hb-spray"
                  style={{
                    ...pos(x, 66, 8, 66 - top(h)),
                    translate: '-50% -100%',
                    filter: complete ? 'hue-rotate(' + stars.indexOf(i) * 112 + 'deg)' : '',
                  }}
                />
                {!complete && mark >= 0 && mark !== h && (
                  <span
                    style={{ ...pos(x, top(mark), 16, 1.3), background: '#71396f', borderRadius: '2cqmin' }}
                  />
                )}
                <span
                  className={!complete && absorbed ? 'hb-absorbed' : ''}
                  style={{ ...pos(x, top(h), 13), transition: 'top .5s' }}
                >
                  <Ball heavy={complete ? !!used[i] : heavy} />
                </span>
              </>
            )}
            {complete ? (
              <button
                className="hb-tile"
                style={pos(x, 64, 19.2)}
                aria-label={'Star ' + (i + 1)}
                aria-pressed={show}
                onClick={() => {
                  sfx('splash', { vol: 0.68, pitch: 0.96 + i * 0.12 })
                  playScale(i, 'bell', 0.4)
                  light(show ? stars.filter((v) => v !== i) : [...stars, i])
                }}
              >
                <Art name="star" />
                {show && <Tick />}
                {!stars.length && !i && <Hand />}
              </button>
            ) : (
              <>
                <button
                  aria-label={'Aim at wheel ' + (i + 1)}
                  disabled={busy}
                  style={pos(x, top(level), 22)}
                  onClick={() => change(pump, heavy, i)}
                >
                  {show && <span className="hb-aim-ring" style={pos(50, 50, 108)} />}
                </button>
                <span
                  className={show && absorbed ? 'hb-pump-pulse' : ''}
                  style={{
                    ...pos(x, 67, 16, 6),
                    background: show ? '#fed34c' : '#519199',
                    border: '.8cqmin solid white',
                    borderRadius: '4cqmin',
                  }}
                />
              </>
            )}
          </div>
        )
      })}
      <Art
        name="fox"
        className={won ? 'hb-fly' : 'hb-bob'}
        style={pos(
          stars.length ? railX(stars.at(-1)!) : 8,
          won ? 34 : stars.length ? Math.max(10, top(levels[stars.at(-1)!]) - 14) : 67,
          won ? 30 : 16,
        )}
      />
      {!complete && (
        <div className="hb-card hb-gauge" aria-disabled={busy} style={pos(93, 39, 12, 42)}>
          {seq(3).map((i) => (
            <span
              key={i}
              className={!i && absorbed ? 'hb-pump-pulse' : ''}
              style={{ ...pos(50, 80 - i * 30, 82, 24), filter: pump > i ? '' : 'grayscale(1) opacity(.32)' }}
            >
              <Art name="droplet" />
              {heavy && !i && (
                <span style={{ ...pos(50, 50, 120, 14), background: '#d83b48', rotate: '-40deg' }} />
              )}
            </span>
          ))}
        </div>
      )}
      <Dock>
        {complete ? (
          <Tile
            name="Splash Fox"
            go
            act={() => {
              launch(true)
              win()
            }}
            disabled={!stars.length}
            hint
          >
            <Waves />
          </Tile>
        ) : (
          <>
            <Tile
              name="Drain"
              hint={hint === 0}
              disabled={busy || !pump}
              act={() => change(pump - 1, heavy, nozzle)}
            >
              <ArrowDownToLine />
            </Tile>
            <Tile
              name="Pump"
              hint={hint === 1}
              disabled={busy || pump === 3}
              act={() => change(pump + 1, heavy, nozzle)}
            >
              <ArrowUpFromLine />
            </Tile>
            <Tile
              name="Change ball"
              disabled={busy}
              hint={hint === 2}
              act={() => change(pump, !heavy, nozzle)}
            >
              <span style={pos(50, 41, 71)}>
                <Ball heavy={!heavy} />
              </span>
              <span style={pos(50, 85, 58, 27)}>
                <ArrowRightLeft strokeWidth={4} />
              </span>
            </Tile>
            <Tile
              name="Next nozzle"
              disabled={busy}
              hint={hint === 3}
              act={() => change(pump, heavy, (nozzle + 1) % 3)}
            >
              <MoveRight />
            </Tile>
          </>
        )}
      </Dock>
    </Scene>
  )
}
