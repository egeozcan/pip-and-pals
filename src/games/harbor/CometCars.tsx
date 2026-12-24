import { useRef, useState, type PointerEvent } from 'react'
import { Undo2, Flag, ChevronRight } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { Scene, Tile, Dock, Hand, pos, seq, dyes, useDelay, point, type Point } from './shared'
type Race = { digit: number; road: number[]; team: number[] }
const tracks: Record<number, number[][]> = {
  1: [
    [31, 29],
    [51, 11],
    [51, 30],
    [51, 50],
    [51, 70],
    [51, 90],
  ],
  2: [
    [23, 34],
    [32, 17],
    [50, 11],
    [67, 17],
    [76, 32],
    [68, 47],
    [52, 60],
    [37, 73],
    [21, 89],
    [41, 89],
    [61, 89],
    [81, 89],
  ],
  3: [
    [24, 26],
    [37, 13],
    [57, 12],
    [72, 23],
    [70, 39],
    [51, 49],
    [70, 55],
    [78, 70],
    [68, 85],
    [51, 90],
    [32, 86],
    [23, 76],
  ],
  5: [
    [76, 12],
    [54, 12],
    [32, 12],
    [29, 30],
    [26, 48],
    [47, 42],
    [68, 46],
    [77, 61],
    [73, 80],
    [55, 90],
    [36, 88],
    [22, 76],
  ],
}
function Car({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden>
      <g fill="#382e50" stroke="#382e50" strokeWidth="2">
        {[-1, 1].map((s) => (
          <g key={s}>
            {[17, 43].map((x) => (
              <rect key={x} x={x - 7} y={26 + 15 * s} width="14" height="9" rx="3" />
            ))}
          </g>
        ))}
        <path d="M7 16Q24 10 46 20Q65 30 46 40Q24 50 7 44Z" fill={dyes[i]} />
        <path d="M7 20V40" stroke="#fff4c2" strokeWidth="6" />
        <ellipse cx="30" cy="30" rx="12" ry="12" fill="#202c51" />
        <path d="M29 22L37 30L29 38" stroke="#bceff9" strokeWidth="4" strokeLinecap="round" fill="none" />
        <circle cx="49" cy="30" r="3" fill="white" stroke="none" />
      </g>
    </svg>
  )
}
function Road({ race, drive = false }: { race: Race; drive?: boolean }) {
  const points = tracks[race.digit]
  const path = 'M' + points.join(' L')
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      <path
        d={path}
        fill="none"
        stroke="#323366"
        strokeWidth="18"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d={path} fill="none" stroke="#fef2c0" strokeWidth="3" strokeDasharray="5 5" />
      {race.road.map((t, i) => (
        <g key={i}>
          <path
            d={'M' + points[i] + 'L' + points[i + 1]}
            stroke={t ? '#ff8b59' : '#48e2dd'}
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d={'M' + points[i] + 'L' + points[i + 1]}
            stroke="#fff"
            strokeWidth={t ? 2 : 3.5}
            strokeDasharray={t ? '' : '1 6'}
            strokeLinecap="round"
          />
        </g>
      ))}
      {drive &&
        race.team.map((c, i) => (
          <g key={i} opacity="0">
            <animate
              attributeName="opacity"
              values="0;1;1;0"
              keyTimes="0;.04;.94;1"
              begin={i * 0.17 + 's'}
              dur="1.52s"
            />
            <animateMotion path={path} begin={i * 0.17 + 's'} dur="1.52s" rotate="auto" fill="freeze" />
            <g transform="translate(-14 -14) scale(.28)">
              <Car i={c} />
            </g>
          </g>
        ))}
    </svg>
  )
}
export function CometCars({ round, win }: GameProps) {
  const n = round % 3
  const [saved, park] = useState<Race[]>([])
  const [road, pave] = useState<number[]>([])
  const [team, add] = useState<number[]>([])
  const [tire, swap] = useState(0)
  const [selected, choose] = useState(-1)
  const { busy, run } = useDelay()
  const drag = useRef<Point | null>(null)
  const final = saved.length === 2
  const digit = [
    [1, 2],
    [2, 3],
    [3, 5],
  ][n][saved.length]
  const race = final ? saved[Math.max(0, selected)] : { road, team, digit }
  const points = tracks[race.digit]
  const ready = race.road.length === points.length - 1
  const [x, y] = points[race.road.length]
  function step() {
    pave((old) => (old.length < points.length - 1 ? [...old, tire] : old))
  }
  function trace(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || ready || e.button > 0) return
    const p = point(e)
    if (e.type === 'pointerdown') {
      drag.current = p
      e.currentTarget.setPointerCapture(e.pointerId)
      step()
    } else if (
      drag.current &&
      e.currentTarget.hasPointerCapture(e.pointerId) &&
      Math.hypot(p.x - x, p.y - y) < 23 &&
      Math.hypot(p.x - drag.current.x, p.y - drag.current.y) > 6
    ) {
      drag.current = p
      step()
    }
  }
  function raceNow(i: number) {
    if (busy) return
    if (final) choose(i)
    run(2270, () => {
      if (!final) {
        park([...saved, race])
        pave([])
        add([])
      }
    })
  }
  return (
    <Scene id="comet-cars">
      <Art name="alien" className="hb-bob" style={pos(12, 13, 19)} />
      <button
        aria-label="Build road"
        className="hb-pad"
        disabled={ready}
        style={pos(50, 32, 58)}
        onPointerDown={trace}
        onPointerMove={trace}
        onPointerCancel={() => (drag.current = null)}
        onPointerUp={() => (drag.current = null)}
        onClick={(e) => {
          if (!e.detail) step()
        }}
      >
        <Road
          key={String(busy)}
          race={race}
          drive={busy && !matchMedia('(prefers-reduced-motion: reduce)').matches}
        />
        {ready ? (
          <Art name="chequered-flag" style={pos(x + 5, y - 7, 24)} />
        ) : (
          <span style={pos(x, y, 22)}>
            <span className="aim-cursor hb-aim" style={pos(50, 50, 100)}>
              <ChevronRight />
            </span>
            <Hand later={!!road.length} />
          </span>
        )}
      </button>
      {ready && (
        <span className="hb-card" style={pos(50, 69, 88, 15)}>
          {seq(race.digit).map((i) => (
            <span
              key={i}
              style={{
                width: '14cqmin',
                height: '12cqmin',
                position: 'relative',
                border: i >= race.team.length ? '.7cqmin dashed #b88767' : '',
                borderRadius: '3cqmin',
              }}
            >
              {i < race.team.length && (
                <>
                  <Car i={race.team[i]} />
                  <i style={{ ...pos(50, 91, 20, 23), background: '#149b85', borderRadius: '50%' }} />
                </>
              )}
            </span>
          ))}
        </span>
      )}
      <Dock>
        {final ? (
          <>
            {saved.map((r, i) => (
              <Tile
                key={i}
                name={'Replay road ' + (i + 1)}
                selected={selected === i}
                act={() => raceNow(i)}
                disabled={busy}
                hint={selected < 0 && !i}
              >
                <Road race={r} />
              </Tile>
            ))}
            <Tile go name="Raise trophy" disabled={busy || selected < 0} hint act={win}>
              <Art name="trophy" />
            </Tile>
          </>
        ) : !ready ? (
          <>
            {[0, 1].map((i) => (
              <Tile key={i} name={'Tires ' + (i + 1)} selected={tire === i} act={() => swap(i)}>
                <svg viewBox="0 0 40 40">
                  <path
                    d="M6 32L34 8"
                    stroke={i ? '#fb7235' : '#1dbabe'}
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  <path d="M6 32L34 8" stroke="white" strokeDasharray={i ? '' : '3 5'} strokeWidth="3" />
                </svg>
              </Tile>
            ))}
            <Tile name="Lift road" act={() => pave(road.slice(0, -1))} disabled={!road.length}>
              <Undo2 />
            </Tile>
          </>
        ) : (
          <>
            <Tile
              name="Undo car"
              act={() => (team.length ? add(team.slice(0, -1)) : pave(road.slice(0, -1)))}
              disabled={busy}
            >
              <Undo2 />
            </Tile>
            {seq(3).map((i) => (
              <Tile
                key={i}
                name={'Car ' + (i + 1)}
                act={() => add([...team, n + i])}
                disabled={team.length === digit || busy}
                hint={!i}
              >
                <Car i={n + i} />
              </Tile>
            ))}
            <Tile go name="Race" act={() => raceNow(0)} disabled={busy || team.length !== digit} hint>
              <Flag />
            </Tile>
          </>
        )}
      </Dock>
    </Scene>
  )
}
