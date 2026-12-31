import { useState } from 'react'
import { Art, type GameProps, note, sfx, useStageHint } from '../../kit'
import {
  At,
  B,
  Eyes,
  Finish,
  Piece,
  Spark,
  Stage,
  Svg,
  Tick,
  Undo,
  flip,
  ink,
  midway,
  palette,
  seq,
  useSteps,
} from './shared'

const charms = [
  ['red-heart', 'star', 'blossom', 'fish', 'butterfly'],
  ['cherries', 'sun', 'snowflake', 'cookie', 'dolphin'],
  ['mushroom', 'kite', 'crown', 'honeybee', 'rainbow'],
]
// -1 means awake. A sleeping owl remembers which charm its quilt carries.
const floors = [
  [
    [-1, -1],
    [-1, 1, -1],
  ],
  [
    [1, -1, 3],
    [-1, 0, -1, 4],
  ],
  [
    [2, -1, -1, 3],
    [1, -1, 4, 0],
  ],
]

function pull(owls: number[], j: number) {
  return owls.map((v, i) => (i === j || i === j - 1 ? (v < 0 ? j : -1) : v))
}
// The pulls commute as light switches. A shortest solution uses each at most once.
function hint(owls: number[]) {
  if (owls.every((v) => v >= 0)) return undefined
  let best: number[] = []
  for (let mask = 1; mask < 2 ** (owls.length + 1); mask++) {
    const path = seq(owls.length + 1).filter((j) => mask & (1 << j))
    if ((!best.length || path.length < best.length) && path.reduce(pull, owls).every((v) => v >= 0))
      best = path
  }
  return best[0]
}

