import { useState } from 'react'
import { ArrowDownUp, ChefHat } from 'lucide-react'
import type { GameProps } from '../../kit'
import { At, B, Eyes, Finish, Piece, Spark, Stage, Svg, Undo, flip, ink, midway, seq } from './shared'

const orders = [
  ['01', '100'],
  ['001', '1101'],
  ['0110', '01010'],
]
const foods = [
  ['tomato', 'lettuce'],
  ['cheese', 'cucumber'],
  ['berry', 'cream'],
]
const colors = ['#fa553d', '#92d93e', '#ffbd27', '#67c978', '#e53f69', '#fff7db']
type Stack = { bands: string[]; pointy: boolean }

function Fill({ n }: { n: number }) {
  const shape =
    n === 1 || n === 5
      ? 'M4 13Q-2 2 15 4Q23-3 31 4Q46-4 55 4Q73-3 84 4Q105-1 96 14Q96 22 80 17Q67 24 58 18Q38 24 31 17Q14 24 4 13'
      : n === 2
        ? 'M3 4H97L99 13L62 15L46 21L31 15L2 17Z'
        : 'M1 10Q1 2 15 2H85Q99 2 99 10T85 19H15Q1 19 1 10'
  return (
    <Svg view="0 0 100 21" stretch>
      <path d={shape} fill={colors[n]} stroke="#78313e" strokeWidth="1.8" />
      <path d="M7 7h30m6 0h8" stroke="white" opacity=".53" strokeWidth="2" />
      {seq(5).map((i) => (
        <g key={i} transform={'translate(' + (12 + i * 19) + ' 11)'}>
          {n === 1 || n === 5 ? (
            <path d="M-5-3Q0 6 6-2" stroke={n === 1 ? '#43953c' : '#ebaf79'} fill="none" strokeWidth="2.6" />
          ) : (
            <ellipse
              rx={n === 2 ? 4 : 2.5}
              ry={n === 2 ? 3 : 4}
              fill={n === 2 ? '#e98419' : '#fff79d'}
              transform="rotate(32)"
            />
          )}
        </g>
      ))}
    </Svg>
  )
}
function Top({ pointy }: { pointy: boolean }) {
  return (
    <Svg view="0 0 100 32" stretch>
      <path
        d={pointy ? 'M3 28L44 3Q50-1 56 3L97 28Z' : 'M3 28Q3 1 50 1T97 28Z'}
        fill="#f3a43a"
        stroke="#98472c"
        strokeWidth="2.5"
      />
      <path d="M30 18l6-3m11-6 4-1m11 10 5 2m-22 0h5" stroke="#fff4b1" strokeWidth="4" />
    </Svg>
  )
}
function Plate({
  bands,
  r,
  ghost = '',
  top,
  bites = 0,
  target,
}: {
  bands: string[]
  r: number
  ghost?: string
  top?: boolean
  bites?: number
  target?: number
}) {
  const steps = bands.join('').length,
    total = steps + ghost.length,
    dy = (target ?? total) >= 5 ? 12 : 14
  const bitten = bands.slice(bands.length - bites).join('').length
  return (
    <>
      <At c="gr-plate" x={50} y={91} w={104} h={14} />
      <At c="gr-bread" x={50} y={84} w={90} h={13} />
      {Array.from(bands.join('') + ghost).map((v, i) => (
        <At
          x={50}
          y={77 - (i + 0.5) * dy}
          w={98}
          h={dy}
          key={i + v + (i < steps)}
          c={i >= steps ? 'gr-unfilled' : i >= steps - bitten ? 'gr-bitten' : 'gr-pop'}
        >
          <Fill n={r * 2 + Number(v)} />
        </At>
      ))}
      {bands.map(
        (s, i) =>
          s.length === 2 && (
            <At
              key={i}
              x={12}
              y={77 - (bands.slice(0, i).join('').length + 1) * dy}
              w={11}
              h={dy * 2}
              c="gr-band"
            />
          ),
      )}
      {top !== undefined && (
        <>
          <At x={50} y={68 - total * dy} w={102} h={20}>
            <Top pointy={top} />
          </At>
          {[0, 1].map((i) => (
            <At
              x={23 + i * 54}
              y={62 - total * dy}
              w={22}
              h={19}
              c={'gr-bread ' + (top ? 'gr-ear' : '')}
              key={i}
            />
          ))}
          <At x={50} y={85} w={80} h={36}>
            <Svg>
              <Eyes gap={22} k={1.3} />
            </Svg>
          </At>
        </>
      )}
    </>
  )
}
function Chef({ full = false }: { full?: boolean }) {
  return (
    <>
      <Svg>
        {[true, false].map((side) => (
          <g key={String(side)} transform={side ? flip : ''}>
            <path d="M16 48Q7 7 39 34" stroke={ink} strokeWidth="4" fill="#795876" />
            <path d="M50 29Q19 27 3 65Q5 90 50 93" fill="#8688ae" />
            <path d="M48 54Q19 43 7 69Q18 89 46 69" fill="#3c354f" />
            <ellipse cx="22" cy="76" rx={full ? 22 : 14} ry={full ? 18 : 11} fill="#fff1d2" />
          </g>
        ))}
        <ellipse cx="50" cy="79" rx="26" ry="15" fill="#fff1d2" />
        <Eyes y={60} gap={18} />
        <ellipse cx="50" cy="70" rx="9" ry="6" fill={ink} />
        <path d="M41 78Q45 84 50 78Q55 84 59 78" stroke={ink} strokeWidth="3" fill="none" />
      </Svg>
      <At x={49} y={18} w={64} h={54}>
        <ChefHat width="100%" height="100%" stroke="#936059" fill="white" strokeWidth={1.25} />
      </At>
    </>
  )
}
export function SnackStack({ round, win }: GameProps) {
  const r = round % 3
  const [packed, pack] = useState<Stack[]>([])
  const [bands, set] = useState<string[]>([])
  const [reverse, turn] = useState(false)
  const [stray, catchFood] = useState('')
  const [bites, bite] = useState([0, 0])
  const [trick, perform] = useState('')
  const order = orders[r][packed.length] || ''
  const remaining = order.slice(bands.join('').length)
  const combo = reverse ? '10' : '01'
  const flipNeeded = remaining.startsWith(reverse ? '01' : '10')
  const demoPair = (r > 0 || packed.length > 0) && (flipNeeded || remaining.startsWith(combo))
  if (packed.length === 2)
    return (
      <Stage id="snack-stack">
        <At x={50} y={32} w={32} h={33} c="gr-bob">
          <Chef full={!!trick} />
        </At>
        {Array.from(trick).map((v, i) => (
          <At
            key={i + trick + bites}
            x={trick.length === 2 ? 24 : 72}
            y={37 - i * 18}
            w={27}
            h={22}
            style={{ rotate: i ? '180deg' : '0deg' }}
            c="gr-pop"
          >
            <At x={50} y={50} w={100} h={62}>
              <Fill n={r * 2 + Number(v)} />
            </At>
            <At x={50} y={51} w={85} h={90}>
              <Svg>
                <Eyes gap={21} />
              </Svg>
            </At>
            {trick.length === 1 &&
              [12, 88].map((x) => (
                <At key={x} x={x} y={-13} w={43} h={30} c="gr-jump">
                  <Fill n={r * 2 + Number(v)} />
                </At>
              ))}
            <Spark />
          </At>
        ))}
        {packed.map((p, i) => (
          <B
            key={i}
            bare
            label={'Bite sandwich ' + (i + 1)}
            x={26 + i * 48}
            y={69}
            w={44}
            h={45}
            act={() => {
              const next = (bites[i] + 1) % (p.bands.length + 1)
              bite(bites.map((v, j) => (j === i ? next : v)))
              if (next) perform(p.bands[p.bands.length - next])
            }}
            hand={!trick && !i}
          >
            <Plate bands={p.bands} r={r} top={p.pointy} bites={bites[i]} />
          </B>
        ))}
        {trick && <Finish win={win} y={12} />}
      </Stage>
    )
  return (
    <Stage id="snack-stack">
      <At x={50} y={17} w={32} h={31}>
        <Chef />
      </At>
      <Undo
        act={
          bands.length
            ? () => {
                set(bands.slice(0, -1))
                catchFood('')
              }
            : undefined
        }
        y={12}
      />
      <Piece x={86} y={12} w={17} name={packed.length ? 'star' : 'blossom'} />
      {stray && (
        <At x={50} y={7} w={26} h={7} c="gr-rock">
          <Fill n={r * 2 + Number(stray[0])} />
        </At>
      )}
      <At x={25} y={49} w={44} h={49}>
        <At x={50} y={60 + (5 - order.length) * 4} w={100} h={81 - (5 - order.length) * 8} c="gr-panel" />
        <Plate bands={[...order]} r={r} />
      </At>
      <At x={74} y={49} w={42} h={49}>
        <Plate bands={bands} target={order.length} ghost={remaining[0] || ''} r={r} />
      </At>
      {remaining ? (
        <>
          {['0', '1', combo].map((s, i) => (
            <B
              x={[12, 35, 62][i]}
              y={87}
              w={i === 2 ? 27 : 20}
              h={20}
              label={'Add ' + [...s].map((v) => foods[r][Number(v)]).join(' then ')}
              key={i}
              act={() => {
                if (remaining.startsWith(s)) {
                  set([...bands, s])
                  catchFood('')
                } else catchFood(s)
              }}
              hand={demoPair ? i === 2 && !flipNeeded : i === Number(remaining[0])}
              later={!stray && bands.length > 0}
            >
              {Array.from(s).map((v, j) => (
                <At x={50} y={midway(j, s.length, -37)} w={90} h={s.length === 2 ? 36 : 50} key={v}>
                  <Fill n={r * 2 + Number(v)} />
                </At>
              ))}
              {i === 2 && <At x={15} y={50} w={10} h={80} c="gr-band" />}
            </B>
          ))}
          <B
            x={89}
            y={87}
            label="Turn pair over"
            act={() => {
              turn(!reverse)
              catchFood('')
            }}
            hand={demoPair && flipNeeded}
            later={!stray && !!bands.length}
          >
            <ArrowDownUp />
          </B>
        </>
      ) : (
        [false, true].map((pointy, i) => (
          <B
            key={i}
            label={pointy ? 'Pointy roll' : 'Round roll'}
            x={29 + i * 42}
            y={87}
            w={35}
            h={20}
            act={() => {
              pack([...packed, { bands, pointy }])
              set([])
              turn(false)
            }}
            hand={!i}
          >
            <Top pointy={pointy} />
          </B>
        ))
      )}
    </Stage>
  )
}
