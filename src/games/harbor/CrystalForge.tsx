import { useState } from 'react'
import { CloudRain, Snowflake, Hammer, Sun, Moon, Undo2 } from 'lucide-react'
import { Art, type GameProps, note, sfx, useStageHint } from '../../kit'
import { asset } from '../../assets'
import { Scene, Tile, Dock, Hand, pos, seq, dyes } from './shared'
type Stone = { seed: string; layers: boolean[] }
const design = (s: Stone) =>
  s.seed +
  ' with ' +
  s.layers.map((snow) => (snow ? 'short pointed' : 'tall rounded')).join(', ') +
  ' crystals'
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
          opacity={step === goal ? 0.18 : 1}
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
            opacity={step === goal ? 0.32 : 1}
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
  useStageHint(saved.length === 2 ? 'forge-crown' : undefined)
  const minerals = seq(3).map((i) => seeds[(n * 3 + i + Math.floor(round / 3)) % seeds.length])
  const [seed, add] = useState('')
  const [layers, cool] = useState<boolean[]>([])
  const [steps, remember] = useState<number[]>([])
  const [crack, split] = useState(0)
  const [favorite, place] = useState(-1)
  const [light, lamp] = useState(0)
  const [flying, launch] = useState(false)
  const snowHint = (saved.length + steps.length + round) % 2 === 1
  const goal = 2 + n + saved.length
  const stone = { seed, layers }
  const full = goal === layers.length
  const open = crack === 2
  const night = light % 2 === 1
  function chill(snow: boolean) {
    sfx(snow ? 'sparkle' : 'splash', { vol: 0.72, pitch: 0.95 + layers.length * 0.08 })
    remember([...steps, layers.length])
    cool([...layers, ...Array(snow ? 2 : 1).fill(snow)].slice(0, goal))
  }
  function undo() {
    sfx('undo', { vol: 0.7 })
    if (crack) split(0)
    else if (steps.length) {
      cool(layers.slice(0, steps.at(-1)))
      remember(steps.slice(0, -1))
    } else add('')
  }
  function finish() {
    sfx('yay', { vol: 0.78 })
    keep([...saved, stone])
    add('')
    cool([])
    remember([])
    split(0)
  }
  return (
    <Scene id="crystal-forge">
      <span className="hb-sr" role="status" aria-atomic="true">
        {saved.length === 2
          ? (night ? 'Moonlight. ' : 'Sunlight. ') +
            (favorite < 0 ? 'Pick the crown center.' : 'Center ' + design(saved[favorite])) +
            (flying ? '. The crowned dragon takes flight!' : '')
          : !seed
            ? 'Choose a mineral.'
            : open
              ? design(stone)
              : seed +
                '. ' +
                layers.length +
                ' of ' +
                goal +
                ' layers cooled. ' +
                (full
                  ? crack
                    ? 'One more tap!'
                    : 'Tap the stone twice!'
                  : 'Rain adds one layer, snow adds up to two.')}
      </span>
      {saved.length === 2 ? (
        <>
          <div
            style={{
              ...pos(50, 50, 100),
              background: night ? '#43256580' : '#ffffaa24',
              borderRadius: '30%',
            }}
          />
          <Art name={night ? 'crescent-moon' : 'sun'} className="hb-bob" style={pos(13, 14, 20)} />
          <span
            style={{
              ...pos(44, 23, 61, 24),
              clipPath: 'polygon(0 41%,100% 12%,96% 99%)',
              background: night ? '#bbdcffac' : '#fff79dcb',
            }}
          />
          <div className={flying ? 'hb-takeoff' : ''} style={pos(50, 50, 100)}>
            {flying &&
              [-1, 1].map((d) => (
                <svg
                  key={d}
                  viewBox="0 0 80 70"
                  style={{ ...pos(50 + d * 30, 62, 36), scale: d + ' 1' }}
                  aria-hidden
                >
                  <path
                    d="M5 43Q14 4 73 4Q51 17 70 35Q45 21 51 49Q30 34 31 60L5 65Z"
                    fill="#70d475"
                    stroke="#246857"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                  <path d="M6 57Q36 23 66 8" stroke="#effb91" strokeWidth="4" fill="none" />
                </svg>
              ))}
            <Art name="dragon-face" style={pos(50, 58, 39)} />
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
                <button
                  aria-pressed={i === favorite}
                  aria-label={'Crown ' + (i + 1) + ', ' + design(s)}
                  disabled={flying}
                  style={{
                    ...pos(favorite === i ? 50 : i ? 75 : 25, favorite === i ? 25 : 34, 24),
                    transition: 'left .4s,top .4s',
                    filter: night ? 'hue-rotate(110deg) brightness(1.25) drop-shadow(0 0 1cqmin white)' : '',
                  }}
                  onClick={() => {
                    note(i ? 'G5' : 'E5', { type: 'bell', vol: 0.45 })
                    place(i)
                  }}
                >
                  <Gems {...s} />
                  {favorite < 0 && !i && <Hand />}
                </button>
              </div>
            ))}
          </div>
          <Dock>
            <Tile
              name="Switch light"
              disabled={flying}
              hint={favorite >= 0 && !light}
              act={() => {
                sfx('sparkle', { pitch: night ? 1.15 : 0.85, vol: 0.65 })
                lamp(light + 1)
              }}
            >
              {night ? <Sun /> : <Moon />}
            </Tile>
            <Tile
              go
              name="Fly"
              disabled={flying || favorite < 0 || !light}
              hint
              act={() => {
                sfx('whoosh', { vol: 0.8 })
                launch(true)
                win()
              }}
            />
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
                onClick={() => {
                  const next = crack + 1
                  sfx('thud', { vol: 0.7, pitch: 0.9 + next * 0.12 })
                  if (next === 2) sfx('sparkle', { vol: 0.85 })
                  split(next)
                }}
              >
                <StoneArt stone={stone} goal={goal} n={n} crack={crack} />
                {full && (
                  <>
                    <span className="hb-shake" key={crack} style={pos(76, 25, 30)}>
                      <Hammer fill="#ffcb5b" stroke="#403451" />
                    </span>
                    <Hand />
                  </>
                )}
              </button>
              {!!layers.length && (
                <>
                  <span className="hb-card" style={pos(84, 62, 27, 23)}>
                    <Gems {...stone} />
                  </span>
                  <span className="hb-weather" key={layers.length} style={pos(12, 41, 16, 29)}>
                    {layers.slice(steps.at(-1)).map((snow, i, weather) => (
                      <Art
                        key={i}
                        name={snow ? 'snowflake' : 'droplet'}
                        className="hb-rain"
                        style={pos(50, weather.length === 1 ? 50 : 26 + 48 * i, 80, 46)}
                      />
                    ))}
                  </span>
                </>
              )}
            </>
          )}
          <Dock>
            {seed && !open && (
              <Tile name="Undo forge step" act={undo}>
                <Undo2 />
              </Tile>
            )}
            {open ? (
              <Tile go name="Keep crystals" act={finish} hint />
            ) : !seed ? (
              seq(3).map((i) => (
                <Tile key={i} name={'Mineral ' + minerals[i]} hint={!i} act={() => { sfx('pop', { pitch: 0.96 + i * 0.1, vol: 0.75 }); add(minerals[i]) }}>
                  <Art name={minerals[i]} />
                </Tile>
              ))
            ) : !full ? (
              <>
                <Tile name="Rain" act={() => chill(false)} invite hint={!snowHint} later>
                  <CloudRain style={pos(50, 36, 61)} />
                  <Art name="droplet" style={pos(50, 81, 33)} />
                </Tile>
                <Tile name="Snow" act={() => chill(true)} invite hint={snowHint} later>
                  <Snowflake style={pos(50, 36, 61)} />
                  {seq(Math.min(2, goal - layers.length)).map((i, _, spaces) => (
                    <Art
                      key={i}
                      name="snowflake"
                      style={pos(spaces.length === 1 ? 50 : 32 + i * 36, 81, 33)}
                    />
                  ))}
                </Tile>
              </>
            ) : null}
          </Dock>
        </>
      )}
    </Scene>
  )
}
