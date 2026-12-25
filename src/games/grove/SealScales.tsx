import { useState } from 'react'
import { Art, type GameProps, useStageHint } from '../../kit'
import { At, B, Eyes, Finish, Piece, Smile, Spark, Stage, Svg, ink, midway, palette, seq } from './shared'

const relief = [
  ['snowflake', 'red-heart', 'fish'],
  ['spiral-shell', 'star', 'dolphin'],
  ['butterfly', 'blossom', 'tropical-fish'],
]
type Load = { cubes: number; peg: number }
const fixed: Load[][] = [
  [
    { cubes: 2, peg: 1 },
    { cubes: 3, peg: 1 },
  ],
  [
    { cubes: 2, peg: 2 },
    { cubes: 2, peg: 1 },
  ],
  [
    { cubes: 1, peg: 2 },
    { cubes: 3, peg: 2 },
  ],
]
const initial = [
  [1, 1],
  [3, 1],
  [2, 2],
]
const spots = (s: Load) => s.peg * s.cubes

function Seal({ r, right = false }: { r: number; right?: boolean }) {
  return (
    <>
      <Svg>
        <path
          d="M22 53C-17 1 124-16 82 66Q85 81 96 87Q68 99 32 91Q4 89 22 53"
          fill={right ? '#85d5f7' : '#f3edff'}
          stroke="#536997"
          strokeWidth="3"
        />
        <ellipse cx="50" cy="50" rx="29" ry="25" fill="#fffdf3" />
        <path
          d="M15 66Q-4 84 2 87Q21 86 31 76M82 61Q102 70 98 80Q81 80 72 71"
          fill="#6ba6d4"
          stroke="#51628d"
          strokeWidth="3"
        />
        <Eyes y={40} />
        <ellipse cx="50" cy="49" rx="7" ry="4" fill={ink} />
        <Smile y={55} />
        <path d="M12 52l16 3m-16 7 15-3m61-7-16 3m16 7-15-3" stroke="#735062" strokeWidth="2" />
      </Svg>
      <Piece x={50} y={7} w={47} name={['crown', 'ribbon', 'womans-hat'][(r + Number(right)) % 3]} />
    </>
  )
}
function Tower({ load, r, jets = false }: { load: Load; r: number; jets?: boolean }) {
  return (
    <>
      {seq(load.cubes).map((i) => (
        <At x={50} y={83.33 - i * 33.33} w={100} h={34} key={i} c="gr-ice">
          <Piece name={relief[r][load.cubes - 1]} x={50} y={50} w={72} h={99} />
          {jets &&
            seq(load.peg).map((j) => (
              <At key={j} c="gr-jet" x={midway(j, load.peg, 72)} y={-3} w={33} h={107}>
                <Svg>
                  <path d="M50 99Q27 0 90 23" stroke="#167eb9" fill="none" strokeWidth="25" />
                  <path d="M50 99Q27 0 90 23" stroke="#98ffff" fill="none" strokeWidth="13" />
                </Svg>
              </At>
            ))}
        </At>
      ))}
    </>
  )
}
function Ball({ r }: { r: number }) {
  return (
    <Svg>
      <circle cx="50" cy="50" r="48" fill="#fff8d0" stroke="#663545" strokeWidth="4" />
      {seq(3).map((i) => (
        <path
          key={i}
          transform={'rotate(' + i * 120 + ' 50 50)'}
          d="M50 50Q60 0 17 18Q41-7 75 11Q94 29 50 50"
          fill={palette[(r + i * 2) % 6]}
        />
      ))}
      <circle cx="50" cy="50" r="10" fill="#ffd444" />
      <ellipse cx="28" cy="20" rx="11" ry="6" fill="white" opacity=".8" />
    </Svg>
  )
}
export function SealScales({ round, win }: GameProps) {
  const r = round % 3
  const [book, save] = useState<Load[]>([])
  useStageHint(book.length === 2 ? 'seal-toss' : undefined)
  const [load, set] = useState({ cubes: initial[r][0], peg: initial[r][1] })
  const [tried, touch] = useState(false)
  const [selected, toss] = useState(-1)
  const [catches, catchBall] = useState([0, 0])
  if (book.length === 2)
    return (
      <Stage id="seal-scales">
        <At c="gr-waves" x={50} y={88} w={153} h={40} />
        {book.map((tower, i) => (
          <B
            key={i}
            bare
            label={'Toss to seal ' + (i + 1)}
            x={24 + 52 * i}
            y={54}
            w={41}
            h={75}
            act={() => {
              toss(i)
              catchBall(catches.map((n, j) => (i === j ? n + 1 : n)))
            }}
            hand={selected < 0 && i === 0}
          >
            <At x={50} y={70} w={79} h={57}>
              <Tower load={tower} r={r} jets={selected === i} />
            </At>
            <At x={50} y={80 - tower.cubes * 19} w={78} h={42} c={selected === i ? 'gr-bob' : ''}>
              <Seal r={r} right={!!i} />
            </At>
            {seq(Math.min(3, catches[i])).map((j) => (
              <Piece key={j} name="star" x={midway(j, 3, 23)} y={98} w={23} h={14} c="gr-pop gr-catch" />
            ))}
          </B>
        ))}
        <At
          x={selected < 0 ? 50 : 24 + 52 * selected}
          y={selected < 0 ? 28 : 54 - book[selected].cubes * 14.25}
          w={16}
          h={16}
          c="gr-toss"
        >
          <At x={50} y={50} w={100} key={catches.join()} c="gr-arc">
            <At x={50} y={50} w={100} c="gr-jump">
              <Ball r={r} />
            </At>
          </At>
        </At>
        {selected >= 0 && (
          <Finish x={50} y={89} win={win}>
            <Art name="sun" />
          </Finish>
        )}
      </Stage>
    )
  const locked = fixed[r][book.length],
    target = spots(locked)
  const side = (r === 1 ? -1 : 1) * (round < 3 ? 1 : -1)
  const diff = (spots(load) - target) * side
  const tilt = Math.sign(diff) * Math.min(10, 4 + Math.abs(diff) * 2)
  const needPeg = load.cubes * (3 - load.peg) === target || target % load.peg !== 0 || target / load.peg > 3
  const suggest = target / load.peg
  function move(s: Load) {
    touch(true)
    set(s)
  }
  return (
    <Stage id="seal-scales">
      <span role="status" className="gr-sr" aria-atomic="true">
        {diff === 0
          ? 'Level seesaw! Your ice tower is ready to save.'
          : (diff > 0 ? 'Right' : 'Left') +
            ' side is low. Move the ' +
            (side > 0 ? 'right' : 'left') +
            ' seal. ' +
            spots(load) +
            (spots(load) === 1 ? ' dot.' : ' dots.') +
            ' Match ' +
            target +
            '.'}
      </span>
      <At x={50} y={59} w={22} h={24}>
        <Svg>
          <path d="M42 14Q50-1 58 14L96 95H4Z" fill="#ea7046" stroke={ink} strokeWidth="4" />
        </Svg>
      </At>
      <At x={50} y={52} w={95} h={6} c="gr-balance" style={{ rotate: tilt + 'deg' }}>
        {[locked, load].map(({ cubes, peg }, i) => {
          const dir = i ? side : -side
          return (
            <At
              key={i}
              x={50 + dir * peg * 17}
              y={-225}
              w={17}
              h={515}
              style={{ rotate: -tilt + 'deg' }}
              c="gr-load"
            >
              <At x={50} y={67} w={100} h={65}>
                <Tower load={{ cubes, peg }} r={r} />
              </At>
              <At x={50} y={76 - cubes * 21.6} w={96} h={52}>
                <Seal r={r} right={dir > 0} />
              </At>
            </At>
          )
        })}
        <At x={50} y={50} w={10} h={150} c="gr-pivot" />
      </At>
      <B
        bare
        label={load.peg === 1 ? 'Slide to far peg' : 'Slide to near peg'}
        act={() => move({ ...load, peg: 3 - load.peg })}
        x={50 + side * (3 - load.peg) * 16.2}
        y={50 + side * tilt * (3 - load.peg) * 0.28}
        w={16}
        h={17}
      >
        <At x={50} y={54} w={100} h={40} c="gr-tray-ghost">
          {seq(3 - load.peg).map((j) => (
            <At key={j} x={midway(j, 3 - load.peg, 42)} y={50} w={25} h={84} c="gr-peg" />
          ))}
        </At>
      </B>
      {[locked, load].map((s, i) => (
        <At x={50 + (i ? side : -side) * 27} y={8} w={39} h={7.5} key={i} c="gr-count">
          {seq(6).map((j) => (
            <At
              key={j}
              x={9 + 16.4 * j}
              y={50}
              w={13}
              h={77}
              c={
                'gr-spot ' +
                (j < spots(s) ? 'gr-full' : '') +
                (i && j >= Math.min(target, spots(load)) && j < Math.max(target, spots(load))
                  ? ' gr-difference'
                  : '')
              }
            >
              {s.peg === 2 && j % 2 === 0 && j < spots(s) && <At x={116} y={50} w={240} h={126} c="gr-duo" />}
            </At>
          ))}
        </At>
      ))}
      <At x={50} y={9} w={13} h={17} c="gr-bob">
        {diff === 0 ? (
          <>
            <Art name="sun" />
            <Spark />
          </>
        ) : (
          <>
            <Piece x={37} y={diff > 0 ? 36 : 68} w={80} name="sun" style={{ clipPath: 'inset(0 50% 0 0)' }} />
            <Piece x={63} y={diff > 0 ? 68 : 36} w={80} name="sun" style={{ clipPath: 'inset(0 0 0 50%)' }} />
          </>
        )}
      </At>
      {seq(2).map((i) => (
        <B
          key={i}
          x={50 + side * (14 + i * 23)}
          y={69}
          w={19}
          h={17}
          label={i ? 'Far peg' : 'Near peg'}
          on={load.peg === i + 1}
          act={() => move({ ...load, peg: i + 1 })}
          hand={!!diff && needPeg && load.peg !== i + 1}
          later={tried}
        >
          <At x={50} y={55} w={97} h={86} style={{ scale: side + ' 1' }}>
            <Svg stretch c="gr-peg-distance">
              <path d="M4 86L21 48 38 86Z" fill="#ee7046" stroke={ink} strokeWidth="4" />
              <rect
                x="2"
                y="46"
                width="96"
                height="14"
                rx="5"
                fill="#ffc352"
                stroke="#7d332c"
                strokeWidth="4"
              />
              <circle cx="21" cy="53" r="7" fill="#ffe89a" stroke={ink} strokeWidth="3" />
              <rect
                x={i ? 65 : 28}
                y="14"
                width="30"
                height="31"
                rx="6"
                fill="#75deff"
                stroke="#1f76ab"
                strokeWidth="4"
              />
              <path d={i ? 'M71 32L82 21' : 'M34 32L45 21'} stroke="white" strokeWidth="5" />
            </Svg>
          </At>
        </B>
      ))}
      {seq(3).map((i) => (
        <B
          key={i}
          x={50 + side * ((i - 1) * 23 + 12)}
          y={89}
          w={19}
          h={18}
          label={'Load ' + (i + 1)}
          on={load.cubes === i + 1}
          act={() => move({ ...load, cubes: i + 1 })}
          hand={!!diff && !needPeg && suggest === i + 1}
          later={tried}
        >
          <At x={50} y={49 - (2 - i) * 13} w={65} h={85}>
            <Tower r={r} load={{ cubes: i + 1, peg: 1 }} />
          </At>
        </B>
      ))}
      <At x={50 - side * 35} y={66} w={24} h={18}>
        {book.length > 0 && <Tower load={book[0]} r={r} />}
      </At>
      {diff === 0 && (
        <B
          x={50 - side * 35}
          y={88}
          w={20}
          h={19}
          go
          label="Save ice tower"
          hand
          act={() => {
            save([...book, load])
            touch(false)
            set({ cubes: 1, peg: 1 })
          }}
        >
          <Ball r={r} />
        </B>
      )}
    </Stage>
  )
}
