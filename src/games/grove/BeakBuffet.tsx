import { useState } from 'react'
import { Art, type GameProps, useStageHint } from '../../kit'
import { At, B, Eyes, Piece, Spark, Stage, Svg, Tick, ink, palette, seq } from './shared'

const start = [
  [0, 1, 2],
  [1, 1, 0],
  [2, 2, 2],
]
const birds = ['Hummingbird', 'Duck', 'Finch']
const habitats = ['Flower', 'Pool', 'Seed']
const treats = ['droplet', 'leaf-fluttering-in-wind', 'seedling']
const berries = [
  ['strawberry', 'grapes'],
  ['cherries', 'tangerine'],
  ['red-apple', 'blossom'],
]

function Bill({ kind }: { kind: number }) {
  return (
    <Svg view="0 0 74 40" stretch>
      <path
        d={
          [
            'M1 12Q26 10 72 22Q27 20 1 25Z',
            'M2 9Q24 20 55 6Q74 2 72 21Q73 35 45 34L2 29Z',
            'M2 3Q27 3 49 23L3 38Z',
          ][kind]
        }
        fill={kind === 0 ? '#512c51' : '#ff922f'}
        stroke={ink}
        strokeWidth="3"
      />
      <path d={['M6 17L39 18', 'M13 18L47 14', 'M10 12L29 17'][kind]} stroke="#fff2a1" strokeWidth="3" />
    </Svg>
  )
}
function Bird({ kind, r, baby = false }: { kind: number; r: number; baby?: boolean }) {
  const plumage = palette[(kind * 2 + 1 + r) % 6]
  return (
    <>
      <Svg>
        <path d="M37 67Q-1 75 4 88L41 80" fill={plumage} stroke={ink} strokeWidth="3" />
        <path d="M44 79V94H53M56 77V94H64" stroke="#fd922d" strokeWidth="4" fill="none" />
        <path
          d="M17 59Q14 39 28 27L21 12L38 19L35 6L53 15Q77 17 74 47Q73 87 36 83Q10 81 17 59"
          fill={plumage}
          stroke={ink}
          strokeWidth="3"
        />
        <ellipse cx="52" cy="63" rx="17" ry="16" fill="#ffefdb" />
        <path
          d="M45 56Q23 88 8 61Q25 37 45 56"
          fill={palette[(kind + r + 1) % 6]}
          stroke={ink}
          strokeWidth="3"
        />
        <path d="M16 62L28 63M22 69L31 68" stroke="#fff2c2" strokeWidth="3" />
        <Eyes x={53} y={38} gap={12} k={baby ? 0.99 : 0.83} />
      </Svg>
      <At x={baby ? 80 : 87} y={47} w={baby ? 39 : 58} h={34}>
        <Bill kind={kind} />
      </At>
    </>
  )
}
function Patch({ kind }: { kind: number }) {
  return (
    <Svg>
      {kind === 0 ? (
        <g>
          <path
            d="M45 65Q2 33 12 86Q40 91 45 65M52 62Q85 38 90 76L57 83Z"
            fill="#72ca41"
            stroke="#307753"
            strokeWidth="3"
          />
          <path
            d="M38 31Q-3 5 10 39Q18 57 39 55Q36 90 50 88Q67 91 61 55Q98 48 89 21Q85 8 66 28Q52-7 38 31"
            fill="#ff5c8e"
            stroke="#9e345e"
            strokeWidth="3"
          />
          <path d="M45 42L47 80H55L56 42" stroke="#861f57" strokeWidth="4" fill="#fff5aa" />
          <path d="M46 69Q51 56 56 69V79H46Z" fill="#33ebe5" />
        </g>
      ) : kind === 1 ? (
        <g>
          <path d="M3 43Q47 27 97 43Q95 91 52 92T3 43" fill="#17adcf" stroke="#186488" strokeWidth="4" />
          <ellipse cx="50" cy="43" rx="47" ry="19" fill="#5cf1fc" stroke="#186488" strokeWidth="3" />
          {seq(3).map((i) => (
            <path
              key={i}
              d="M5 26Q25-20 29 22L20 34Z"
              transform={'translate(' + (5 + i * 22) + ' ' + (i === 1 ? 10 : 21) + ')'}
              fill="#83d741"
              stroke="#417334"
              strokeWidth="3"
            />
          ))}
          <path d="M28 66L39 69M53 72L73 68" stroke="white" strokeWidth="4" />
        </g>
      ) : (
        <g>
          <path
            d="M15 66Q6 35 50 9Q94 29 87 64Q80 98 50 93Q22 96 15 66"
            fill="#ce6c33"
            stroke="#733b30"
            strokeWidth="4"
          />
          <path d="M50 10C10 58 47 97 62 91Q44 66 50 10" fill="#ffb751" />
          <path d="M50 9L62 32L49 46L66 59L55 87" stroke="#793b2d" strokeWidth="5" fill="none" />
          <path d="M24 50Q27 40 34 36" stroke="#ffda91" strokeWidth="6" fill="none" />
        </g>
      )}
    </Svg>
  )
}
function Nest({ r }: { r: number }) {
  return (
    <Svg view="0 0 100 48" stretch>
      <path
        d="M3 5H97Q95 44 50 44T3 5"
        fill={['#c76d36', '#cf9b52', '#987943'][r]}
        stroke="#75412f"
        strokeWidth="3"
      />
      {seq(6).map((i) => (
        <path key={i} d={'M' + (7 + i * 14) + ' 9l12 15'} stroke="#ffc962" strokeWidth="5" />
      ))}
    </Svg>
  )
}
export function BeakBuffet({ round, win }: GameProps) {
  const r = round % 3
  const [selected, pick] = useState(start[r][0])
  const [patches, set] = useState(
    round < 3
      ? start[r]
      : [
          [0, 2, 1],
          [1, 2, 2],
          [2, 0, 0],
        ][r],
  )
  const [meal, feed] = useState([-1, -1, -1])
  const [order, save] = useState<number[]>([])
  const [last, visit] = useState(-1)
  const [miss, oops] = useState(-1)
  const [brood, hatch] = useState<number[]>()
  const [center, perch] = useState<number>()
  const [shared, share] = useState<number[]>([])
  const hatched = brood?.length === 3
  const sharing = hatched && shared.length < 3
  useStageHint(sharing ? 'beak-share' : hatched ? 'beak-finish' : brood ? 'beak-hatch' : undefined)
  if (brood) {
    const focus = center ?? order[0]
    const next = hatched
      ? !shared.includes(focus)
        ? focus
        : order.find((v) => !shared.includes(v))
      : order.find((v) => !brood.includes(v))
    return (
      <Stage id="beak-buffet">
        {[
          ...order.filter((v) => v !== focus).slice(0, 1),
          focus,
          ...order.filter((v) => v !== focus).slice(1),
        ].map((v, i) => (
          <At
            key={v}
            x={15 + 33 * i}
            y={i === 1 ? 20 : 27}
            w={i === 1 ? 32 : 25}
            h={i === 1 ? 33 : 24}
            c="gr-bob"
          >
            <Bird kind={v} r={r} />
            <Piece name={shared.includes(v) ? 'red-heart' : berries[r][meal[v]]} x={45} y={13} w={39} />
          </At>
        ))}
        {order.map((v, i) => (
          <B
            key={i}
            bare
            label={
              shared.includes(v)
                ? 'Choose ' + birds[v]
                : brood.includes(v)
                  ? 'Share with ' + birds[v]
                  : 'Hatch ' + birds[v]
            }
            x={19 + 31 * i}
            y={63}
            w={29}
            h={38}
            act={() => {
              if (!brood.includes(v)) hatch([...brood, v])
              else if (!shared.includes(v)) share([...shared, v])
              perch(v)
            }}
            hand={next === v}
          >
            {brood.includes(v) ? (
              <At x={50} y={49} w={91} h={75} c={center === v ? 'gr-jump' : 'gr-pop'}>
                <Bird kind={v} r={r} baby />
                {shared.includes(v) ? (
                  <>
                    <Piece name="red-heart" x={45} y={-3} w={39} c="gr-pop" />
                    <Piece name={berries[r][meal[v]]} x={96} y={44} w={46} c="gr-share" />
                  </>
                ) : (
                  center === v && (
                    <>
                      <Piece name="crown" x={45} y={-8} w={43} />
                      <Piece name={treats[v]} x={96} y={44} w={42} />
                    </>
                  )
                )}
              </At>
            ) : (
              <>
                <Piece name="egg" x={50} y={50} w={89} h={74} />
                <At x={50} y={49} w={50} h={43}>
                  <Patch kind={v} />
                </At>
              </>
            )}
            <At x={50} y={86} w={100} h={34}>
              <Nest r={r} />
            </At>
          </B>
        ))}
        {hatched && shared.length > 0 && (
          <B go hand={!sharing} label="Finish" act={win} x={50} y={89}>
            <Art name="red-heart" />
            <Tick />
          </B>
        )}
      </Stage>
    )
  }
  const done = order.length === 3
  const selectedPatch = meal[selected] < 0 ? patches.indexOf(selected) : -1
  const target = selectedPatch >= 0 ? selectedPatch : patches.findIndex((k) => meal[k] < 0)
  const hungry = meal.indexOf(-1)
  // If a target is missing, work clockwise through one habitat until it appears.
  const patch = miss >= 0 ? miss : target >= 0 ? target : patches.findIndex((v) => (v + 1) % 3 === hungry)
  const useful = patch < 0 ? 0 : patch
  const bird = patches[useful]
  function eat(i: number) {
    if (patches[i] !== selected) {
      oops(i)
      return
    }
    visit(i)
    oops(-1)
    if (meal[selected] < 0) save([...order, selected])
    feed(meal.map((v, j) => (j === selected ? (v + 1) % 2 : v)))
    set(patches.map((v, j) => (i === j ? (v + 1) % 3 : v)))
  }
  return (
    <Stage id="beak-buffet">
      {birds.map((v, i) => (
        <B
          key={v}
          x={19 + 31 * i}
          y={15}
          w={27}
          h={23}
          label={v}
          on={selected === i}
          hand={!done && selected !== bird && bird === i}
          act={() => {
            pick(i)
            if (miss < 0 || patches[miss] !== i) {
              oops(-1)
              visit(-1)
            }
          }}
        >
          <At x={44} y={51} w={86} h={93}>
            <Bird kind={i} r={r} />
          </At>
          {meal[i] >= 0 && <Piece name={berries[r][meal[i]]} x={17} y={89} w={49} h={51} c="gr-bubble" />}
        </B>
      ))}
      <At
        x={done ? 32 : 38}
        y={46}
        w={38}
        h={34}
        key={patches.join() + ':' + selected}
        c={miss >= 0 ? 'gr-rock' : last === -1 ? 'gr-bob' : 'gr-feed'}
      >
        <Bird kind={selected} r={r} />
        {meal[selected] >= 0 && <Piece name={berries[r][meal[selected]]} x={45} y={16} w={34} />}
      </At>
      {miss >= 0 || last >= 0 ? (
        <At x={done ? 63 : 69} y={47} w={23} h={27} key={String(last) + miss + selected}>
          {miss >= 0 ? (
            <>
              <Patch kind={patches[miss]} />
              <At x={50} y={6} w={80} h={26} c="gr-bubble">
                <Bill kind={patches[miss]} />
              </At>
            </>
          ) : (
            <>
              <Piece name={treats[selected]} x={40} y={51} w={84} c="gr-pop" />
              <Spark />
            </>
          )}
        </At>
      ) : (
        <At x={69} y={47} w={25} h={27} c="gr-bob">
          <Patch kind={selected} />
        </At>
      )}
      {done && (
        <B x={88} y={47} go hand label="Open nursery" act={() => hatch([])}>
          <Art name="egg" />
          <Tick />
        </B>
      )}
      {patches.map((v, i) => (
        <B
          key={i}
          bare
          label={'Patch ' + (i + 1) + ' ' + habitats[v]}
          act={() => eat(i)}
          x={19 + i * 31}
          y={80}
          w={29}
          h={31}
          hand={!done && selected === bird && i === useful}
        >
          <At x={50} y={50} w={100} h={100} c="gr-pop" key={v}>
            <Patch kind={v} />
          </At>
          {miss < 0 && selected === v && (
            <At x={25} y={15} w={46} h={24} c="gr-bubble">
              <Bill kind={v} />
            </At>
          )}
          {last === i && <Piece name={treats[(v + 2) % 3]} x={14} y={92} w={38} h={33} c="gr-bubble" />}
          {selected === v && (
            <Piece name={berries[r][(meal[v] + 1) % 2]} x={78} y={15} w={42} h={39} c="gr-bubble" />
          )}
          {miss === i && (
            <At x={50} y={51} w={70} h={32} c="gr-bubble">
              <Bill kind={v} />
            </At>
          )}
        </B>
      ))}
    </Stage>
  )
}
