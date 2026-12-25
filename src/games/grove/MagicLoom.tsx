import { useState } from 'react'
import { ArrowLeftRight, ArrowRight, Stars } from 'lucide-react'
import { Art, type GameProps, useStageHint } from '../../kit'
import { At, B, Finish, Piece, Stage, Svg, Undo, midway, seq } from './shared'

const dyes = [
  ['#df3678', '#018dab', '#fa9932'],
  ['#6952c9', '#ea4c3a', '#08975b'],
  ['#1760b8', '#d43172', '#9144a1'],
]
const prizes = [
  ['star', 'balloon', 'doughnut'],
  ['kiwi-fruit', 'butterfly', 'snowflake'],
  ['gem-stone', 'sun', 'ribbon'],
]
const hats = ['crown', 'goggles', 'womans-hat']
type Row = { color: number; reverse: boolean; right: boolean }
function Cord({ r, color }: { r: number; color: number }) {
  return (
    <Svg view="0 0 100 20" stretch>
      <rect
        x="0"
        y="0"
        width="100"
        height="20"
        rx="4"
        fill={dyes[r][color]}
        stroke="#692737"
        strokeWidth="1.1"
      />
      <path d="M3 3H97" stroke="#fff5c3" strokeWidth="2" opacity=".65" />
      <path d="M4 17H96" stroke="#6b2248" opacity=".5" strokeWidth="2" />
      {seq(10).map((i) => (
        <path
          key={i}
          d={['M1 7L5 13L9 7', 'M1 10H8', 'M5 6L8 10L5 14L2 10Z'][color]}
          transform={'translate(' + i * 10 + ' 0)'}
          fill={color === 2 ? 'white' : 'none'}
          stroke="#fff3cd"
          strokeWidth={color === 2 ? 1 : 2}
        />
      ))}
    </Svg>
  )
}
function crossing(r: number, row: number, col: number, reverse: boolean) {
  const under =
    r === 0
      ? (col + row) % 2 === 0
      : r === 1
        ? (Math.floor(col / 2) + row) % 2 === 0
        : (col + row * 2) % 5 < 2
  return reverse !== under
}
function Rug({ r, rows, preview, active }: { r: number; rows: Row[]; preview?: Row; active?: number }) {
  const n = 3 + r
  return (
    <>
      {seq(5).map((i) => (
        <At key={i} x={10 + i * 20} y={50} w={9} h={preview ? 113 : 107} c="gr-warp" />
      ))}
      {seq(n).map((j) => {
        const row = rows[j] || (j === rows.length ? preview : undefined)
        if (!row) return null
        return (
          <At
            x={50}
            y={midway(j, n, 100 / n)}
            w={100}
            h={100 / n}
            key={j}
            c={j === rows.length ? 'gr-weft-preview' : row.right ? 'gr-weft gr-return' : 'gr-weft'}
          >
            <Cord r={r} color={row.color} />
            {seq(5).map((i) => (
              <At
                key={i}
                x={10 + i * 20}
                y={50}
                w={10}
                h={102}
                c={'gr-warp gr-thread' + (crossing(r, j, i, row.reverse) ? '' : ' gr-under')}
              />
            ))}
            {j < rows.length && (
              <Piece
                name={prizes[r][row.color]}
                x={row.right ? 0 : 100}
                y={50}
                w={17}
                h={82}
                c={'gr-bubble gr-knot' + (active === row.color ? ' gr-flight-medal' : '')}
              />
            )}
          </At>
        )
      })}
      {rows.length === n && [0, 100].map((y) => <At x={50} y={y} w={99} h={7} key={y} c="gr-tassels" />)}
    </>
  )
}
function Mouse({ hat }: { hat: string }) {
  return (
    <>
      <Art name="mouse-face" />
      <Piece name={hat} x={48} y={10} w={62} />
    </>
  )
}

