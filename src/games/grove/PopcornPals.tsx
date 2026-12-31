import { useState } from 'react'
import { Clapperboard, MoveDown, Tickets, MinusCircle } from 'lucide-react'
import { type GameProps, playScale, sfx, useStageHint } from '../../kit'
import {
  At,
  B,
  Eyes,
  Finish,
  Smile,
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
} from './shared'

const shows = [
  [2, 3],
  [3, 4],
  [5, 3, 4],
]
type Batch = { pair: boolean; twin: boolean }
const size = (v: Batch) => (1 + Number(v.pair)) * (1 + Number(v.twin))
function Puff({ kind, r, kernel = false }: { kind: Batch; r: number; kernel?: boolean }) {
  const color = palette[Number(kind.pair) + 2 * r]
  return (
    <Svg>
      <path
        d={
          kernel
            ? 'M14 37Q3 10 50 10T86 37L70 79Q50 96 30 79Z'
            : 'M17 37C1 5 44-10 57 16Q92-1 88 37C111 50 93 86 69 81Q49 111 27 83Q-8 71 17 37'
        }
        fill={kernel ? '#ffbf2c' : '#fff4c4'}
        stroke="#a75431"
        strokeWidth="5"
      />
      <path d="M22 30Q17 16 42 17" stroke="white" strokeWidth="10" fill="none" />
      <path
        d={kind.pair ? 'M21 43L46 64L79 36M39 36L49 45L61 33' : 'M23 52Q49 68 77 48'}
        stroke={color}
        fill="none"
        strokeWidth="11"
      />
      {kind.twin && (
        <path d="M50 19L27 6V35L50 21L73 35V6Z" fill="#ee4672" stroke="#812840" strokeWidth="3" />
      )}
    </Svg>
  )
}
function Row({ batches, n, r, pending }: { batches: Batch[]; n: number; r: number; pending?: Batch }) {
  const filled = batches.flatMap((b) => Array<Batch>(size(b)).fill(b))
  const width = Math.min(31, 96 / n)
  return (
    <>
      {seq(n).map((i) => {
        const slot = filled[i],
          v = slot || (pending && i - filled.length < size(pending) ? pending : undefined)
        const twinStart =
          v?.twin &&
          (slot ? filled.filter((b, j) => j < i && b === slot).length : i - filled.length) % 2 === 0
        return (
          <At key={i} x={midway(i, n, width)} y={50} w={width} h={97} c={slot ? 'gr-popped' : 'gr-pop-slot'}>
            {twinStart && i + 1 < n && <At c="gr-tie" x={100} y={50} w={120} h={21} />}
            {v && (
              <At x={50} y={50} w={100} h={100} style={{ opacity: slot ? 1 : 0.55 }}>
                <Puff kind={v} r={r} />
              </At>
            )}
          </At>
        )
      })}
    </>
  )
}
function Tub({ batches, n, r, pending }: { batches: Batch[]; n: number; r: number; pending?: Batch }) {
  return (
    <>
      <At
        c="gr-tub"
        x={50}
        y={67}
        w={80}
        h={68}
        style={{ backgroundColor: ['#e5404e', '#019d91', '#6036ad'][r] }}
      >
        <At x={50} y={51} w={47} h={83} c="gr-bubble">
          <Svg>
            <Eyes />
            <Smile />
          </Svg>
        </At>
      </At>
      <At x={50} y={27} w={96} h={52}>
        <Row {...{ batches, n, r, pending }} />
      </At>
    </>
  )
}
function Pig() {
  return (
    <Svg>
      {['', flip].map((t) => (
        <g key={t} transform={t}>
          <circle cx="18" cy="27" r="15" fill="#f79579" stroke="#a85645" strokeWidth="4" />
          <path d="M50 18Q15 7 6 46Q-5 94 51 92" fill="#ef9347" stroke="#7d3d37" strokeWidth="3" />
          <ellipse cx="32" cy="69" rx="26" ry="22" fill="#fff3cd" />
        </g>
      ))}
      <path d="M39 20L47 63H53L61 20" fill="#fff3cd" />
      <Eyes y={47} gap={21} />
      <ellipse cx="50" cy="56" rx="7" ry="5" fill={ink} />
      <Smile y={65} />
    </Svg>
  )
}
export function PopcornPals({ round, win }: GameProps) {
  const r = round % 3
  const [book, save] = useState<Batch[][]>([])
  const [batches, set] = useState<Batch[]>(r === 2 ? [{ pair: false, twin: false }] : [])
  const [pair, scoop] = useState(false)
  const [twin, split] = useState(r === 1)
  const [miss, bounce] = useState(false)
  const [movie, screen] = useState<number>()
  const [scene, cut] = useState(0)
  const [beat, dance] = useState(0)
  const pending = { pair, twin }
  const seats = shows[r].map((s) => 2 + ((s - 2 + Math.floor(round / 3)) % 4))
  const n = seats[book.length]
  useStageHint(n ? undefined : 'popcorn-movie')
  if (!n) {
    const chosen = movie === undefined ? undefined : book[movie]
    const first = chosen?.[scene]
    const pose = beat % 3
    return (
      <Stage id="popcorn-pals">
        <At x={50} y={34} w={93} h={61} c="gr-cinema" />
        {chosen && first ? (
          <At x={50} y={32} w={96} h={52} c="gr-pop" key={beat}>
            {seq(first.twin ? 2 : 1).map((i) => (
              <At
                key={i}
                x={midway(i, 2 - (first.twin ? 0 : 1), 42)}
                y={pose ? 58 : 51}
                w={45}
                h={85}
                c={'gr-dancer ' + ['gr-jump', 'gr-sway', 'gr-twirl'][pose]}
                style={{ rotate: (i ? -1 : 1) * [0, -13, 13][pose] + 'deg' }}
              >
                <At x={50} y={63} w={100} h={75} c="gr-star-body" />
                <At x={50} y={36} w={80} h={76}>
                  <Puff kind={first} r={r} />
                </At>
                <At x={50} y={37} w={76} h={62}>
                  <Svg>
                    <Eyes y={39} gap={23} />
                    <Smile y={56} />
                  </Svg>
                </At>
                <At x={50} y={4} w={41} h={42}>
                  <Puff kind={first} r={r} />
                </At>
                <At x={50} y={83} w={96} h={34}>
                  <Row n={seats[movie!]} batches={chosen} r={r} />
                </At>
              </At>
            ))}
            <Spark />
            {chosen.map((b, i) => (
              <At
                key={i}
                x={10 + i * 12}
                y={5}
                w={11}
                h={20}
                c={i === scene ? 'gr-bubble gr-playing' : 'gr-lamp'}
              >
                <Puff r={r} kind={b} />
              </At>
            ))}
          </At>
        ) : (
          <At x={50} y={34} w={42} h={42}>
            <Pig />
          </At>
        )}
        {book.map((b, i) => (
          <B
            bare
            key={i}
            x={midway(i, book.length, 32)}
            y={83}
            w={30}
            h={26}
            label={'Screen tub ' + (i + 1)}
            act={() => {
              const next = movie === i ? (scene + 1) % b.length : 0
              sfx('drum', { vol: 0.55, pitch: 1 + (beat % 3) * 0.1 })
              playScale(beat + i, 'marimba', 0.42)
              dance(beat + (b[next].pair ? 2 : 1))
              cut(next)
              screen(i)
            }}
            on={movie === i}
            hand={movie === undefined && i === 0}
          >
            <Tub batches={b} n={seats[i]} r={r} />
          </B>
        ))}
        {chosen && (
          <Finish win={win} y={12}>
            <Tickets />
          </Finish>
        )}
      </Stage>
    )
  }
  const remaining = n - batches.reduce((a, b) => a + size(b), 0)
  const extra = size(pending) - remaining
  const overflow = extra > 0
  const suggestDouble = remaining === 2 && size(pending) === 1
  return (
    <Stage id="popcorn-pals">
      <span role="status" aria-atomic="true" className="gr-sr">
        {remaining
          ? remaining +
            ' of ' +
            n +
            ' spaces left. Batch makes ' +
            size(pending) +
            (overflow ? '. Too many! Make a smaller batch.' : '.')
          : 'All ' + n + ' spaces filled!'}
      </span>
      <At x={50} y={21} w={40} h={37} c="gr-machine">
        <At x={50} y={10} w={120} h={32} c="gr-canopy" />
        {seq(pair ? 2 : 1).map((i) => (
          <At x={midway(i, pair ? 2 : 1, 43)} y={48} w={39} h={45} key={i} c={miss ? 'gr-rock' : 'gr-bob'}>
            <Puff r={r} kind={pending} kernel />
            {seq(twin ? 2 : 1).map((j) => (
              <At key={j} x={midway(j, twin ? 2 : 1, 51)} y={128} w={54} h={55} c="gr-pop gr-yield">
                <Puff r={r} kind={pending} />
              </At>
            ))}
          </At>
        ))}
      </At>
      <At x={14} y={28} w={24} h={24} c="gr-bob">
        <Pig />
      </At>
      <At x={86} y={25} w={21} h={39}>
        {seats.map((s, i) => (
          <At x={50} y={midway(i, seats.length, 32)} w={90} h={31} key={i}>
            {book[i] ? (
              <Tub n={s} batches={book[i]} r={r} />
            ) : (
              <Clapperboard width="100%" height="100%" stroke="#743448" fill="white" />
            )}
          </At>
        ))}
      </At>
      {remaining ? (
        <At x={42} y={57} w={65} h={34}>
          <Tub n={n} batches={batches} r={r} pending={pending} />
        </At>
      ) : (
        <B
          bare
          x={42}
          y={57}
          w={65}
          h={34}
          hand
          label="Seat tub"
          act={() => {
            sfx('yay', { vol: 0.75 })
            save([...book, batches])
            set([])
            bounce(false)
          }}
        >
          <Tub n={n} batches={batches} r={r} />
          <Tick />
          <Spark />
        </B>
      )}
      {remaining > 0 && overflow && (
        <At x={85} y={51} w={27} h={12} c={'gr-catcher ' + (miss ? 'gr-rock' : '')}>
          {seq(extra).map((i) => (
            <At key={i} x={midway(i, extra, 32)} y={50} w={38} h={95}>
              <Puff r={r} kind={pending} />
            </At>
          ))}
        </At>
      )}
      {remaining > 0 && (
        <B
          go
          x={85}
          y={68}
          w={19}
          h={18}
          label={overflow ? 'Pop batch, too many puffs' : 'Pop batch'}
          c={overflow ? 'gr-overfull' : ''}
          hand={!overflow && !suggestDouble}
          later={!miss && !!batches.length}
          act={() => {
            if (overflow) {
              sfx('boing', { vol: 0.58, pitch: 0.85 })
              bounce(true)
            } else {
              const count = size(pending)
              for (let k = 0; k < count; k++) {
                window.setTimeout(() => sfx('pop', { pitch: 0.95 + (batches.length + k) * 0.1, vol: 0.78 }), k * 75)
              }
              set([...batches, pending])
              bounce(false)
            }
          }}
        >
          {overflow ? <MinusCircle /> : <MoveDown />}
        </B>
      )}
      <Undo
        x={11}
        y={88}
        act={
          batches.length
            ? () => {
                set(batches.slice(0, -1))
                bounce(false)
              }
            : undefined
        }
      />
      <At x={39} y={88} w={39} h={23} c="gr-kernel-group" />
      <At x={79.5} y={88} w={39} h={23} c="gr-puff-group" />
      {seq(4).map((i) => {
        const setting = i > 1,
          double = i % 2 === 1
        return (
          <B
            key={i}
            x={29.5 + i * 19 + (setting ? 2.5 : 0)}
            y={88}
            w={17.2}
            h={18}
            on={(setting ? twin : pair) === double}
            label={(setting ? 'Puffs ' : 'Kernels ') + (double ? 2 : 1)}
            act={
              remaining
                ? () => {
                    ;(setting ? split : scoop)(double)
                    bounce(false)
                  }
                : undefined
            }
            hand={
              suggestDouble
                ? i === (book.length % 2 ? 3 : 1)
                : !!remaining && overflow && i === (pair ? 0 : 2)
            }
            later={suggestDouble}
          >
            {seq(double ? 2 : 1).map((j) => (
              <At
                x={midway(j, double ? 2 : 1, 37)}
                y={midway(j, double ? 2 : 1, 20)}
                w={double ? 58 : 86}
                h={75}
                key={j}
              >
                <Puff
                  r={r}
                  kernel={!setting}
                  kind={setting ? { pair, twin: double } : { pair: double, twin: false }}
                />
              </At>
            ))}
          </B>
        )
      })}
    </Stage>
  )
}
