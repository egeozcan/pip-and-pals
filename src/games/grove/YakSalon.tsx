import { useState } from 'react'
import { Camera, Droplets, Fan, ScanFace, Scissors, SprayCan, WandSparkles } from 'lucide-react'
import { Art, type GameProps, sfx, useStageHint } from '../../kit'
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
  flip,
  ink,
  midway,
  useSteps,
} from './shared'

const coats = [
  ['#ee8544', '#a84c30', '#ffcf7e'],
  ['#fff8eb', '#9f7495', '#eee1ff'],
  ['#6f61be', '#422f72', '#bd9afe'],
]
const fringe = [
  [2, 2, 2],
  [0, 2, 0, 2],
  [2, 1, 0, 2],
]
const clips = [
  ['ribbon', 'blossom'],
  ['star', 'strawberry'],
  ['crown', 'butterfly'],
]
const tools = ['Trim', 'Grow', 'Curl', 'Clip']
function Yak({ r, wind }: { r: number; wind: number }) {
  const [base, line] = coats[r]
  return (
    <Svg>
      {['', flip].map((t) => (
        <g key={t} transform={t}>
          <path d="M22 46Q-5 24 6 54Q19 72 26 52Z" fill={base} stroke={line} strokeWidth="2" />
          <path d="M18 48L7 44Q14 56 19 53" fill="#ffb5a3" />
          <path d="M32 30Q1 32 7 4Q13 17 33 12Z" stroke="#755052" fill="#ffe7ad" strokeWidth="2" />
          <path d="M15 14L10 19M23 15L19 26" stroke="#d3a66d" strokeWidth="2.8" />
        </g>
      ))}
      <path
        d="M14 41Q14 11 50 11T86 41L91 77L85 74L82 85L76 80Q65 94 50 92T24 80L18 85L15 74L9 77Z"
        fill={base}
        stroke={line}
        strokeWidth="2"
      />
      <path d="M20 43Q29 19 50 29Q71 19 80 43Q85 81 50 86T20 43" fill="#ffdda5" />
      <Eyes y={56} k={0.85} gap={21} wink={wind} />
      <ellipse cx="50" cy="73" rx="23" ry="15" fill="#ffa68c" stroke="#bf6057" strokeWidth="1.5" />
      <path d="M42 67l1 2M58 67l-1 2" stroke={ink} strokeWidth="3.7" />
      <Smile y={74} />
      <path d="M32 88Q50 94 68 88" stroke="#ff5464" strokeWidth="5" fill="none" />
      <circle cx="50" cy="93" r="6" fill="#ffce39" stroke="#ae5021" strokeWidth="1.5" />
      <path d="M50 95V99" stroke="#813932" strokeWidth="2" />
    </Svg>
  )
}
function Tuft({ r, len, curl }: { r: number; len: number; curl: boolean }) {
  const [base, line, hi] = coats[r]
  const end = 52 + len * 21
  return (
    <Svg stretch>
      <path
        d={
          curl
            ? 'M10 17Q31-3 70 9Q93 16 80 ' +
              (end - 32) +
              ' C127 ' +
              end +
              ' 24 ' +
              (end + 13) +
              ' 15 ' +
              (end - 6) +
              ' Q0 50 10 17'
            : 'M8 17Q10 1 57 4Q107 6 88 ' +
              (end - 16) +
              ' L94 ' +
              end +
              ' L70 ' +
              (end - 6) +
              ' L49 ' +
              (end + 2) +
              ' L35 ' +
              (end - 4) +
              ' L15 ' +
              end +
              'Z'
        }
        fill={base}
        stroke={line}
        strokeWidth="3.8"
      />
      <path d={'M28 17Q16 27 30 ' + (end - 22)} fill="none" stroke={hi} strokeWidth="7" />
      <path d={'M48 13L44 ' + (end - 28)} fill="none" stroke={hi} strokeWidth="4" />
      {curl && (
        <path
          d={'M79 ' + (end - 31) + 'c-63-7-68 29-20 23c30-4 0-19-6-10'}
          fill="none"
          stroke={line}
          strokeWidth="5"
        />
      )}
    </Svg>
  )
}

