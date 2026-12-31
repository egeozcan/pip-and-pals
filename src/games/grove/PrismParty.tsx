import { useState } from 'react'
import { Flower2, Heart, Moon, Star } from 'lucide-react'
import { type GameProps, playScale, sfx, useStageHint } from '../../kit'
import { At, B, Eyes, Finish, Smile, Spark, Stage, Svg, Tick, flip, ink, midway, seq } from './shared'

const goals = [
  [1, 2, 3],
  [4, 6, 5],
  [5, 3, 7],
]
const light = ['#353055', '#ff0000', '#00ff00', '#ffff00', '#0000ff', '#ff00ff', '#00ffff', '#ffffff']
const swatch = ['#fa3e57', '#40e56c', '#3885fb']
const icons = [Heart, Star, Moon]
const marks = (mask: number) => seq(3).filter((i) => mask & (1 << i))
const name = (mask: number) =>
  marks(mask)
    .map((i) => ['heart', 'star', 'moon'][i])
    .join(' ') || 'dark'
function Marks({ mask }: { mask: number }) {
  const keys = marks(mask)
  if (!mask) return <At x={50} y={50} w={88} h={88} c="gr-starry" />
  return (
    <>
      {keys.map((v, i) => {
        const Shape = icons[v]
        return (
          <At x={midway(i, keys.length, 30)} y={50} w={35} h={97} key={v}>
            <Shape width="100%" height="100%" stroke="#271e4b" strokeWidth={2.25} fill={swatch[v]} />
          </At>
        )
      })}
    </>
  )
}
function Moth({ r, mask, asleep = false }: { r: number; mask: number; asleep?: boolean }) {
  return (
    <>
      <Svg>
        {['', flip].map((t) => (
          <g key={t} transform={t}>
            <path d="M47 36Q39 0 25 12" stroke="#fdd567" strokeWidth="4" fill="none" />
            <circle cx="23" cy="12" r={4 + r} fill={light[mask]} stroke="white" strokeWidth="2" />
            <g transform={asleep ? 'translate(10 5) scale(.8 .9)' : ''}>
              <path
                d={
                  [
                    'M48 54Q19 3 3 36Q-5 59 19 64Q-5 93 29 92Q46 88 48 54',
                    'M47 53Q22 25 6 22Q-6 55 17 64Q-3 85 12 96Q42 91 47 53',
                    'M47 49Q30 18 2 22L5 46L1 58L21 66Q6 69 11 87L28 96L47 63',
                  ][r]
                }
                fill={light[mask]}
                stroke="#fff9d6"
                strokeWidth="3.5"
              />
              <path d="M12 43L36 58L18 75" stroke="#401454" strokeWidth="4" fill="none" opacity=".38" />
              <circle cx="15" cy="43" r="6" fill="#ffefdb" stroke="#8f3472" strokeWidth="2" />
              <circle cx="24" cy="78" r="4" fill="#ffe1e7" />
            </g>
          </g>
        ))}
        <ellipse cx="50" cy="72" rx="12" ry="23" fill="#ffb64a" stroke={ink} strokeWidth="2" />
        <path d="M39 76H61M41 84H59" stroke={ink} strokeWidth="4" />
        <path
          d="M27 50Q22 35 36 35Q38 22 50 30Q64 21 66 36Q80 37 74 52Q80 70 50 72Q24 72 27 50"
          fill="#fff5ce"
          stroke={ink}
          strokeWidth="2"
        />
        <Eyes y={47} k={0.72} sleep={asleep} />
        {!asleep && <Smile y={55} />}
      </Svg>
      <At x={50} y={91} w={94} h={33} c="gr-pattern">
        <Marks mask={mask} />
      </At>
    </>
  )
}
function Bloom({ mask }: { mask: number }) {
  return (
    <>
      <Svg>
        {seq(8).map((i) => (
          <ellipse
            key={i}
            cx="50"
            cy="22"
            rx="18"
            ry="24"
            transform={'rotate(' + i * 45 + ' 50 50)'}
            stroke="#fff2db"
            strokeWidth="2"
            fill={light[mask]}
          />
        ))}
        <circle cx="50" cy="50" r="30" fill="#fff2b0" stroke={ink} strokeWidth="3" />
      </Svg>
      <At x={50} y={50} w={72} h={37}>
        <Marks mask={mask} />
      </At>
    </>
  )
}
export function PrismParty({ round, win }: GameProps) {
  const r = round % 3
  const [mask, set] = useState(0)
  const [order, save] = useState<number[]>([])
  const [wanted, request] = useState<number>()
  const [dance, show] = useState<number>()
  const [partner, choose] = useState<number>()
  const [mixes, collect] = useState<number[]>([])
  const all = order.length === 3
  useStageHint(all ? 'prism-dance' : undefined)
  const row = all
    ? order
    : round < 3
      ? goals[r]
      : [
          [6, 3, 5],
          [7, 1, 4],
          [3, 6, 7],
        ][r]
  const matches = row.includes(mask) && !order.includes(mask)
  const cueMatch = matches && (wanted === undefined || mask === wanted)
  const target = wanted ?? row.find((m) => !order.includes(m)) ?? mask
  const next = marks(target ^ mask)[0]
  const tap = (goal: number, lead = false) => {
    if (all) {
      playScale(mask, 'bell', 0.42)
      sfx('sparkle', { vol: 0.65 })
      show(mask)
      choose(lead ? goal : undefined)
      if (!mixes.includes(mask)) collect([...mixes, mask])
      return
    }
    if (goal === mask && matches) {
      playScale(order.length, 'bell')
      sfx('sparkle', { vol: 0.78 })
      save([...order, goal])
      request(undefined)
    } else {
      sfx('boing', { vol: 0.48, pitch: 0.92 })
      request(row.includes(goal) && !order.includes(goal) ? goal : target)
    }
  }
  return (
    <Stage id="prism-party">
      <At x={50} y={50} w={100} c="gr-night" />
      {seq(3).map(
        (i) =>
          (mask & (1 << i)) > 0 && (
            <At x={50} y={50} w={100} key={i}>
              <Svg stretch>
                <path
                  d={'M' + (12 + i * 30) + ' 82L35 48H65L' + (28 + i * 30) + ' 82Z'}
                  fill={light[1 << i]}
                  opacity=".68"
                />
              </Svg>
            </At>
          ),
      )}
      {row.map((v, i) => (
        <B
          bare
          x={19 + i * 31}
          y={17}
          w={28}
          h={28}
          key={v}
          label={(all ? 'Dance with ' : 'Wake ') + name(v)}
          c={wanted === v || (all && partner === v) ? 'gr-glow' : ''}
          hand={cueMatch && mask === v}
          act={() => tap(v, true)}
        >
          <At
            x={50}
            y={50}
            w={100}
            h={100}
            c={
              all && dance !== undefined && (!partner || partner === v)
                ? 'gr-jump'
                : order.includes(v)
                  ? 'gr-bob'
                  : mask === v
                    ? 'gr-sway'
                    : ''
            }
          >
            <Moth r={r} mask={v} asleep={!order.includes(v) && v !== mask} />
          </At>
          {order.includes(v) && <Tick />}
        </B>
      ))}
      <B
        bare
        x={50}
        y={52}
        w={35}
        h={35}
        hand={all && dance === undefined}
        label={(all ? 'Dance ' : 'Light ') + name(mask)}
        act={() => tap(mask)}
      >
        {all ? (
          <At x={partner ? 77 : 50} y={50} w={partner ? 77 : 100} h={100} c={dance === mask ? 'gr-jump' : ''}>
            <Moth mask={mask} r={(r + 1) % 3} />
            {dance === mask && <Spark />}
            {partner && (
              <At x={-48} y={50} w={96} h={94} c="gr-sway gr-dance-partner">
                <Moth mask={partner} r={r} />
              </At>
            )}
          </At>
        ) : (
          <Bloom mask={mask} />
        )}
      </B>
      {!all &&
        order.map((v, i) => (
          <At x={13} y={40 + 10 * i} w={18} h={9} key={v} c="gr-pattern">
            <Marks mask={v} />
          </At>
        ))}
      {all &&
        seq(8).map((v) => (
          <At
            key={v}
            x={8 + (v % 2) * 10}
            y={38 + Math.floor(v / 2) * 9}
            w={9}
            h={8}
            c={mixes.includes(v) ? 'gr-pop gr-mix' : 'gr-mix-slot'}
          >
            {mixes.includes(v) && <Bloom mask={v} />}
          </At>
        ))}
      {all && dance === mask && (
        <Finish win={win} y={52} x={88}>
          <Flower2 />
        </Finish>
      )}
      {icons.map((Shape, i) => {
        const bit = 1 << i,
          on = !!(mask & bit)
        return (
          <B
            key={i}
            x={20 + i * 30}
            y={85}
            w={23}
            h={21}
            bare
            c="gr-lamp"
            on={on}
            label={'Lamp ' + name(bit)}
            act={() => {
              set(mask ^ bit)
              show(undefined)
              choose(undefined)
            }}
            hand={!all && !cueMatch && next === i}
            later={!!mask && wanted === undefined}
          >
            <At x={50} y={44} w={88} h={88} style={{ rotate: (i - 1) * -25 + 'deg' }}>
              <Svg>
                <path
                  d="M12 8H88L75 88H25Z"
                  fill={on ? swatch[i] : '#82719c'}
                  stroke="#332052"
                  strokeWidth="6"
                />
                <rect
                  x="4"
                  y="3"
                  width="92"
                  height="22"
                  rx="8"
                  fill={swatch[i]}
                  stroke="#fff6bb"
                  strokeWidth="4"
                />
                <path d="M26 94H74" stroke="#f5ba5f" strokeWidth="10" />
              </Svg>
            </At>
            <At x={50} y={50} w={52} h={55}>
              <Shape width="100%" height="100%" stroke={ink} fill={swatch[i]} />
            </At>
          </B>
        )
      })}
    </Stage>
  )
}
