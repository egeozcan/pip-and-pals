import { useRef, useState, type PointerEvent } from 'react'
import { Undo2, Flag, ArrowLeftRight, ChevronRight } from 'lucide-react'
import { Art, type GameProps, useStageHint } from '../../kit'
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
function Road({
  race,
  drive = false,
  reverse = false,
  parked = false,
}: {
  race: Race
  drive?: boolean
  reverse?: boolean
  parked?: boolean
}) {
  const points = tracks[race.digit]
  const path = 'M' + points.join(' L')
  const route = reverse ? [...points].reverse() : points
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
            <animateMotion
              path={'M' + route.join(' L')}
              begin={i * 0.17 + 's'}
              dur="1.52s"
              rotate="auto"
              fill="freeze"
            />
            <g transform="translate(-14 -14) scale(.28)">
              <Car i={c} />
            </g>
          </g>
        ))}
      {parked &&
        race.team.map((c, i) => {
          const index = Math.floor(((race.team.length - i - 0.5) * (route.length - 1)) / race.team.length)
          const [x, y] = route[index]
          const [u, v] = route[index + 1]
          const angle = (Math.atan2(v - y, u - x) * 180) / Math.PI
          return (
            <g
              key={i}
              className="hb-parked"
              transform={`translate(${x} ${y}) rotate(${angle}) translate(-12 -12) scale(.24)`}
            >
              <Car i={c} />
            </g>
          )
        })}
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
  const [reverse, turn] = useState(false)
  const [outside, cue] = useState(false)
  const { busy, run } = useDelay()
  const drag = useRef<{ from: Point; tracing: boolean } | null>(null)
  const final = saved.length === 2
  const digit =
    round < 3
      ? [
          [1, 2],
          [2, 3],
          [3, 5],
        ][n][saved.length]
      : [
          [2, 1],
          [3, 2],
          [5, 3],
        ][n][saved.length]
  const race = final ? saved[Math.max(0, selected)] : { road, team, digit }
  const points = tracks[race.digit]
  const ready = race.road.length === points.length - 1
  useStageHint(final ? 'comet-replay' : ready ? 'comet-team' : undefined)
  const still = busy && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [x, y] = points[reverse ? 0 : race.road.length]
  function step() {
    cue(false)
    pave((old) => (old.length < points.length - 1 ? [...old, tire] : old))
  }
  function trace(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || ready || e.button > 0) return
    const p = point(e)
    if (e.type === 'pointerdown') {
      drag.current = { from: p, tracing: false }
      e.currentTarget.setPointerCapture(e.pointerId)
      return
    }
    if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const { from, tracing } = drag.current
    const dx = p.x - from.x,
      dy = p.y - from.y
    const released = e.type === 'pointerup'
    if (released) drag.current = null
    // Wait for release to distinguish a generous tap from continuous tracing.
    if (!tracing && Math.hypot(dx, dy) < 5) {
      if (released) {
        const [u, v] = points[road.length + 1]
        if (Math.min(Math.hypot(p.x - x, p.y - y), Math.hypot(p.x - u, p.y - v)) < 30) step()
        else cue(true)
      }
      return
    }
    if (!released) drag.current = { from: p, tracing: true }
    if (!dx && !dy) return
    cue(false)
    // Intersect this stroke with the next endpoints in travel order. A quick
    // sweep can cross several straight sections, but cannot skip a corner.
    pave((old) => {
      let end = old.length
      let last = 0
      while (end + 1 < points.length) {
        const [u, v] = points[end + 1]
        const t = Math.min(1, ((u - from.x) * dx + (v - from.y) * dy) / (dx * dx + dy * dy))
        if (t < last || Math.hypot(from.x + t * dx - u, from.y + t * dy - v) > 8) break
        last = t
        end++
      }
      return end === old.length ? old : [...old, ...Array<number>(end - old.length).fill(tire)]
    })
  }
  function raceNow(i: number) {
    if (busy) return
    if (final) choose(i)
    run(
      2270,
      () => {
        if (!final) {
          park([...saved, race])
          pave([])
          add([])
        }
      },
      850,
    )
  }
  return (
    <Scene id="comet-cars">
      <span className="hb-sr" role="status" aria-atomic="true">
        {'Number ' +
          race.digit +
          '. ' +
          race.road.length +
          ' of ' +
          (points.length - 1) +
          ' sections paved. ' +
          race.team.length +
          ' of ' +
          race.digit +
          ' cars.' +
          (outside ? ' Follow the arrow or tap Lay a section.' : '') +
          (still ? ' Team at the finish!' : '')}
      </span>
      <Art name="alien" className="hb-bob" style={pos(12, 13, 19)} />
      <span className="hb-card hb-count" style={pos(88, 14, 17, 18)}>
        {race.digit}
      </span>
      {seq(race.digit).map((i) => (
        <span key={i} style={pos(88, 29 + i * 7.6, 8, 7)}>
          {i < race.team.length ? (
            <Car i={race.team[i]} />
          ) : (
            <span className="hb-car-slot" style={pos(50, 50, 72, 81)} />
          )}
        </span>
      ))}
      <button
        aria-label="Build road"
        data-drag
        aria-disabled={busy}
        className="hb-pad"
        disabled={ready}
        style={pos(50, 32, 58)}
        onPointerDown={trace}
        onPointerMove={trace}
        onPointerCancel={() => (drag.current = null)}
        onPointerUp={trace}
        onClick={(e) => {
          if (!e.detail) step()
        }}
      >
        <Road
          key={String(busy)}
          race={race}
          reverse={reverse}
          parked={(final && !busy) || still}
          drive={busy && !still}
        />
        {ready ? (
          <Art name="chequered-flag" style={pos(x + 5, y - 7, 24)} />
        ) : (
          <span style={pos(x, y, 22)} className={outside ? 'hb-follow' : ''}>
            <span
              className="hb-next-paver"
              style={{
                ...pos(50, 50, 100),
                background: tire ? '#ff8b59' : '#48e2dd',
                rotate: Math.atan2(points[road.length + 1][1] - y, points[road.length + 1][0] - x) + 'rad',
              }}
            >
              <ChevronRight />
            </span>
            {!outside && <Hand later={!!road.length} />}
          </span>
        )}
      </button>
      {still && (
        <span className="hb-finish-team hb-card" style={pos(50, 69, 92, 16)}>
          {race.team.map((c, i) => (
            <span key={i} style={{ width: '13cqmin' }}>
              <Car i={c} />
            </span>
          ))}
          <Art name="chequered-flag" size="14cqmin" />
        </span>
      )}
      {ready && !still && (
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
            <Tile name="Reverse race" act={() => turn(!reverse)} selected={reverse} disabled={busy}>
              <ArrowLeftRight />
            </Tile>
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
            <Tile name="Lay a section" act={step} hint={outside}>
              <ChevronRight />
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
                invite={team.length > 0 && team.length < digit}
                later={team.length > 0}
                hint={i === team.length % 3}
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
