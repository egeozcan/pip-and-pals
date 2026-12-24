import { useState } from 'react'
import { Undo2, Stamp, BookHeart } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { Scene, Tile, Dock, Hand, pals, pos, seq, dyes, clamp, StampPad, type Point } from './shared'
type Print = Point & { tool: number }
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
function Mark({ n, tool, x, y }: Print & { n: number }) {
  const size = [23, 18, 14][n]
  return (
    <>
      {seq(n + 1).map((i) => {
        const offset = i - n / 2
        return (
          <span
            key={i}
            className="hb-pop"
            style={{
              ...pos(x + (n === 2 ? offset * 12 : 0), y + offset * (n === 1 ? 23 : 14), size, size * 1.16),
              background: dyes[tool + n],
              borderRadius: tool === 0 ? '50%' : tool === 1 ? '27%' : '48% 12%',
              border: '.55cqmin solid #fff3a8',
              boxShadow: '0 .6cqmin #832c55',
              rotate: i * 17 - 9 + 'deg',
            }}
          >
            <Art name={motifs[n * 3 + tool]} size="93%" />
          </span>
        )
      })}
    </>
  )
}
export function StampPost({ round, win }: GameProps) {
  const n = round % 3
  const [tool, ink] = useState(0)
  const [prints, press] = useState<Print[]>([])
  const [printed, show] = useState(false)
  const [friend, send] = useState(-1)
  const [flips, flip] = useState(0)
  const [album, save] = useState(false)
  const reply = flips % 2 === 1
  const name = pals[n * 2 + friend]
  function card(mirror: boolean) {
    return (
      <span
        className="hb-post"
        style={{
          backgroundColor: mirror ? '#fff5cd' : ['#d0ecd1', '#aee7fa', '#615394'][n],
          transform: mirror ? 'scaleX(-1)' : '',
        }}
      >
        {prints.map((p, i) => (
          <Mark key={i} {...p} n={n} />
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
              <span key={i} style={{ ...pos(26 + i * 48, 50, 45, 57), rotate: (i ? 6 : -5) + 'deg' }}>
                {card(true)}
                <Art name={i ? bonus[n * 2 + friend] : name} style={pos(86, 6, 36)} />
              </span>
            ))}
          </div>
          <Art name={name} style={pos(50, 19, 30)} />
        </>
      ) : (
        <>
          {!printed ? (
            <>
              <span style={pos(19, 9, 22, 17)}>{card(true)}</span>
              <Art name="bird" className="hb-bob" style={pos(79, 9, 17)} />
              <StampPad
                name="Ink block"
                style={pos(50, 48, 68, 56)}
                snap={(p) => ({ x: clamp(p.x, 22, 78), y: clamp(p.y, 26, 74) })}
                stamp={(p) => press([...prints, { ...p, tool }])}
              >
                {card(false)}
                {!prints.length && <Hand />}
              </StampPad>
              <Dock>
                <Tile name="Peel print" disabled={!prints.length} act={() => press(prints.slice(0, -1))}>
                  <Undo2 />
                </Tile>
                {seq(3).map((i) => (
                  <Tile key={i} name={'Stamp ' + (i + 1)} selected={tool === i} act={() => ink(i)}>
                    <span style={pos(50, 50, n ? 155 : 260)}>
                      <Mark n={n} x={50} y={50} tool={i} />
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
                  {card(true)}
                  {friend >= 0 && <Art name={reply ? bonus[n * 2 + friend] : name} style={pos(98, 7, 23)} />}
                  {reply && <span style={pos(4, 85, 32, 32)}>{card(true)}</span>}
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
                      <Tile key={i} name={'Send ' + (i + 1)} hint={!i} act={() => send(i)}>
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
