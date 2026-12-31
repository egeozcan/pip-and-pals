import { useState } from 'react'
import { type GameProps, playScale, sfx, useStageHint } from '../../kit'
import {
  At,
  B,
  Eyes,
  Finish,
  Piece,
  Smile,
  Spark,
  Stage,
  Svg,
  Undo,
  dark,
  midway,
  palette,
  seq,
} from './shared'

const locks = [
  [0, 1, 0],
  [1, 2, 0, 0],
  [2, 1, 0, 1],
]
const loans = [
  [1, 0, 0],
  [0, 1, 2, 1],
  [0, 0, 1, 2],
]
const pictures = [
  ['star', 'blossom'],
  ['red-heart', 'fish', 'sun'],
  ['crescent-moon', 'sun', 'snowflake'],
]
const neighbors = [
  ['frog', 'honeybee', 'rabbit-face'],
  ['mouse-face', 'duck', 'hedgehog', 'lady-beetle'],
  ['bear', 'panda', 'fox', 'butterfly'],
]
const gifts = [
  ['mushroom', 'sunflower', 'carrot'],
  ['cookie', 'ice-cream', 'red-apple', 'wrapped-gift'],
  ['balloon', 'kite', 'rainbow', 'gem-stone'],
]
function Postie({ hat }: { hat?: string }) {
  return (
    <>
      <Svg view="0 0 122 95">
        <path
          d="M75 41Q65 79 9 75Q-2 86 55 89Q124 92 114 44Z"
          fill="#abe668"
          stroke="#477752"
          strokeWidth="3"
        />
        <circle cx="43" cy="47" r="34" fill="#ff833f" stroke={dark} strokeWidth="3" />
        <path
          d="M51 78C8 80 7 28 40 27C72 25 68 64 44 61C28 61 36 39 45 45"
          stroke="#ffd65a"
          fill="none"
          strokeWidth="8"
        />
        <circle cx="90" cy="45" r="27" fill="#cbf578" stroke="#477752" strokeWidth="3" />
        <Eyes x={90} y={46} gap={14} k={0.85} />
        <g transform="translate(40 0)">
          <Smile y={55} />
        </g>
        <path
          d="M63 36Q52 4 91 8Q120 9 115 30L123 35Q94 29 63 36"
          fill="#4a8afa"
          stroke="#335190"
          strokeWidth="3"
        />
        <path d="M64 32Q95 24 115 27" stroke="#fff195" strokeWidth="4" />
      </Svg>
      {hat && <Piece name={hat} x={73} y={16} w={33} />}
    </>
  )
}
function Envelope({ name, open = false }: { name?: string; open?: boolean }) {
  return (
    <>
      <Svg view="0 0 100 74" stretch>
        <rect x="2" y="2" width="96" height="70" rx="9" fill="#fff5d5" stroke={dark} strokeWidth="4" />
        <path d="M7 68L45 31Q50 26 55 31L93 68" fill="#fed8ab" stroke="#d88b69" strokeWidth="4" />
        <path
          d={open ? 'M4 5L48-29Q50-31 53-29L96 5Z' : 'M4 5L48 42Q50 46 53 42L96 5Z'}
          fill="#fffafd"
          stroke={dark}
          strokeWidth="3"
        />
      </Svg>
      {name && <Piece x={67} y={52} w={56} h={81} name={name} />}
    </>
  )
}
function Key({ name }: { name: string }) {
  return (
    <>
      <Svg view="0 0 72 117" stretch>
        <path d="M29 36H42V86H59V98H50V111H29Z" fill="#ffbc26" stroke={dark} strokeWidth="5" />
        <circle cx="36" cy="35" r="33" fill="#ffcc47" stroke={dark} strokeWidth="4" />
        <circle cx="36" cy="35" r="26" fill="#fff7d4" />
      </Svg>
      <Piece x={50} y={30} w={72} h={44} name={name} />
    </>
  )
}
function House({
  n,
  lock,
  loan,
  friend,
  open,
  miss,
}: {
  n: number
  lock: string
  loan: string
  friend: string
  open: boolean
  miss: boolean
}) {
  return (
    <>
      <Svg stretch>
        <path d="M41 70H59V110H41Z" fill="#dd9c55" stroke={dark} strokeWidth="4" />
        <rect x="8" y="22" width="84" height="68" rx="10" stroke={dark} strokeWidth="4" fill={palette[n]} />
        <path d="M2 32L43 7Q50 2 57 7L98 32L94 39H6Z" fill="#ed544b" stroke={dark} strokeWidth="4" />
        <path d="M15 27L42 11" stroke="#ffb466" strokeWidth="5" />
        <rect x="18" y="40" width="64" height={open ? 41 : 10} rx="5" fill="#47324e" />
        {open && <path d="M14 78H86L96 95H4Z" fill="#ffc48f" stroke={dark} strokeWidth="3" />}
      </Svg>
      <At x={75} y={10} w={53} h={44} c={'gr-roof-key ' + (miss ? 'gr-rock' : '')}>
        <Key name={loan} />
      </At>
      {open ? (
        <Piece x={48} y={57} w={72} h={40} name={friend} c="gr-pop" />
      ) : (
        <At x={50} y={68} w={76} h={43} c="gr-lock">
          <Svg stretch>
            <path d="M26 41 V29 A24 24 0 0 1 74 29V41" fill="none" stroke="#432e42" strokeWidth="11" />
            <rect
              x="4"
              y="24"
              rx="14"
              width="92"
              height="73"
              fill="#fff4cc"
              stroke="#432e42"
              strokeWidth="5"
            />
            <path d="M70 56a10 10 0 1 1 11 0l5 22H65Z" fill="#432e42" />
          </Svg>
          <Piece x={35} y={61} w={56} h={62} name={lock} />
        </At>
      )}
    </>
  )
}
export function SnailMail({ round, win }: GameProps) {
  const r = round % 3,
    n = locks[r].length
  // Keep the lock and its reward together when moving houses along the lane.
  const shift = Math.floor(round / 3)
  const boxes = locks[r].map((_, i) => locks[r][(i + shift) % n])
  const rewards = loans[r].map((_, i) => loans[r][(i + shift) % n])
  const [route, set] = useState<number[]>([])
  const [miss, oops] = useState(-1)
  const [delivery, unpack] = useState(false)
  useStageHint(delivery ? 'mail-read' : undefined)
  const [letter, read] = useState(-1)
  const [unsealed, keep] = useState<number[]>([])
  const keys = [...new Set([0, ...route.map((i) => rewards[i])])]
  const direct = boxes.findIndex(
    (v, i) => !route.includes(i) && keys.includes(v) && (miss < 0 || rewards[i] === boxes[miss]),
  )
  const next = direct < 0 ? boxes.findIndex((v, i) => !route.includes(i) && keys.includes(v)) : direct
  const x = (i: number) => midway(i, n, 94 / n)
  // Follow the loans back one step if the matching key is still behind another lock.
  const donor = rewards.findIndex((key) => key === boxes[miss])
  const need = miss < 0 || rewards[next] === boxes[miss] ? miss : donor
  const path = 'M' + (x(next) + 6) + ' 32 Q' + (x(next) + x(need)) / 2 + ' 23 ' + x(need) + ' 36V56'
  const hat = neighbors[r][route[0]]
  return (
    <Stage id="snail-mail">
      {delivery ? (
        <>
          <At x={50} y={27} w={54} h={46} c="gr-panel gr-shadow" key={letter}>
            {letter < 0 ? (
              <Envelope />
            ) : (
              <>
                <Piece name={neighbors[r][letter]} x={50} y={42} w={73} c="gr-pop" />
                <Piece name={gifts[r][letter]} x={66} y={79} w={49} c="gr-bob" />
                <Spark />
              </>
            )}
          </At>
          <At x={50} y={66} w={95} h={4} c="gr-mailbag" />
          {route.map((v, i) => (
            <B
              bare
              x={x(i)}
              y={63}
              w={91 / n}
              h={19}
              key={v}
              label={'Read ' + neighbors[r][v]}
              act={() => {
                sfx('rustle', { vol: 0.7 })
                sfx('sparkle', { vol: 0.55, pitch: 1 + i * 0.08 })
                read(v)
                if (!unsealed.includes(v)) keep([...unsealed, v])
              }}
              hand={letter < 0 && i === 0}
            >
              <At x={50} y={50} w={100} c={letter >= 0 && !unsealed.includes(v) ? 'gr-rock' : ''}>
                <Envelope name={neighbors[r][v]} open={letter === v} />
              </At>
              {unsealed.includes(v) && (
                <Piece x={12} y={58} w={59} h={65} name={gifts[r][v]} c="gr-pop gr-bubble gr-keepsake" />
              )}
            </B>
          ))}
          <At x={x(Math.max(0, route.indexOf(letter)))} y={91} w={25} h={18} c="gr-crawl">
            <Postie hat={letter >= 0 ? gifts[r][letter] : hat} />
          </At>
          {letter >= 0 && <Finish win={win} y={13} later={unsealed.length < route.length} />}
        </>
      ) : (
        <>
          <At x={22} y={18} w={38} h={30} c="gr-bob">
            <Postie hat={hat} />
          </At>
          {keys.map((v, i) => (
            <At x={49 + i * 19} y={15} w={18} h={26} key={v} c="gr-pop gr-shadow">
              <Key name={pictures[r][v]} />
            </At>
          ))}
          {boxes.map((v, i) => (
            <B
              key={i}
              bare
              x={x(i)}
              y={57}
              w={90 / n}
              h={39}
              c="gr-postbox"
              hand={next === i}
              later={!!route.length && miss < 0}
              label={
                'Box ' +
                (i + 1) +
                ' ' +
                pictures[r][v] +
                ' lock, gives ' +
                pictures[r][rewards[i]] +
                ' key' +
                (route.includes(i) ? ' open' : '')
              }
              act={() => {
                if (route.includes(i)) {
                  oops(-1)
                  return
                }
                if (keys.includes(v)) {
                  playScale(route.length, 'bell')
                  sfx('click', { vol: 0.6 })
                  set([...route, i])
                  oops(-1)
                } else {
                  sfx('boing', { vol: 0.55, pitch: 0.88 })
                  oops(i)
                }
              }}
            >
              <House
                n={i + r}
                lock={pictures[r][v]}
                loan={pictures[r][rewards[i]]}
                open={route.includes(i)}
                friend={neighbors[r][i]}
                miss={miss >= 0 && next === i}
              />
              {route.length === n && route.at(-1) === i && (
                <At x={20} y={10} w={45} h={40}>
                  <Envelope />
                </At>
              )}
            </B>
          ))}
          {miss >= 0 && (
            <At x={50} y={50} w={100} c="gr-key-path">
              <Svg stretch>
                <path d={path} fill="none" stroke="#573645" strokeWidth="2.6" />
                <path d={path} fill="none" stroke="#ffea6e" strokeWidth="1.7" strokeDasharray="2 3" />
              </Svg>
              <At x={x(need)} y={64} w={72 / n} h={15} c="gr-needed" />
              <At x={x(next) + 6} y={39} w={48 / n} h={16} c="gr-needed" />
            </At>
          )}
          <At x={50} y={89} w={57} h={17} c="gr-mailbag">
            {seq(n).map((i) => (
              <At x={midway(i, n, 98 / n)} y={50} w={95 / n} h={67} key={i}>
                {route[i] === undefined ? (
                  <At x={50} y={50} w={90} h={100} c="gr-socket" />
                ) : (
                  <Envelope name={neighbors[r][route[i]]} />
                )}
              </At>
            ))}
          </At>
          <Undo
            act={
              route.length
                ? () => {
                    set(route.slice(0, -1))
                    oops(-1)
                  }
                : undefined
            }
          />
          {route.length === n && (
            <B x={89} y={89} hand go label="Open mailbag" act={() => unpack(true)}>
              <At x={50} y={50} w={80} h={55}>
                <Envelope />
              </At>
            </B>
          )}
        </>
      )}
    </Stage>
  )
}