export function MagicLoom({ round, win }: GameProps) {
  const r = round % 3,
    n = 3 + r
  const [rows, set] = useState<Row[]>([])
  const [color, dye] = useState(Math.floor(round / 3) % 3)
  const [reverse, pedal] = useState(false)
  const [flying, fly] = useState(false)
  useStageHint(flying ? 'loom-flight' : undefined)
  const [path, visit] = useState<number[]>([])
  const collected = Array.from(new Set(path))
  const last = path.at(-1),
    destinations = [19, 50, 81]
  const full = rows.length === n
  const y = midway(rows.length, n, 51 / n) - 14
  const preview = full ? undefined : { color, reverse, right: !!(rows.length % 2) }
  const move = (side: number) => {
    set([...rows, { color, reverse, right: !!side }])
    pedal(false)
    visit([])
  }
  const first = prizes[r].findIndex((_, i) => !collected.includes(i))
  if (flying)
    return (
      <Stage id="magic-loom">
        {last !== undefined && (
          <At x={50} y={50} w={100} c="gr-flight-path">
            <Svg stretch>
              <path
                d={'M' + (37 + last * 13) + ' 54 Q50 21 ' + destinations[last] + ' 19'}
                stroke="white"
                fill="none"
                strokeWidth="1.5"
                strokeDasharray="1 3"
              />
            </Svg>
          </At>
        )}
        {destinations.map((x, i) => (
          <B
            bare
            key={i}
            label={'Fly to ' + prizes[r][i]}
            x={x}
            y={i === 1 ? 16 : 21}
            w={29}
            h={24}
            hand={i === first && collected.length < 2}
            act={() => visit([...path, i])}
          >
            <Piece name="cloud" x={50} y={65} w={108} />
            <Piece name={prizes[r][i]} x={50} y={36} w={55} h={66} c="gr-bob" />
            {collected.includes(i) && <Piece name="sparkles" x={85} y={37} w={42} />}
          </B>
        ))}
        <At
          x={last === undefined ? 50 : 37 + last * 13}
          y={58}
          w={52}
          h={28}
          c="gr-rider"
          style={{ rotate: ((last ?? 1) - 1) * 7 + 'deg' }}
        >
          <At
            x={50}
            y={50}
            w={100}
            h={100}
            c={last !== undefined && last === path.at(-2) ? 'gr-loop' : 'gr-bob'}
            key={path.length}
          >
            <Rug rows={rows} r={r} active={last} />
            <At x={50} y={2} w={40} h={70}>
              <Mouse hat={last === undefined ? hats[r] : prizes[r][last]} />
            </At>
            {collected.map((i, j) => (
              <Piece name={prizes[r][i]} key={i} x={16 + 34 * j} y={123} w={26} h={45} c="gr-sway" />
            ))}
            {last !== undefined &&
              last === path.at(-2) &&
              seq(4).map((i) => (
                <Piece x={i * 33} key={i} y={40} w={19} h={30} name={prizes[r][last]} c="gr-shower" />
              ))}
          </At>
        </At>
        <Undo act={() => fly(false)} label="Back to loom" />
        {collected.length >= 2 && (
          <Finish win={win} x={89} y={89}>
            <Stars />
          </Finish>
        )}
      </Stage>
    )
  return (
    <Stage id="magic-loom">
      <At x={50} y={36} w={58} h={62} c="gr-loom" />
      <At x={50} y={36} w={54} h={51} c="gr-shadow">
        <Rug {...{ r, rows, preview }} />
      </At>
      {[7, 65].map((y) => (
        <At x={50} y={y} w={72} h={6} c="gr-eave" key={y} />
      ))}
      {full ? (
        <B x={50} y={39} w={24} h={24} go hand label="Fly rug" act={() => fly(true)}>
          <Mouse hat={hats[r]} />
        </B>
      ) : (
        [0, 1].map((i) => (
          <B
            bare
            x={11 + i * 78}
            y={y}
            w={19}
            h={23}
            key={i}
            label={i ? 'Right shuttle' : 'Left shuttle'}
            act={() => move(i)}
            hand={i === rows.length % 2}
            later={!!rows.length}
          >
            <At x={50} y={61} w={100} h={65} c="gr-shuttle">
              <ArrowRight
                width="90%"
                height="90%"
                strokeWidth={4}
                style={{ rotate: i ? '180deg' : '0deg' }}
              />
            </At>
            {i === rows.length % 2 && (
              <At x={50} y={28} w={86} h={65} c="gr-pop">
                <Mouse hat={hats[r]} />
              </At>
            )}
          </B>
        ))
      )}
      <Undo
        y={87}
        act={
          rows.length
            ? () => {
                const row = rows.at(-1)!
                set(rows.slice(0, -1))
                dye(row.color)
                pedal(row.reverse)
              }
            : undefined
        }
      />
      {dyes[r].map((c, i) => (
        <B
          x={30.5 + i * 19.5}
          y={87}
          w={17.2}
          h={20}
          key={i}
          on={color === i}
          label={'Spool ' + (i + 1) + ', ' + ['zigzags', 'dashes', 'diamonds'][i]}
          act={full ? undefined : () => dye(i)}
        >
          <At x={50} y={50} w={65} h={76} c="gr-spool" style={{ backgroundColor: c }} />
          <At x={50} y={50} w={76} h={35}>
            <Cord color={i} r={r} />
          </At>
        </B>
      ))}
      <B
        x={89}
        y={87}
        w={17.2}
        h={20}
        label="Reverse weave"
        on={reverse}
        act={full ? undefined : () => pedal(!reverse)}
      >
        <At x={50} y={28} w={88} h={38}>
          <ArrowLeftRight width="100%" height="100%" strokeWidth={3} />
        </At>
        {seq(5).map((i) => (
          <At
            key={i}
            c="gr-peg"
            x={15 + i * 17.5}
            y={crossing(r, rows.length, i, reverse) ? 59 : 75}
            w={13}
            h={16}
          />
        ))}
      </B>
    </Stage>
  )
}