function Owl({ n, asleep }: { n: number; asleep: boolean }) {
  const fur = ['#f39b42', '#ac91f9', '#70c5e0', '#ea7479'][n % 4]
  return (
    <Svg>
      <path
        d="M13 44Q1 13 12 11L33 23Q50 18 67 23L88 11Q99 13 87 44Q103 96 53 97Q-4 96 13 44"
        fill={fur}
        stroke={ink}
        strokeWidth="3"
      />
      {[false, true].map((s) => (
        <g key={String(s)} transform={s ? flip : ''}>
          <path d="M14 19l17 11-11 7z" fill="#ffc5b0" />
          <circle cx="32" cy="50" r="21.4" fill="#fff3cd" />
          <path d="M30 33q-11 2-13 14" fill="none" stroke="white" strokeWidth="3" />
          <path d="M8 66Q4 89 20 90L26 72" fill={fur} stroke={ink} strokeWidth="3" />
          {!asleep && <ellipse cx="32" cy="51" rx="14" ry="15" fill="#6d4624" />}
        </g>
      ))}
      <Eyes y={51} gap={asleep ? 18 : 12} k={asleep ? 1 : 1.5} sleep={asleep} />
      <path d="M41 59Q50 51 59 59L50 71Z" fill="#ffb01d" stroke="#b65c23" strokeWidth="2" />
      <path d="M36 78l6 5 5-5m6 0 5 5 6-5" stroke="#fff5ce" strokeWidth="4" fill="none" />
    </Svg>
  )
}
function Window({ v, n, r, small = false }: { v: number; n: number; r: number; small?: boolean }) {
  return (
    <>
      <At c={'gr-arched ' + (v < 0 ? 'gr-lit' : '')} x={50} y={50} w={100} h={100}>
        <At x={50} y={small ? 49 : 55} w={93} h={small ? 90 : 77} key={v} c="gr-pop">
          <Owl n={n} asleep={v >= 0} />
        </At>
        {!small && (
          <Piece
            name={v < 0 ? 'sun' : 'crescent-moon'}
            x={50}
            y={14}
            w={33}
            h={22}
            c={v < 0 ? 'gr-bedtime' : ''}
          />
        )}
        {v >= 0 && (
          <At x={50} y={84} w={100} h={37} c="gr-comfort" style={{ backgroundColor: palette[(v + r) % 6] }}>
            <Piece name={charms[r][v]} x={50} y={50} w={45} h={95} />
          </At>
        )}
      </At>
    </>
  )
}
export function OwlInn({ round, win }: GameProps) {
  const r = round % 3
  const remix = Math.floor(round / 3)
  // Every new layout is reachable by pulling a real cord. Never start with a solved floor.
  const start = (floor: number) => {
    const rooms = floors[r][floor]
    if (!remix) return rooms
    const changed = pull(rooms, (remix - 1 + floor) % (rooms.length + 1))
    return changed.some((v) => v < 0) ? changed : pull(rooms, 0)
  }
  const { value: owls, add, undo, reset } = useSteps(start(0))
  const [book, save] = useState<number[][]>([])
  useStageHint(book.length === 2 ? 'owl-dreams' : undefined)
  const [dream, visit] = useState<[number, number]>()
  const [stars, collect] = useState<string[]>([])
  const [trace, show] = useState(-1)
  const n = owls.length,
    dx = 80 / n
  const move = hint(owls)
  const x = (i: number) => midway(i, n, dx)
  const shut = move === undefined
  const art = charms[r]
  if (book.length === 2) {
    const [f, i] = dream || [0, 0]
    const charm = art[book[f][i]]
    return (
      <Stage id="owl-inn">
        <At x={50} y={70} w={91} h={57} c="gr-wood" />
        <At x={50} y={40} w={98} h={6} c="gr-eave" />
        <At x={50} y={70} w={96} h={4} c="gr-eave" />
        {stars.map((id, k) => (
          <Piece
            name="star"
            key={id}
            x={8 + (k % 3) * 7}
            y={7 + Math.floor(k / 3) * 11}
            w={8}
            h={9}
            c="gr-pop gr-dream-star"
          />
        ))}
        {book.map((floor, j) =>
          floor.map((v, k) => (
            <B
              bare
              x={midway(k, floor.length, 83 / floor.length)}
              y={55 + 29 * j}
              w={80 / floor.length}
              h={24}
              key={j + '-' + k}
              label={'Dream ' + (j + 1) + ' room ' + (k + 1) + ' ' + art[v]}
              act={() => {
                note(['C5', 'E5', 'G5', 'A5', 'C6'][(j * 3 + k) % 5], { type: 'bell', vol: 0.38 })
                visit([j, k])
                const id = j + '-' + k
                if (!stars.includes(id)) collect([...stars, id])
              }}
              hand={!dream && !j && !k}
            >
              <Window v={v} n={k + r + j} r={r} small />
              {stars.includes(j + '-' + k) && <Piece name="star" x={80} y={15} w={33} h={30} />}
            </B>
          )),
        )}
        <At x={50} y={20} w={46} h={35} c="gr-bob">
          <Piece x={50} y={68} w={100} name="cloud" />
          {dream ? (
            <At x={50} y={49} w={64} h={80} key={f + ':' + i} c="gr-pop">
              <Owl n={r + f + i} asleep={false} />
              {seq(3).map((k) => (
                <Piece key={k} name={charm} x={-15 + k * 65} y={k === 1 ? 7 : 53} w={42} c="gr-jump" />
              ))}
              <Spark />
            </At>
          ) : (
            <Piece x={50} y={36} name="crescent-moon" w={57} />
          )}
        </At>
        {dream && (
          <Finish y={17} win={win} later={stars.length < book.flat().length}>
            <Art name="crescent-moon" />
          </Finish>
        )}
      </Stage>
    )
  }
  return (
    <Stage id="owl-inn">
      <At x={50} y={32} w={93} h={47} c="gr-wood" />
      <At x={50} y={10} w={98} h={6} c="gr-eave" />
      <At x={50} y={53} w={97} h={5} c="gr-eave" />
      <At x={50} y={50} w={100}>
        <Svg stretch>
          {owls.map((v, i) =>
            [i, i + 1].map((j) => (
              <g key={i + ':' + j}>
                <path
                  d={'M' + x(i) + ' 49 Q' + x(i) + ' 56 ' + (10 + j * dx) + ' 62V69'}
                  stroke="#593551"
                  strokeWidth="2.4"
                  fill="none"
                />
                <path
                  d={'M' + x(i) + ' 49 Q' + x(i) + ' 56 ' + (10 + j * dx) + ' 62V69'}
                  stroke={trace === i ? '#82fffd' : v < 0 ? '#fff696' : '#f6c59e'}
                  strokeWidth={trace === i ? 1.6 : 1}
                  fill="none"
                />
              </g>
            )),
          )}
        </Svg>
      </At>
      {owls.map((v, i) => (
        <B
          bare
          key={i}
          x={x(i)}
          y={32}
          w={dx - 1.6}
          h={37}
          label={'Room ' + (i + 1) + (v < 0 ? ' awake' : ' asleep')}
          act={() => show(trace === i ? -1 : i)}
        >
          <Window {...{ v, r }} n={i + r + book.length} />
          {trace === i && <Spark />}
        </B>
      ))}
      {seq(n + 1).map((j) => (
        <B
          key={j}
          c={'gr-charm' + (trace >= 0 && (trace === j || trace + 1 === j) ? ' gr-glow' : '')}
          x={10 + j * dx}
          y={68}
          w={17.4}
          label={
            'Pull ' +
            (j + 1) +
            ' ' +
            art[j] +
            owls
              .map((v, i) =>
                i === j || i + 1 === j ? ', ' + (v < 0 ? 'tuck in' : 'wake') + ' room ' + (i + 1) : '',
              )
              .join('')
          }
          hand={move === j}
          later={!!undo || round > 0 || book.length > 0}
          act={() => {
            const next = pull(owls, j)
            sfx('click', { pitch: 0.95 + j * 0.08, vol: 0.68 })
            if (next.every((v) => v >= 0)) sfx('hum', { vol: 0.55 })
            add(next)
            show(-1)
          }}
        >
          <Art name={art[j]} />
          {trace >= 0 &&
            (trace === j || trace + 1 === j) &&
            owls.map(
              (v, i) =>
                (i === j || i + 1 === j) && (
                  <Piece
                    key={i}
                    name={v < 0 ? 'crescent-moon' : 'sun'}
                    x={i === j ? 80 : 20}
                    y={-13}
                    w={55}
                    h={54}
                    c="gr-bubble gr-pop gr-prediction"
                  />
                ),
            )}
        </B>
      ))}
      <Undo act={undo} />
      {floors[r].map((floor, l) =>
        floor.map((v, i) => (
          <At x={midway(i, floor.length, 9)} y={84 + 9 * l} w={8.5} h={8} key={i + ':' + l} c="gr-patch">
            {book[l] && <Art name={art[book[l][i]]} />}
            {l === book.length && owls[i] >= 0 && <Art className="gr-pop" name={art[owls[i]]} />}
          </At>
        )),
      )}
      {shut && (
        <B
          x={89}
          y={88}
          go
          label="Tuck in floor"
          hand
          act={() => {
            save([...book, owls])
            reset(start(1))
            show(-1)
          }}
        >
          <Art name="crescent-moon" />
          <Tick />
        </B>
      )}
    </Stage>
  )
}
