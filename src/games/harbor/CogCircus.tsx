import { useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowLeftRight, KeyRound } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { Scene, Tile, Dock, Hand, pos, seq } from './shared'

const acts = [
  ['seal', 'otter'],
  ['polar-bear', 'penguin'],
  ['dolphin', 'whale'],
]
const props = [
  ['soccer-ball', 'star'],
  ['basketball', 'balloon'],
  ['baseball', 'teddy-bear'],
]
const machines = [
  [[2], [2, 1]],
  [
    [1, 2],
    [1, 2, 1],
  ],
  [
    [2, 1],
    [2, 1, 1],
  ],
]
function Gear({ teeth = 8, dir = 0 }: { teeth?: number; dir?: number }) {
  const r = teeth * 3
  const color = teeth === 16 ? '#ffbf35' : teeth === 8 ? '#49d1cd' : '#ff8466'
  return (
    <svg
      viewBox={[-r, -r, r * 2, r * 2].join(' ')}
      aria-hidden
      className={dir ? 'hb-spin' : ''}
      style={{ animationDuration: teeth * 0.36 + 's', animationDirection: dir === -1 ? 'reverse' : 'normal' }}
    >
      <g
        transform={dir === -1 ? 'rotate(' + 180 / teeth + ')' : ''}
        stroke="#6c3742"
        strokeWidth="1.5"
        fill={color}
      >
        {seq(teeth).map((i) => (
          <path
            key={i}
            transform={'rotate(' + (i * 360) / teeth + ')'}
            d={`M-5 ${-r + 6}l1.5-9h7L5 ${-r + 6}`}
          />
        ))}
        <circle r={r - 3} stroke={color} />
        <circle r={r - 7} strokeWidth="3" stroke="#fff5c3" />
        {teeth >= 8 &&
          seq(4).map((i) => (
            <circle key={i} transform={'rotate(' + i * 90 + ')'} cy={r * 0.57} r={r * 0.11} fill="#684054" />
          ))}
        <circle r={r * 0.31} fill="#f58940" />
        <path d={`M${-r * 0.17} 0h${r * 0.34}`} strokeWidth="2.3" strokeLinecap="round" />
      </g>
    </svg>
  )
}
function Performer({ name, dir, x, toy }: { name: string; dir: number; x: number; toy?: string }) {
  const Arrow = dir < 0 ? ArrowLeft : ArrowRight
  return (
    <div style={pos(x, 26, 27)} className="hb-shade">
      <div
        style={{
          ...pos(50, 90, 116, 23),
          background: 'repeating-linear-gradient(115deg,#c83258 0 12%,#ffd362 12% 24%)',
          border: '.9cqmin solid #943456',
          borderRadius: '3cqmin',
        }}
      />
      <Art
        name={name}
        size="95%"
        style={{
          ...pos(50, 40, 95),
          rotate: dir * 14 + 'deg',
          transition: 'rotate .3s',
          filter: dir ? '' : 'grayscale(.7)',
        }}
      />
      {dir ? (
        <span style={{ ...pos(50, 90, 38, 25), background: '#ffe89b', borderRadius: '5cqmin' }}>
          <Arrow strokeWidth={4} />
        </span>
      ) : null}
      <span style={{ ...pos(50 + dir * 27, -17, 48), transition: 'left .34s' }}>
        {toy ? (
          <Art
            name={toy}
            className="hb-spin"
            style={{ animationDirection: dir < 0 ? 'reverse' : 'normal' }}
          />
        ) : (
          <span
            style={{
              ...pos(50, 50, 80),
              border: '1cqmin dashed white',
              background: '#7f315547',
              borderRadius: '50%',
            }}
          />
        )}
      </span>
    </div>
  )
}
type Act = { toy: string; dir: number; twin: boolean }
export function CogCircus({ round, win }: GameProps) {
  const n = round % 3
  const [saved, save] = useState<Act[]>([])
  const [filled, fill] = useState<number[]>([])
  const [size, select] = useState(machines[n][0][0])
  const [miss, mistake] = useState(-1)
  const [twin, swap] = useState(false)
  const [tested, test] = useState(false)
  const [flip, turn] = useState(0)
  const final = saved.length === 2
  const sockets = machines[n][Math.min(saved.length, 1)]
  // Respect a child working from the opposite end of the machine.
  const fitting = sockets.findIndex((v, i) => !filled.includes(i) && v === size)
  const next = fitting >= 0 ? fitting : sockets.findIndex((_, i) => !filled.includes(i))
  const complete = next < 0
  // A unit is the pitch diameter of the small gear. A pair replaces
  // a large wheel without shifting the drive or output spindle.
  const step = 19.2
  const end = (100 - step * (1 + sockets.reduce((a, b) => a + b, 0))) / 2
  const direction = (i: number) =>
    sockets.slice(0, i).every((_, j) => filled.includes(j))
      ? (-1) ** (1 + i + Number(twin && sockets.slice(0, i).includes(2)))
      : 0
  const dir = direction(sockets.length)
  function fit(i: number) {
    if (size !== sockets[i]) {
      mistake(i)
      return
    }
    fill([...filled, i])
    mistake(-1)
  }
  function keep(toy: string) {
    save([...saved, { toy, dir, twin }])
    swap(false)
    fill([])
    select(machines[n][1][0])
    test(false)
  }
  return (
    <Scene id="cog-circus">
      <div
        className="hb-card"
        style={{
          ...pos(50, 56, 98, 40),
          background: 'linear-gradient(#9b5353,#66314a)',
          borderColor: '#ffca63',
        }}
      />
      {saved.map((a, i) => (
        <Performer
          key={i}
          name={acts[n][i]}
          x={final ? 26 + 48 * i : 23}
          dir={a.dir * (-1) ** flip}
          toy={a.toy}
        />
      ))}
      {final ? (
        <>
          {saved.map((a, i) => (
            <div key={i} style={pos(26 + 48 * i, 57, 32)}>
              {a.twin ? (
                [-1, 1].map((d) => (
                  <span key={d} style={pos(50 + d * 25, 50, 50)}>
                    <Gear dir={d * a.dir * (-1) ** flip} />
                  </span>
                ))
              ) : (
                <Gear teeth={16} dir={a.dir * (-1) ** flip} />
              )}
            </div>
          ))}
          <Dock>
            <Tile name="Reverse act" act={() => turn(flip + 1)} hint={!flip}>
              <ArrowLeftRight />
            </Tile>
            <Tile go name="Take a bow" disabled={!flip} hint act={win} />
          </Dock>
        </>
      ) : (
        <>
          <Performer
            name={acts[n][saved.length]}
            x={saved.length ? 75 : 65}
            dir={dir}
            toy={complete ? props[n][0] : undefined}
          />
          <span
            style={{ ...pos(19, 22, 17), color: '#ffdc4a', filter: 'drop-shadow(.5cqmin .5cqmin #753334)' }}
          >
            {!saved.length && <KeyRound strokeWidth={3.5} />}
          </span>
          <span style={pos(end + step * 0.25, 56, step / 2)}>
            <Gear teeth={4} dir={1} />
          </span>
          <span style={pos(100 - end - step * 0.25, 56, step / 2)}>
            <Gear teeth={4} dir={dir} />
          </span>
          {sockets.map((v, i) => {
            const x = end + step * (0.5 + sockets.slice(0, i).reduce((a, b) => a + b, 0) + v / 2)
            const w = step * v,
              target = Math.max(19.2, w)
            const full = filled.includes(i)
            return (
              <button
                key={saved.length + '-' + i}
                aria-label={'Peg ' + (i + 1) + ' size ' + v}
                disabled={full}
                style={pos(x, 56, target)}
                onClick={() => fit(i)}
              >
                <span style={pos(50, 50, (100 * w) / target)}>
                  {full ? (
                    v === 2 && twin ? (
                      [-1, 1].map((d) => (
                        <span key={d} style={pos(50 + d * 25, 50, 50)}>
                          <Gear dir={-d * direction(i)} />
                        </span>
                      ))
                    ) : (
                      <Gear dir={direction(i)} teeth={v * 8} />
                    )
                  ) : (
                    <span
                      style={{
                        ...pos(50, 50, 93),
                        border: '1cqmin dashed #ffedba',
                        borderRadius: '50%',
                        background: '#542540',
                      }}
                    >
                      <span style={{ ...pos(50, 50, 28), borderRadius: '50%', background: '#ffe598' }} />
                      {miss === i && (
                        <span className="hb-shake" style={pos(50, 50, size === 1 ? 52 : 125)}>
                          <Gear teeth={size * 8} />
                        </span>
                      )}
                    </span>
                  )}
                </span>
                {next === i && miss < 0 && size === v && <Hand />}
              </button>
            )
          })}
          <Dock>
            {!complete ? (
              [1, 2].map((v) => (
                <Tile
                  key={v}
                  name={'Wheel ' + v}
                  selected={size === v}
                  hint={miss >= 0 ? v === sockets[miss] : size !== sockets[next] && v === sockets[next]}
                  act={() => {
                    select(v)
                    mistake(-1)
                  }}
                >
                  <span style={pos(50, 50, v === 1 ? 48 : 78)}>
                    <Gear teeth={v * 8} />
                  </span>
                </Tile>
              ))
            ) : (
              <>
                <Tile
                  name="Swap gears"
                  act={() => {
                    swap(!twin)
                    test(true)
                  }}
                  hint={!tested}
                >
                  {twin ? (
                    <Gear teeth={16} />
                  ) : (
                    <>
                      {[29, 71].map((x) => (
                        <span key={x} style={pos(x, 50, 41)}>
                          <Gear />
                        </span>
                      ))}
                    </>
                  )}
                </Tile>
                {props[n].map((toy, i) => (
                  <Tile
                    key={toy}
                    name={'Balance ' + toy}
                    disabled={!tested}
                    act={() => keep(toy)}
                    hint={tested && i === 0}
                  >
                    <Art name={toy} />
                  </Tile>
                ))}
              </>
            )}
          </Dock>
        </>
      )}
    </Scene>
  )
}
