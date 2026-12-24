import { useState } from 'react'
import { CloudRain, Snowflake, Hammer, Sun, Moon } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { asset } from '../../assets'
import { Scene, Tile, Dock, Hand, Tick, pos, seq, dyes } from './shared'
type Stone = { seed: string; layers: boolean[] }
const seeds = [
  'crescent-moon',
  'star',
  'sunflower',
  'ribbon',
  'butterfly',
  'four-leaf-clover',
  'tulip',
  'spiral-shell',
  'comet',
]
function Gems({ seed, layers }: { seed: string; layers: boolean[] }) {
  return (
    <svg viewBox="0 0 100 80" className="hb-shade" aria-hidden>
      {layers.map((snow, i) => {
        const x = 50 + (i - (layers.length - 1) / 2) * (76 / layers.length)
        const h = (snow ? 39 : 62) + (i % 2) * 9
        return (
          <g key={i} transform={'translate(' + x + ' 73) rotate(' + (i - (layers.length - 1) / 2) * 7 + ')'}>
            <g className="hb-pop">
              <path
                d={snow ? `M-12 0V-${h - 19}L0 -${h}L12 -${h - 19}V0Z` : `M-11 0V-${h - 12}q11 -21 22 0V0Z`}
                fill={dyes[(seeds.indexOf(seed) + i) % dyes.length]}
                stroke="#fff9cd"
                strokeWidth="2"
              />
              <path d={`M-10 -1V-${h - 14}L0 -${h - 3}V-1Z`} fill="#fff6" />
              <path d={`M4 -2V-${h - 13}L11 -${h - 20}V-2Z`} fill="#49226166" />
              <image href={asset('pieces/' + seed + '.svg')} x="-10" y={-h * 0.61} width="20" height="20" />
            </g>
          </g>
        )
      })}
      <path
        d="M5 67L25 63L41 69L64 63L79 68L95 62L89 76H12Z"
        fill="#6c456c"
        stroke="#ffe48e"
        strokeWidth="2"
      />
    </svg>
  )
}
function StoneArt({ n, stone, crack, goal }: { n: number; stone: Stone; crack: number; goal: number }) {
  const { seed, layers } = stone
  const step = layers.length
  const shape = [
    'M10 60Q-4 14 50 9Q105 14 90 60Q87 80 50 80T10 60Z',
    'M8 52L24 15L65 8L93 35L83 72L40 82L16 71Z',
    'M6 48Q18 7 47 17Q92 2 94 52Q84 88 47 75Q7 89 6 48Z',
  ][n]
  return (
    <svg viewBox="0 0 100 90" aria-hidden className="hb-shade">
      <ellipse cx="50" cy="72" rx="50" ry="15" fill="#633152" stroke="#ffba46" strokeWidth="4" />
      <path
        d={shape}
        stroke="#792f4e"
        strokeWidth="3"
        fill={['#ff8531', '#ec5d38', '#c64a56', '#863e68', '#563c68'][Math.ceil((step * 4) / goal)]}
      />
      <path
        d="M23 32L42 20L60 23L73 19"
        fill="none"
        stroke="#ffd679"
        opacity=".8"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {layers.map((ice, i) => (
        <ellipse
          key={i}
          cx="50"
          cy={36 + i * 8}
          rx={38 - i * 0.6}
          ry="9"
          stroke={ice ? '#83f8ff' : '#ffe6b4'}
          fill="none"
          strokeWidth="2"
        />
      ))}
      {seed &&
        seq(4).map((i) => (
          <image
            key={i}
            href={asset('pieces/' + seed + '.svg')}
            x={18 + i * 16}
            y={38 + (i % 2) * 12}
            width="15"
            height="15"
          />
        ))}
      {!!step && (
        <path
          d="M58 10L45 31L55 39L44 55L53 64L43 78"
          pathLength="100"
          strokeDasharray={(100 * step) / goal + ' 100'}
          stroke={goal === step ? '#fff5b4' : '#633252'}
          strokeWidth={crack ? 7 : 3}
          fill="none"
        />
      )}
      {crack === 1 && (
        <path d="M51 40L68 52L84 41M48 51L34 54L14 47" stroke="#ffda75" strokeWidth="5" fill="none" />
      )}
    </svg>
  )
}
export function CrystalForge({ round, win }: GameProps) {
  const n = round % 3
  const [saved, keep] = useState<Stone[]>([])
  const [seed, add] = useState('')
  const [layers, cool] = useState<boolean[]>([])
  const [crack, split] = useState(0)
  const [favorite, place] = useState(-1)
  const [light, lamp] = useState(0)
  const goal = 2 + n + saved.length
  const stone = { seed, layers }
  const full = goal === layers.length
  const open = crack === 2
  const night = light % 2 === 1
  function finish() {
    keep([...saved, stone])
    add('')
    cool([])
    split(0)
  }
  return (
    <Scene id="crystal-forge">
      {saved.length === 2 ? (
        <>
          <div
            style={{
              ...pos(50, 50, 100),
              background: night ? '#43256580' : '#ffffaa24',
              borderRadius: '30%',
            }}
          />
          <Art name="dragon-face" className="hb-bob" style={pos(50, 58, 39)} />
          <Art name={night ? 'crescent-moon' : 'sun'} className="hb-bob" style={pos(13, 14, 20)} />
          <span
            style={{
              ...pos(44, 23, 61, 24),
              clipPath: 'polygon(0 41%,100% 12%,96% 99%)',
              background: night ? '#bbdcffac' : '#fff79dcb',
            }}
          />
          <svg style={pos(50, 35, 54, 30)} viewBox="0 0 100 50" aria-hidden>
            <path
              d="M10 45L1 11L31 26L50 4L69 26L99 11L90 45Z"
              fill="#ffb534"
              stroke="#ffed86"
              strokeWidth="4"
            />
          </svg>
          {saved.map((s, i) => (
            <div key={i}>
              <span
                style={{
                  ...pos(50 + i * 29, 12, 23, 17),
                  filter: night ? 'hue-rotate(110deg) brightness(1.3)' : 'sepia(.4) brightness(1.35)',
                }}
              >
                <Gems {...s} />
              </span>
              <button
                aria-pressed={i === favorite}
                aria-label={'Crown ' + (i + 1)}
                style={{
                  ...pos(favorite === i ? 50 : i ? 71 : 29, favorite === i ? 29 : 34, 20),
                  transition: 'left .4s,top .4s',
                }}
                onClick={() => place(i)}
              >
                <Gems {...s} />
                {favorite < 0 && !i && <Hand />}
              </button>
            </div>
          ))}
          <Dock>
            <Tile name="Switch light" hint={favorite >= 0 && !light} act={() => lamp(light + 1)}>
              {night ? <Sun /> : <Moon />}
            </Tile>
            <Tile go name="Fly" disabled={favorite < 0 || !light} hint act={win} />
          </Dock>
        </>
      ) : (
        <>
          <Art name="dragon-face" className="hb-bob" style={pos(15, 15, 24)} />
          {saved.length > 0 && (
            <span style={pos(86, 13, 22)}>
              <Gems {...saved[0]} />
            </span>
          )}
          <span className="hb-card" style={pos(51, 11, 45, 13)}>
            {seq(goal).map((i) => (
              <span
                key={i}
                style={{ width: '8cqmin', height: '8cqmin', background: '#c5e0e4', borderRadius: '50%' }}
              >
                {i < layers.length && <Art name={layers[i] ? 'snowflake' : 'droplet'} />}
              </span>
            ))}
          </span>
          {open ? (
            <span className="hb-pop" style={pos(50, 47, 63, 55)}>
              <Gems {...stone} />
            </span>
          ) : (
            <>
              <button
                aria-label="Chip stone"
                style={pos(50, 47, 67, 56)}
                disabled={!full}
                onClick={() => split(crack + 1)}
              >
                <StoneArt stone={stone} goal={goal} n={n} crack={crack} />
                {full && (
                  <>
                    <span className="hb-shake" key={crack} style={pos(65, 35, 31)}>
                      <Hammer fill="#ffcb5b" stroke="#403451" />
                    </span>
                    <Hand />
                  </>
                )}
              </button>
              {!!layers.length && (
                <span className="hb-card" style={pos(84, 62, 27, 23)}>
                  <Gems {...stone} />
                </span>
              )}
            </>
          )}
          <Dock>
            {open ? (
              <Tile go name="Keep crystals" act={finish} hint />
            ) : !seed ? (
              seq(3).map((i) => (
                <Tile key={i} name={'Mineral ' + (i + 1)} hint={!i} act={() => add(seeds[n * 3 + i])}>
                  <Art name={seeds[n * 3 + i]} />
                </Tile>
              ))
            ) : !full ? (
              <>
                <Tile name="Rain" act={() => cool([...layers, false])} hint>
                  <CloudRain />
                </Tile>
                <Tile name="Snow" act={() => cool([...layers, true, true].slice(0, goal))}>
                  <Snowflake />
                </Tile>
              </>
            ) : (
              <Tick />
            )}
          </Dock>
        </>
      )}
    </Scene>
  )
}
