import { useState } from 'react'
import { Undo2, RefreshCw, Shell, Flower2, ArrowLeft } from 'lucide-react'
import { Art, type GameProps, sfx, useStageHint } from '../../kit'
import { Scene, Tile, Dock, Hand, Face, pos, seq, clamp, StampPad, type Point } from './shared'
const fillings = [
  'strawberry',
  'chocolate-bar',
  'peanuts',
  'blueberries',
  'cherries',
  'chestnut',
  'grapes',
  'pineapple',
  'kiwi-fruit',
]
const colors = [
  ['#ffdea6', '#ee9d4c'],
  ['#dc9c67', '#aa572d'],
  ['#ffb3af', '#ed7872'],
]
const ears = [
  'M-13 12 Q-23 -20 0 -21 Q23 -20 13 12',
  'M-10 12 C-25 -50 24 -50 10 12',
  'M-15 12 Q-10 -52 15 12',
]
function Dough({ tips, tint, fold = -1 }: { tips: number[]; tint: string; fold?: number }) {
  return (
    <svg viewBox="0 0 100 76" preserveAspectRatio="none" aria-hidden className="hb-shade">
      <g stroke="#9c5035" strokeWidth="2" fill={tint}>
        {tips.map((e, i) =>
          e < 0 ? null : (
            <g
              key={i + '-' + e}
              transform={'translate(' + (25 + i * 50) + ' 18) rotate(' + (i ? 20 : -20) + ')'}
            >
              <path d={ears[e]} />
              <path d={ears[e]} fill="#fa976e" transform="scale(.56 .7)" stroke="none" />
            </g>
          ),
        )}
        <path d="M4 48C-2 0 102 -11 96 48C94 72 76 72 50 72S7 74 4 48Z" />
        <path d="M7 51Q16 66 50 65T93 51Q94 72 50 71T7 51" fill="#99392644" stroke="none" />
        <path d="M19 29Q23 19 39 17" stroke="#fff1bc" strokeWidth="5" strokeLinecap="round" fill="none" />
        {fold === 0 && (
          <path
            transform="translate(0 3) scale(1 .8)"
            d="M13 46C9 6 91 0 88 43 C86 67 22 69 25 37C27 20 73 18 70 39C69 49 45 53 44 38"
            fill="none"
            stroke="#ae5833"
            strokeWidth="5"
          />
        )}
        {fold === 1 && <path d="M5 46Q27 29 38 51Q50 29 62 51Q74 30 95 46Q95 74 51 72T5 46" />}
      </g>
      <Face x={50} y={57} s={1.2} />
    </svg>
  )
}
function foldPoint(i: number, total: number, fold: number) {
  // Read each curved row from left to right, like the fillings on the worktop.
  const rows = Math.ceil(Math.sqrt(total / 5))
  const cols = Math.ceil(total / rows)
  const row = Math.floor(i / cols)
  const t = ((i % cols) + 0.5) / Math.min(cols, total - row * cols)
  const arc = Math.sin(t * Math.PI)
  if (rows === 1)
    return { x: 17 + t * 66, y: fold ? 43 - arc * 14 : 26 + arc * 11, size: Math.min(15, 65 / cols) }
  return {
    x: 17 + t * 66,
    y: 34 + (row - (rows - 1) / 2) * (31 / rows) + (fold ? -1 : 1) * (arc - 0.5) * 9,
    size: Math.min(22 / rows, 65 / cols),
  }
}
export function BunnyBuns({ round, win }: GameProps) {
  const n = round % 3
  const [stage, next] = useState(0)
  const [tips, pull] = useState([-1, -1])
  const [tool, choose] = useState(0)
  const [bits, add] = useState<(Point & { name: string })[]>([])
  const [fold, wrap] = useState(-1)
  const [turns, bake] = useState(0)
  const [opened, open] = useState(0)
  const ready = turns >= 2 + (n % 2)
  const peek = opened % 2 === 1
  const sized = stage === 3 ? 0.73 + Math.min(turns, 3) * 0.07 : 1
  const size = pos(50, stage === 3 ? 49 : 47, [65, 71, 79][n] * sized, [52, 46, 43][n] * sized)
  const tint = colors[n][ready ? 1 : 0]
  const flavors = [0, 1, 2].map((i) => fillings[(n * 3 + i + Math.floor(round / 3)) % fillings.length])
  const ordered = [...bits].sort((a, b) => a.x - b.x || a.y - b.y)
  const shape = (side: number) => {
    sfx('pop', { pitch: side ? 1.08 : 0.94, vol: 0.72 })
    pull(tips.map((tip, j) => (side === j ? (tip + 1) % 3 : tip)))
  }
  useStageHint(stage === 1 ? 'bunny-fill' : stage === 3 ? 'bunny-oven' : undefined, stage === 1 ? flavors[0] : undefined)
  const bun = (
    <>
      <Dough tips={tips} tint={tint} fold={fold} />
      {bits.map((bit, i) => {
        const p = fold < 0 ? { ...bit, size: 15 } : foldPoint(ordered.indexOf(bit), bits.length, fold)
        return (
          <span
            key={i}
            style={{ ...pos(p.x, p.y, p.size, (p.size * 4) / 3), transition: 'left .4s,top .4s' }}
          >
            <Art name={bit.name} className="hb-pop hb-filling" />
          </span>
        )
      })}
    </>
  )
  return (
    <Scene id="bunny-buns">
      {stage === 3 ? (
        <div className="hb-oven" style={pos(50, 41, 95, 71)}>
          {seq(2 + (n % 2)).map((i) => (
            <span
              key={i}
              style={{
                ...pos(36 + i * 14, 3, 8, 11),
                borderRadius: '50%',
                background: turns > i ? '#fb7137' : '#6c4265',
                border: '.6cqmin solid white',
              }}
            />
          ))}
          {turns > 0 && <Art name="droplet" className="hb-steam" key={turns} style={pos(22, 31, 9)} />}
        </div>
      ) : (
        <>
          <Art name="rabbit-face" className="hb-bob" style={pos(13, 13, 22)} />
          <div
            className="hb-card"
            style={{ ...pos(50, 57, 90, 35), borderRadius: '50%', background: '#d9effc' }}
          />
        </>
      )}
      {stage === 1 ? (
        <StampPad
          name="Add filling"
          style={size}
          snap={(p) => ({ x: clamp(p.x, 24, 76), y: clamp(p.y, 31, 56) })}
          stamp={(p) => add([...bits, { ...p, name: flavors[tool] }])}
        >
          {bun}
          {!bits.length && <Hand />}
        </StampPad>
      ) : (
        <button
          aria-label="Peek inside bun"
          disabled={stage !== 4}
          onClick={() => {
            sfx(opened % 2 ? 'pop' : 'chomp', { vol: 0.78 })
            open(opened + 1)
          }}
          style={{ ...size, transition: 'height .5s,width .5s' }}
        >
          {peek ? (
            <>
              <span className="hb-pop" style={pos(50, 50, 73)}>
                <Dough tips={tips} tint={tint} fold={fold} />
                <Art
                  name={ordered[Math.floor(opened / 2) % bits.length].name}
                  className="hb-bun-center"
                  style={pos(50, 13, 37, 48)}
                />
              </span>
              {[-1, 1].map((d) => (
                <span
                  key={d}
                  style={{
                    ...pos(50 + d * 49, 73, 28, 48),
                    background: tint,
                    border: '.8cqmin solid #a34a24',
                    borderRadius: d === 1 ? '12% 90% 50% 12%' : '90% 12% 12% 50%',
                  }}
                >
                  {ordered
                    .filter((_, j) => (j < ordered.length / 2 ? -1 : 1) === d)
                    .map((bit, j, side) => {
                      const columns = Math.ceil(Math.sqrt(side.length / 3))
                      const rows = Math.ceil(side.length / columns)
                      const row = Math.floor(j / columns)
                      const rowSize = Math.min(columns, side.length - row * columns)
                      const size = Math.min(36, 76 / columns, 89 / rows)
                      return (
                        <Art
                          name={bit.name}
                          className="hb-bun-slice"
                          key={j}
                          style={pos(
                            50 - d * (columns > 1 ? 6 : 14) + ((j % columns) - (rowSize - 1) / 2) * size,
                            55 + (row - (rows - 1) / 2) * size * 0.82,
                            size,
                            size * 0.82,
                          )}
                        />
                      )
                    })}
                </span>
              ))}
            </>
          ) : (
            bun
          )}
          {stage === 4 && !opened && <Hand />}
        </button>
      )}
      {stage === 0 &&
        tips.map((tip, i) => (
          <button
            key={i}
            aria-label={'Shape ear ' + (i + 1)}
            style={pos(50 + (i ? 1 : -1) * (21 + n * 1.7), 24, 23, 32)}
            onClick={() => shape(i)}
          >
            {tip < 0 && (
              <span
                className="hb-ear-guide"
                style={{
                  ...pos(50, 50, 65, 69),
                  rotate: (i ? 20 : -20) + 'deg',
                }}
              />
            )}
          </button>
        ))}
      <Dock>
        {stage === 0 ? (
          <>
            {tips.map((v, i) => (
              <Tile key={i} name={'Paw ' + (i + 1)} hint={tips.indexOf(-1) === i} act={() => shape(i)}>
                <Dough tips={i ? [-1, (v + 1) % 3] : [(v + 1) % 3, -1]} tint={tint} />
              </Tile>
            ))}
            <Tile go name="Fill bun" disabled={tips.includes(-1)} hint act={() => next(1)}>
              <Art name="spoon" />
            </Tile>
          </>
        ) : stage === 1 ? (
          <>
            <Tile name="Undo filling" disabled={!bits.length} act={() => { sfx('undo', { vol: 0.7 }); add(bits.slice(0, -1)) }}>
              <Undo2 />
            </Tile>
            {seq(3).map((i) => (
              <Tile key={i} name={'Filling ' + flavors[i]} selected={tool === i} act={() => choose(i)}>
                <Art name={flavors[i]} />
              </Tile>
            ))}
            <Tile go name="Fold bun" disabled={!bits.length} hint later act={() => next(2)}>
              <Art name="gloves" />
            </Tile>
          </>
        ) : stage === 2 ? (
          <>
            <Tile
              name="Edit fillings"
              act={() => {
                wrap(-1)
                next(1)
              }}
            >
              <ArrowLeft />
            </Tile>
            {[Shell, Flower2].map((Icon, i) => (
              <Tile
                key={i}
                name={i ? 'Fold petals' : 'Fold spiral'}
                hint={i === 0 && fold < 0}
                selected={fold === i}
                act={() => wrap(i)}
              >
                <Icon />
              </Tile>
            ))}
            <Tile go name="Start oven" hint disabled={fold < 0} act={() => next(3)} />
          </>
        ) : stage === 3 ? (
          <>
            <Tile name="Turn oven knob" hint={!ready} act={() => bake(turns + 1)}>
              <RefreshCw
                style={{ transform: 'rotate(' + turns * 70 + 'deg)', transition: 'transform .3s' }}
              />
            </Tile>
            <Tile go name="Take out" disabled={!ready} hint act={() => next(4)}>
              <Art name="gloves" />
            </Tile>
          </>
        ) : (
          <Tile
            go
            name="Serve"
            hint
            disabled={!opened}
            act={() => {
              if (!peek) open(opened + 1)
              win()
            }}
          />
        )}
      </Dock>
      {stage === 1 && (
        <button className="hb-tile" aria-label="Reshape" style={pos(88, 12, 19.2)} onClick={() => next(0)}>
          <ArrowLeft />
        </button>
      )}
    </Scene>
  )
}
