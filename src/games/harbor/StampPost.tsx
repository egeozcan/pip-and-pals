import { useState } from 'react'
import { Undo2, Stamp, BookHeart, RotateCw, Maximize2, Minimize2 } from 'lucide-react'
import { Art, type GameProps, useStageHint } from '../../kit'
import { Scene, Tile, Dock, Hand, pals, pos, seq, dyes, clamp, StampPad, type Point } from './shared'
type Print = Point & { tool: number; angle: number; small: boolean }
const motifs = [
  'sunflower',
  'lady-beetle',
  'butterfly',
  'crab',
  'tropical-fish',
  'spiral-shell',
  'comet',
  'ringed-planet',
  'crescent-moon',
]
const bonus = ['tulip', 'honeybee', 'octopus', 'droplet', 'star', 'rocket']
function Mark({ n, tool, x, y, angle, small, gift }: Print & { n: number; gift?: string }) {
  const scale = small ? 0.63 : 1
  const size = [23, 18, 14][n] * scale
  return (
    <>
      {seq(n + 1).map((i) => {
        const offset = i - n / 2
        const row = (n === 1 ? 10 : 12) * offset * scale
        const col = n === 2 ? row : 0
        const dx = [col, -row, -col, row][angle]
        const dy = [row, col, -row, -col][angle]
        return (
          <span
            key={i}
            className={'hb-pop hb-print' + (gift ? ' hb-reply-print' : '')}
            style={{
              ...pos(x + dx, y + dy * 1.16, size, size * 1.16),
              background: dyes[tool + n],
              borderRadius: tool === 0 ? '50%' : tool === 1 ? '27%' : '48% 12%',
              border: '.55cqmin solid #fff3a8',
              boxShadow: '0 .6cqmin #832c55',
              rotate: angle * 90 + i * 17 - 9 + 'deg',
            }}
          >
            <Art name={gift || motifs[n * 3 + tool]} size="93%" />
          </span>
        )
      })}
    </>
  )
}
export function StampPost({ round, win }: GameProps) {
  const n = round % 3
  const [tool, ink] = useState(Math.floor(round / 3) % 3)
  const [angle, turn] = useState(0)
  const [small, shrink] = useState(false)
  const [prints, press] = useState<Print[]>([])
  const [printed, show] = useState(false)
  const [friend, send] = useState(-1)
  const [flips, flip] = useState(0)
  const [album, save] = useState(false)
  useStageHint(printed ? 'stamp-send' : undefined, pals[n * 2 + Math.max(0, friend)])
  const reply = flips % 2 === 1
  const name = pals[n * 2 + friend]
  function card(mirror: boolean, answer = false) {
    return (
      <span
        className="hb-post"
        style={{
          backgroundColor: answer ? '#ffe4f1' : mirror ? '#fff5cd' : ['#d0ecd1', '#aee7fa', '#615394'][n],
          transform: mirror ? 'scaleX(-1)' : '',
        }}
      >
        {prints.map((p, i) => (
          <Mark
            key={i}
            {...p}
            n={n}
            gift={answer && (prints.length - i) % 2 === 1 ? bonus[n * 2 + friend] : undefined}
          />
        ))}
      </span>
    )
  }
  return (
    <Scene id="stamp-post">
      {album ? (
        <>
          <div className="hb-card hb-album" style={pos(50, 55, 94, 62)}>
            {[0, 1].map((i) => (
              <span key={i} style={{ ...pos(26 + i * 48, 46, 44, 56), rotate: (i ? 6 : -5) + 'deg' }}>
                {card(true, !!i)}
                <Art name={i ? bonus[n * 2 + friend] : name} style={pos(50, 124, 30, 30)} />
              </span>
            ))}
          </div>
          <Art name={name} style={pos(50, 15, 26)} />
        </>
      ) : (
        <>
          {!printed ? (
            <>
              <span style={pos(19, 9, 22, 17)}>{card(true)}</span>
              <button
                aria-label="Turn stamp"
                className="hb-tile"
                style={pos(47, 10, 19.2)}
                onClick={() => turn((angle + 1) % 4)}
              >
                <RotateCw />
              </button>
              <button
                aria-label="Resize stamp"
                className="hb-tile"
                style={pos(69, 10, 19.2)}
                onClick={() => shrink(!small)}
              >
                {small ? <Maximize2 /> : <Minimize2 />}
              </button>
              <Art name="bird" className="hb-bob" style={pos(89, 10, 17)} />
              <StampPad
                name="Ink block"
                style={pos(50, 48, 68, 56)}
                snap={(p) => {
                  const edge = [14, 17, 22][n] * (small ? 0.63 : 1)
                  return { x: clamp(p.x, edge, 100 - edge), y: clamp(p.y, edge * 1.16, 100 - edge * 1.16) }
                }}
                stamp={(p) => press([...prints, { ...p, tool, small, angle }])}
              >
                {card(false)}
                {!prints.length && <Hand />}
              </StampPad>
              <Dock>
                <Tile name="Peel print" disabled={!prints.length} act={() => press(prints.slice(0, -1))}>
                  <Undo2 />
                </Tile>
                {seq(3).map((i) => (
                  <Tile key={i} name={'Stamp ' + motifs[n * 3 + i]} selected={tool === i} act={() => ink(i)}>
                    <span style={pos(50, 50, n ? 155 : 260)}>
                      <Mark n={n} x={50} y={50} tool={i} angle={angle} small={small} />
                    </span>
                  </Tile>
                ))}
                <Tile go name="Press card" hint later disabled={!prints.length} act={() => show(true)}>
                  <Stamp />
                </Tile>
              </Dock>
            </>
          ) : (
            <>
              <span
                style={pos(35, 10, 19)}
                key={'delivery-' + friend}
                className={friend < 0 ? 'hb-bob' : 'hb-mail'}
              >
                <Art name="bird" />
              </span>
              <span style={pos(64, 10, 18)}>{friend >= 0 ? <Art name={name} /> : <Art name="ribbon" />}</span>
              <button
                aria-label="Turn postcard"
                disabled={friend < 0}
                onClick={() => flip(flips + 1)}
                style={pos(50, 47, 70, 56)}
              >
                <span key={flips} className="hb-flip" style={pos(50, 50, 100)}>
                  {card(true, reply)}
                  {friend >= 0 && (
                    <Art name={reply ? bonus[n * 2 + friend] : name} style={pos(111, 12, 17)} />
                  )}
                  {reply && <span style={pos(-11, 85, 16, 16)}>{card(true)}</span>}
                </span>
                {friend >= 0 && !flips && <Hand />}
              </button>
              <Dock>
                {friend < 0 ? (
                  <>
                    <Tile name="Edit block" act={() => show(false)}>
                      <Undo2 />
                    </Tile>
                    {[0, 1].map((i) => (
                      <Tile key={i} name={'Send to ' + pals[n * 2 + i]} hint={!i} act={() => send(i)}>
                        <Art name={pals[n * 2 + i]} />
                      </Tile>
                    ))}
                  </>
                ) : (
                  <Tile
                    go
                    name="Keep both"
                    disabled={!flips}
                    hint
                    act={() => {
                      save(true)
                      win()
                    }}
                  >
                    <BookHeart />
                  </Tile>
                )}
              </Dock>
            </>
          )}
        </>
      )}
    </Scene>
  )
}
