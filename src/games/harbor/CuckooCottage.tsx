import { useState } from 'react'
import { RotateCw, RotateCcw, AudioLines } from 'lucide-react'
import { Art, type GameProps, note, playScale, sfx, useStageHint } from '../../kit'
import { Scene, Tile, Dock, Hand, Tick, Face, pos, seq, dyes, useDelay } from './shared'
const orders = [
  [1, 3, 2],
  [2, 4, 1],
  [3, 2, 5],
]
function Chick({ hue, left = hue, right = hue }: { hue: number; left?: number; right?: number }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden className="hb-pop">
      <g strokeWidth="2" stroke="#674059" strokeLinejoin="round">
        <path d="M25 14Q13 -1 28 8Q39 -3 35 13" fill={dyes[hue]} />
        <rect x="10" y="12" width="40" height="41" rx="18" fill={dyes[hue]} />
        {[left, right].map((c, i) => (
          <g key={i} transform={i ? 'translate(60) scale(-1 1)' : ''}>
            <path d={c % 2 ? 'M14 31Q6 28 2 17Q-1 48 16 42Z' : 'M14 31C-4 24 1 49 15 43Z'} fill={dyes[c]} />
            <path d="M20 50l-5 5h10" stroke="#cf752b" strokeLinecap="round" />
          </g>
        ))}
        <ellipse cx="30" cy="43" rx="12" ry="7" stroke="none" fill="#fff1d2" />
        {hue % 2 ? (
          <path d="M23 41h14m-12 4h10" />
        ) : (
          <>
            <circle cx="26" cy="43" r="1.8" />
            <circle cx="34" cy="43" r="1.8" />
          </>
        )}
      </g>
      <Face x={30} y={26} s={0.88} />
      <path d="M24 28H36L30 35Z" fill="#ffb61d" stroke="#95442e" strokeWidth="1.3" />
    </svg>
  )
}
function Dial({ hour, goal }: { hour: number; goal: number }) {
  return (
    <svg viewBox="-50 -50 100 100" className="hb-shade" aria-hidden>
      <circle r="47" fill="#ffda86" stroke="#924129" strokeWidth="5" />
      <circle r="42" stroke="#cf7f31" strokeWidth="2" fill="#fff9df" />
      <circle
        r="8"
        cx={Math.sin((goal * Math.PI) / 6) * 34}
        cy={-Math.cos((goal * Math.PI) / 6) * 34}
        stroke="#008284"
        strokeDasharray={goal === hour ? undefined : '3 3'}
        strokeWidth="2"
        fill={goal === hour ? '#93ffc4' : '#fff3a0'}
      />
      {seq(hour).map((i) => (
        <ellipse
          key={i}
          rx="2.7"
          ry="3.5"
          cx={Math.sin(((i + 1) * Math.PI) / 6) * 21}
          cy={-Math.cos(((i + 1) * Math.PI) / 6) * 21}
          fill={i < goal ? '#ffb921' : '#df6870'}
          stroke="#a2672a"
        />
      ))}
      {seq(12).map((i) => (
        <text
          key={i}
          y={4 - Math.cos((i * Math.PI) / 6) * 34}
          x={Math.sin((i * Math.PI) / 6) * 34}
          textAnchor="middle"
          fontSize="13"
          fill={i === hour ? '#cf3850' : '#433557'}
        >
          {i || 12}
        </text>
      ))}
      <path d="M0 0V-26" stroke="#493758" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M0 0V-15H-4L0 -23L4 -15H0"
        fill="#f36563"
        stroke="#c53d48"
        strokeWidth="4"
        strokeLinejoin="round"
        style={{ transform: 'rotate(' + hour * 30 + 'deg)', transition: 'transform .43s' }}
      />
      <circle r="4" fill="#f9ba32" stroke="#974525" />
    </svg>
  )
}
export function CuckooCottage({ round, win }: GameProps) {
  const n = round % 3
  const goals =
    round < 3
      ? orders[n]
      : [
          [4, 1, 3],
          [3, 5, 1],
          [5, 1, 4],
        ][n]
  const [hour, turn] = useState(0)
  const [out, hatch] = useState(false)
  const [families, keep] = useState<number[]>([])
  const [hue, dye] = useState(-1)
  const [open, toggle] = useState<number[]>([])
  const [miss, mistake] = useState(0)
  const { busy, run } = useDelay()
  const stage = families.length
  useStageHint(stage === 3 ? 'clock-doors' : undefined)
  const goal = goals[stage]
  const palette = [0, 1].map((i) => (stage * 2 + i + n * 2) % 6)
  const active = seq(3).filter((i) => open.includes(i))
  // Recompute in door order so closing a family removes only its own beads.
  const beads = active.flatMap((i) => seq(goals[i]).map(() => families[i]))
  return (
    <Scene id="cuckoo-cottage">
      <span role="status" aria-atomic="true" className="hb-sr">
        {stage === 3
          ? active.length +
            (active.length === 1 ? ' family out, ' : ' families out, ') +
            beads.length +
            (busy ? ' chicks chirp together!' : beads.length === 1 ? ' chick.' : ' chicks.')
          : out
            ? 'Family ' + (stage + 1) + ' has ' + goal + (goal === 1 ? ' chick.' : ' chicks.')
            : hour + (hour === 1 ? ' egg.' : ' eggs.') + ' Match ' + goal + ' to hatch.'}
      </span>
      <div className="hb-cottage" style={pos(50, 42, 90, 70)} />
      {stage === 3 ? (
        <>
          {goals.map((v, i) => (
            <button
              key={i}
              aria-label={'Door ' + (i + 1) + ', ' + v + (v === 1 ? ' chick' : ' chicks')}
              className="hb-card"
              disabled={busy}
              aria-pressed={open.includes(i)}
              style={pos(20 + 30 * i, 20, 27, 23)}
              onClick={() => {
                const opening = !open.includes(i)
                if (opening) {
                  note(['C5', 'E5', 'G5'][i], { type: 'bell', vol: 0.45 })
                  sfx('squeak', { pitch: 0.95 + i * 0.14, vol: 0.6 })
                } else {
                  sfx('click', { vol: 0.55 })
                }
                toggle(opening ? [...open, i] : open.filter((j) => j !== i))
              }}
            >
              {busy && open.includes(i) && (
                <span className="hb-chirp" style={pos(50, -18, 47, 38)}>
                  <AudioLines strokeWidth={3} />
                </span>
              )}
              {seq(v).map((j) => (
                <span
                  key={j}
                  className={busy && open.includes(i) ? 'hb-chick-call' : ''}
                  style={pos(
                    50 + 31 * ((j % 3) - (Math.min(v - j + (j % 3), 3) - 1) / 2),
                    v <= 3 ? 50 : j < 3 ? 27 : 73,
                    34,
                    41,
                  )}
                >
                  {open.includes(i) ? (
                    <Chick hue={families[i]} />
                  ) : (
                    <span
                      style={{
                        ...pos(50, 50, 78),
                        background: dyes[families[i]],
                        borderRadius: '50%',
                        border: '.7cqmin solid #905636',
                      }}
                    />
                  )}
                </span>
              ))}
              {active.length < 2 && seq(3).find((k) => !active.includes(k)) === i && <Hand />}
            </button>
          ))}
          <span style={{ ...pos(50, 47, 10, 34 + beads.length * 0.65), background: '#ffbd39' }} />
          <span className="hb-card" aria-disabled={busy} style={pos(50, 45, 56, 22)}>
            {seq(10).map((i) => (
              <span
                key={i}
                style={{
                  ...pos(14 + (i % 5) * 18, i < 5 ? 28 : 72, 14, 36),
                  borderRadius: '50%',
                  border: '.6cqmin solid #97503d',
                  background: i < beads.length ? dyes[beads[i]] : '#e0d3bd',
                }}
              >
                {beads[i] % 2 === 1 && <span style={{ ...pos(50, 50, 85, 23), background: 'white' }} />}
              </span>
            ))}
          </span>
          <span
            className="hb-card hb-count hb-bob"
            style={{ ...pos(50, 63 + beads.length * 0.37, 21), borderRadius: '50%', background: '#ffca41' }}
          >
            {beads.length}
          </span>
          {active.length >= 2 && (
            <span style={pos(79, 65, 21)}>
              <Chick hue={1} left={families[active[0]]} right={families[active[1]]} />
              <span
                style={{ ...pos(50, 90, 89, 32), background: '#fff4c2', borderRadius: '0 0 9cqmin 9cqmin' }}
              />
            </span>
          )}
          <Dock>
            <Tile
              name="Ring bell"
              disabled={active.length < 2 || busy}
              hint
              go
              act={() => run(1100, win, 650)}
            >
              <Art name="bell" className={busy ? 'hb-ring' : ''} />
            </Tile>
          </Dock>
        </>
      ) : (
        <>
          <button
            className="hb-card"
            aria-label={'Hatch ' + goal}
            disabled={out}
            style={pos(50, 18, 77, 24)}
            onClick={() => {
              if (hour === goal) {
                sfx('toot', { vol: 0.72 })
                hatch(true)
              } else {
                sfx('boing', { vol: 0.5, pitch: 0.88 })
                mistake(miss + 1)
              }
            }}
          >
            {seq(Math.max(goal, hour)).map((i) => (
              <span key={i} style={{ height: '15cqmin', width: '14cqmin', position: 'relative' }}>
                {out ? (
                  <Chick hue={hue < 0 ? palette[0] : hue} />
                ) : (
                  <span
                    style={{
                      ...pos(50, 50, 77, 88),
                      borderRadius: '55% 55% 52% 52% / 65% 65% 38% 38%',
                      border:
                        '.9cqmin ' +
                        (i >= goal ? 'solid #d63149' : i < hour ? 'solid #a2672a' : 'dashed #86422d'),
                      background:
                        i < hour
                          ? 'radial-gradient(#9b5b28 14%,transparent 17%) 0 0/4cqmin 4cqmin #ffc658'
                          : '#e0dbcc',
                    }}
                  />
                )}
              </span>
            ))}
            {hour === goal && !out && (
              <>
                <Tick />
                <Hand />
              </>
            )}
          </button>
          {[-1, 1].map((d) => (
            <span
              key={d}
              className="hb-shutter"
              style={{ ...pos(50 + d * (out ? 42 : 36), 18, 7, 23), rotate: (out ? d * 11 : 0) + 'deg' }}
            />
          ))}
          <span
            key={miss}
            className={miss ? 'hb-shake' : ''}
            style={pos(50, 54, 46)}
            role="img"
            aria-label={'Hour ' + (hour || 12)}
          >
            <Dial hour={hour} goal={goal} />
          </span>
          {families.map((color, i) => (
            <span key={i} className="hb-card hb-family" style={pos(16, 40 + i * 22, 18, 19)}>
              <Chick hue={color} />
              <span className="hb-family-size" style={pos(92, 83, 49)}>
                {goals[i]}
              </span>
            </span>
          ))}
          {!out && (
            <button
              aria-label="Turn clock"
              style={pos(50, 54, 46)}
              disabled={hour === 5}
              onClick={() => {
                playScale(hour, 'bell', 0.42)
                sfx('click', { vol: 0.5 })
                turn(hour + 1)
              }}
            />
          )}
          <Dock>
            {out ? (
              <>
                {palette.map((v, i) => (
                  <Tile
                    key={i}
                    name={'Feathers ' + (i + 1)}
                    selected={hue === v}
                    invite={hue < 0}
                    hint={i === (stage + round) % 2 && hue < 0}
                    later
                    act={() => dye(v)}
                  >
                    <Chick hue={v} />
                  </Tile>
                ))}
                <Tile
                  go
                  name="Tuck in"
                  disabled={hue < 0}
                  hint
                  act={() => {
                    keep([...families, hue])
                    hatch(false)
                    dye(-1)
                    mistake(0)
                  }}
                />
              </>
            ) : (
              <>
                <Tile
                  name="Rewind"
                  disabled={hour === 0}
                  act={() => turn(hour - 1)}
                  hint={hour > goal}
                  later={!!stage && !miss}
                >
                  <RotateCcw />
                </Tile>
                <Tile
                  name="Wind"
                  disabled={hour === 5}
                  act={() => turn(hour + 1)}
                  hint={hour < goal}
                  later={!!stage && !miss}
                >
                  <RotateCw />
                </Tile>
              </>
            )}
          </Dock>
        </>
      )}
    </Scene>
  )
}