export function YakSalon({ round, win }: GameProps) {
  const r = round % 3
  const remix = Math.floor(round / 3)
  const { value, add, undo } = useSteps({
    hair: fringe[r].map((len, i) => ({
      len: remix && i % 2 === 0 ? (len + remix) % 3 : len,
      curl: (r === 2 || !!remix) && (i + remix) % 2 === 0,
    })),
    pins: [-1, -1],
    snips: 0,
  })
  const [tool, choose] = useState(0)
  const [action, mark] = useState<[number, number]>([-1, 0])
  const [mirror, pose] = useState(false)
  useStageHint(mirror ? 'yak-wind' : undefined)
  const [wind, blow] = useState(0)
  const { hair, pins, snips } = value
  const [last, used] = action
  const short = last >= 0 && hair[last].len === 0 && tool === 0
  function style(i: number) {
    mark([i, tool])
    const { len, curl } = hair[i]
    if ((tool === 0 && !len) || (tool === 1 && len === 2)) {
      sfx('boing', { vol: 0.45, pitch: 0.9 })
      return
    }
    if (tool === 0) sfx('snip', { pitch: 0.95 + i * 0.06, vol: 0.8 })
    else if (tool === 1) sfx('slide', { pitch: 0.92 + len * 0.12, vol: 0.65 })
    else if (tool === 2) sfx('boing', { pitch: curl ? 0.9 : 1.18, vol: 0.6 })
    else sfx('pop', { pitch: 1.05 + i * 0.05, vol: 0.78 })
    if (tool >= 3) {
      // Move, swap or remove one of the two clips without losing the other.
      const clip = tool - 3
      add({
        ...value,
        pins: pins.map((pin, j) => (j === clip ? (pin === i ? -1 : i) : pin === i ? pins[clip] : pin)),
      })
    } else
      add({
        ...value,
        hair: hair.map((h, j) =>
          i !== j
            ? h
            : {
                len: Math.max(0, Math.min(2, len + [-1, 1, 0][tool])),
                curl: tool === 2 ? !curl : curl,
              },
        ),
        snips: snips + Number(tool === 0),
      })
  }
  const n = hair.length
  const first = hair.findIndex((h) => (tool === 1 ? h.len < 2 : h.len > 0))
  const direction = wind === 1 ? 1 : -1
  return (
    <Stage id="yak-salon">
      <At c="gr-mirror" x={50} y={39} w={88} h={74} />
      <At x={50} y={40} w={91} h={75} c={mirror ? 'gr-bob' : 'gr-shadow'}>
        <Yak r={r} wind={wind} />
      </At>
      {hair.map(({ len, curl }, i) => {
        const x = midway(i, n, 72 / n)
        const clip = pins.indexOf(i)
        const lock = (
          <At
            x={50}
            y={50}
            w={112}
            h={100}
            c={last === i ? 'gr-rock' : ''}
            key={len + ':' + curl + ':' + wind + ':' + snips}
          >
            <Tuft {...{ r, len, curl }} />
            {clip >= 0 && (
              <Piece
                key={clip}
                name={clips[r][clip]}
                x={50}
                y={29 + len * 12}
                w={75}
                h={44}
                c="gr-hair-clip gr-pop"
              />
            )}
            {!undo && i === first && tool === 0 && <At c="gr-snip" x={50} y={71} w={92} h={1} />}
            {last === i && used === 0 && snips > 0 && !mirror && (
              <At c="gr-trim" x={50} y={90} w={80} h={37}>
                <Tuft r={r} len={0} curl={curl} />
              </At>
            )}
            {last === i && used === 1 && !mirror && (
              <At x={50} y={12} w={54} h={36}>
                <Droplets width="100%" height="100%" stroke="#329dda" fill="#86faff" />
              </At>
            )}
          </At>
        )
        return mirror ? (
          <At key={i} x={x + wind * 3} y={25} w={72 / n} h={35} style={{ rotate: -wind * 18 + 'deg' }}>
            {lock}
          </At>
        ) : (
          <B
            key={i}
            bare
            label={
              'Lock ' +
              (i + 1) +
              ' length ' +
              len +
              (curl ? ' curly' : ' straight') +
              (clip >= 0 ? ' with ' + clips[r][clip] : '')
            }
            x={x}
            y={25}
            w={72 / n}
            h={35}
            act={() => style(i)}
            hand={!short && i === (tool < 2 ? first : 0) && (!undo || last < 0)}
          >
            {lock}
          </B>
        )
      })}
      {mirror ? (
        <>
          {wind !== 0 && (
            <At x={50 + direction * 34} y={10} w={17} h={17} c="gr-pop" key={wind}>
              <At
                w={100}
                x={50}
                y={50}
                c="gr-pom"
                style={{ background: coats[r][0], borderColor: coats[r][1] }}
              />
              <Spark />
            </At>
          )}
          <Undo
            label="Back to grooming"
            act={() => {
              pose(false)
              blow(0)
            }}
          />
          {[-1, 1].map((side) => (
            <B
              key={side}
              x={50 + side * 13}
              y={88}
              w={21}
              h={18}
              label={side < 0 ? 'Blow left' : 'Blow right'}
              on={wind === side}
              act={() => {
                sfx('whoosh', { pitch: side < 0 ? 0.95 : 1.12, vol: 0.75 })
                blow(side)
              }}
              hand={!wind && side < 0}
            >
              <Fan className={wind === side ? 'gr-fan' : ''} />
              <span className={'gr-direction ' + (side < 0 ? 'gr-reverse' : '')} />
            </B>
          ))}
          {!!wind && (
            <Finish label="Photograph" win={win}>
              <Camera />
            </Finish>
          )}
        </>
      ) : (
        <>
          <Undo
            act={
              undo
                ? () => {
                    undo()
                    mark([-1, 0])
                  }
                : undefined
            }
            y={64}
          />
          {undo && (
            <B
              x={89}
              y={64}
              go
              hand={(last >= 0 || (tool === 1 && first < 0)) && !short}
              later
              label="Try the mirror"
              act={() => pose(true)}
            >
              <ScanFace />
            </B>
          )}
          {snips > 0 && (
            <At x={14} y={48} w={15} h={11} c="gr-basket">
              {Array.from({ length: Math.min(snips, 4) }, (_, i) => (
                <At x={18 + i * 19} y={14} w={53} h={90} key={i}>
                  <Tuft r={r} len={1} curl />
                </At>
              ))}
            </At>
          )}
          {[Scissors, SprayCan, WandSparkles, null, null].map((Icon, j) => (
            <B
              key={j}
              x={midway(j, 5, 19.5)}
              y={88}
              w={17.2}
              h={18}
              on={tool === j}
              hand={(j === 1 && short) || (j === 0 && tool === 1 && first < 0 && !undo)}
              label={j < 3 ? tools[j] : 'Clip ' + clips[r][j - 3]}
              act={() => {
                sfx('click', { pitch: 0.95 + j * 0.06, vol: 0.62 })
                choose(j)
                mark([-1, 0])
              }}
            >
              {Icon ? <Icon /> : <Art name={clips[r][j - 3]} />}
            </B>
          ))}
        </>
      )}
    </Stage>
  )
}
