import { useId, useState } from 'react'
import { Eye, RotateCw, Heart, ArrowLeftRight } from 'lucide-react'
import { Art, type GameProps, useStageHint } from '../../kit'
import { Scene, Tile, Dock, Hand, Tick, Face, pos, seq, dyes } from './shared'
type Skin = { type: number; flip: boolean; color: number }
type Friend = { body: Skin; fin: Skin }
const bare: Skin = { type: -1, flip: false, color: 5 }
const patternName = (type: number, flip: boolean) =>
  ['spots', flip ? 'horizontal stripes' : 'vertical stripes', flip ? 'upward arches' : 'downward curves'][
    type
  ]
const describe = (body: Skin, fin: Skin) =>
  'body with ' + patternName(body.type, body.flip) + ', fins with ' + patternName(fin.type, fin.flip)
function Pattern({ skin, id }: { skin: Skin; id: string }) {
  const size = skin.type === 2 ? 20 : 17
  return (
    <pattern
      id={id}
      width={size}
      height={size}
      patternUnits="userSpaceOnUse"
      patternTransform={skin.flip ? 'rotate(' + (skin.type === 1 ? 90 : 180) + ')' : ''}
    >
      <rect width={size + 0.5} height={size + 0.5} fill={dyes[skin.color]} />
      {skin.type === 0 ? (
        <circle cx="8" cy="8" r="5.6" fill="#613568" />
      ) : skin.type === 1 ? (
        <path d="M6 0V18" stroke="#613568" strokeWidth="7" />
      ) : skin.type === 2 ? (
        <path d="M-1 3Q10 26 21 3" fill="none" stroke="#613568" strokeWidth="5" />
      ) : null}
    </pattern>
  )
}
function Shell({ skin }: { skin: Skin }) {
  const id = useId()
  return (
    <svg viewBox="0 0 64 64" aria-hidden>
      <defs>
        <Pattern skin={skin} id={id} />
      </defs>
      <path
        d="M5 32 Q-2 16 13 14Q16 3 28 8Q46 -3 51 15Q68 17 58 34L42 56Q31 62 20 56Z"
        stroke="#fff"
        strokeWidth="3"
        fill={'url(#' + id + ')'}
      />
    </svg>
  )
}
function Cuttle({
  body,
  fin = body,
  hidden = false,
  kind = 0,
}: {
  body: Skin
  fin?: Skin
  hidden?: boolean
  kind?: number
}) {
  const id = useId()
  return (
    <svg viewBox="0 0 100 90" aria-hidden className="hb-shade">
      <defs>
        <Pattern id={id} skin={body} />
        <Pattern id={id + 'f'} skin={fin} />
      </defs>
      <g fill={'url(#' + id + 'f)'} stroke="#fff6da" strokeWidth="2.7" opacity={hidden ? 0.1 : 1}>
        {seq(5).map((i) => (
          <path key={i} d={`M${18 + 14 * i} 55q-7 36 8 26l4 -23`} />
        ))}
        {[-1, 1].map((s) => (
          <path
            key={s}
            transform={s === 1 ? '' : 'translate(100) scale(-1 1)'}
            d={
              kind === 1
                ? 'M24 24Q-6 -4 5 41Q-4 64 25 62Z'
                : kind === 2
                  ? 'M26 27Q-3 22 7 39Q-4 52 24 62Z'
                  : 'M27 21Q-4 27 7 43Q-1 57 23 62Z'
            }
          />
        ))}
      </g>
      <path
        d="M17 53Q15 6 50 4Q85 6 83 53Q83 71 50 70Q17 71 17 53"
        fill={hidden ? 'none' : 'url(#' + id + ')'}
        stroke={hidden ? 'white' : '#743250'}
        strokeDasharray={hidden ? '4 5' : ''}
        strokeWidth="2.8"
      />
      {kind > 0 && <path d="M38 5Q49 -7 62 5Q56 19 38 5" fill={'url(#' + id + 'f)'} />}
      <ellipse cx="50" cy="50" rx="25" ry="15" fill="#ffefdb" />
      <Face x={50} y={48} s={1.4} />
    </svg>
  )
}
export function CuttleClub({ round, win }: GameProps) {
  const n = round % 3
  const [friends, save] = useState<Friend[]>([])
  const [body, borrow] = useState<Skin | null>(null)
  const [reef, visit] = useState(-1)
  const [type, lift] = useState(-1)
  const [flip, rotate] = useState(false)
  const [hidden, hide] = useState(false)
  const [miss, bubble] = useState(0)
  const [lead, follow] = useState(-1)
  const [mix, exchange] = useState(false)
  const [won, heart] = useState(false)
  const pool = friends.length
  const delayed = (pool > 0 || !!body || round > 0) && !miss
  useStageHint(pool === 2 ? 'cuttle-lead' : undefined)
  const reefs = seq(n + pool === 0 ? 2 : 3).map((i) => {
    const type = (i + n + pool + Math.floor(round / 3)) % 3
    return { type, color: (n + i + pool * 2) % 6, flip: !!type && n + pool > 0 && (n === 2 || type === 1) }
  })
  const target = reefs[reef]
  const skin = { type, flip, color: target?.color ?? bare.color }
  const wrong = target && type !== target.type
  const aligned = target && !wrong && flip === target.flip
  function surface() {
    if (body) {
      save([...friends, { body, fin: target }])
      borrow(null)
    } else borrow(target)
    hide(false)
    lift(-1)
    visit(-1)
    rotate(false)
    bubble(0)
  }
  return (
    <Scene id="cuttle-club">
      <span className="hb-sr" role="status" aria-atomic="true">
        {pool === 2
          ? lead < 0
            ? 'Two friends ready.'
            : 'Friend ' +
              (lead + 1) +
              ' leads, ' +
              describe(friends[lead].body, friends[mix ? 1 - lead : lead].fin) +
              (mix ? '. Fins traded.' : '. Original fins.')
          : hidden
            ? 'Hidden in ' + patternName(type, flip) + '!'
            : !target
              ? 'Choose a reef.'
              : 'Reef with ' +
                patternName(target.type, target.flip) +
                '. ' +
                (type < 0
                  ? 'Choose a skin.'
                  : 'Skin with ' +
                    patternName(type, flip) +
                    '. ' +
                    (aligned ? 'A match!' : miss ? 'Try another pattern or turn it.' : ''))}
      </span>
      {pool === 2 ? (
        <>
          {won && (
            <span style={{ ...pos(50, 34, 84, 71), color: '#75368d' }}>
              <Heart fill="#9e62d7aa" strokeDasharray="1 1" />
            </span>
          )}
          <span key={lead + '-' + mix} className="hb-pop" style={pos(50, 31, 56)}>
            <Cuttle
              body={friends[lead]?.body ?? bare}
              fin={friends[mix ? 1 - lead : lead]?.fin}
              kind={lead < 0 ? 0 : 1 + ((n + lead) % 2)}
            />
            {mix && (
              <span className="hb-mixed-fin" style={pos(97, 60, 33)}>
                <Shell skin={friends[1 - lead].fin} />
              </span>
            )}
          </span>
          {friends.map((f, i) => (
            <button
              key={i}
              aria-label={'Lead friend ' + (i + 1) + ', ' + describe(f.body, f.fin)}
              aria-pressed={i === lead}
              style={pos(28 + 44 * i, 64, i === lead ? 32 : 25)}
              onClick={() => follow(i)}
            >
              <Cuttle {...f} kind={1 + ((n + i) % 2)} />
              {!i && lead < 0 && <Hand />}
            </button>
          ))}
          <Dock>
            <Tile name="Trade fins" selected={mix} disabled={lead < 0} act={() => exchange(!mix)}>
              <ArrowLeftRight />
            </Tile>
            <Tile
              go
              name="Ink heart"
              disabled={lead < 0}
              hint
              act={() => {
                heart(true)
                win()
              }}
            >
              <Heart />
            </Tile>
          </Dock>
        </>
      ) : (
        <>
          <div className="hb-reef" style={pos(50, 28, 66, 50)}>
            {target && (
              <svg viewBox="0 0 100 80" aria-hidden>
                <defs>
                  <Pattern id="hb-water" skin={target} />
                </defs>
                <ellipse cx="50" cy="40" rx="54" ry="41" fill="url(#hb-water)" />
              </svg>
            )}
          </div>
          <button
            key={miss}
            className={miss ? 'hb-shake' : ''}
            style={pos(50, 28, 42)}
            aria-label="Pop out"
            disabled={!hidden}
            onClick={surface}
          >
            <Cuttle body={skin} hidden={hidden} />
            {hidden && <Hand />}
            {miss > 0 &&
              !aligned &&
              [0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="hb-bob"
                  style={{
                    ...pos(97 - (i % 2) * 13, 14 + 14 * i, 13),
                    background: '#95ffffa6',
                    border: '.6cqmin solid white',
                    borderRadius: '50%',
                  }}
                />
              ))}
          </button>
          {friends.map((f, i) => (
            <span key={i} style={pos(12, 13, 22)}>
              <Cuttle {...f} kind={1 + (n % 2)} />
            </span>
          ))}
          {body && (
            <span style={pos(88, 15, 21)}>
              <Cuttle body={body} fin={bare} kind={1 + ((n + pool) % 2)} />
            </span>
          )}
          {miss > 0 && !aligned && !hidden && (
            <span className="hb-card hb-compare" style={pos(88, 39, 21, 31)}>
              <span style={pos(50, 26, 77, 50)}>
                <Shell skin={target} />
              </span>
              <span style={pos(50, 75, 77, 50)}>
                <Shell skin={skin} />
              </span>
            </span>
          )}
          <Dock y={64}>
            {reefs.map((r, i) => {
              const used = r.type === body?.type
              return (
                <Tile
                  key={i}
                  name={'Reef ' + (i + 1) + ', ' + patternName(r.type, r.flip)}
                  selected={reef === i}
                  act={() => {
                    visit(i)
                    bubble(0)
                  }}
                  disabled={used || hidden}
                  hint={!target && i === reefs.findIndex((v) => v.type !== body?.type)}
                  later={delayed}
                >
                  <Shell skin={r} />
                  {used && <Tick />}
                </Tile>
              )
            })}
          </Dock>
          <Dock>
            {seq(3).map((i) => (
              <Tile
                key={i}
                name={'Skin ' + (i + 1) + ', ' + patternName(i, i === type && flip)}
                selected={type === i}
                disabled={!target || hidden}
                act={() => {
                  lift(i)
                  rotate(false)
                }}
                hint={wrong && target.type === i}
                later={delayed}
              >
                <Shell skin={{ type: i, color: target?.color ?? 1, flip: i === type && flip }} />
              </Tile>
            ))}
            <Tile
              name="Turn skin"
              disabled={type <= 0 || hidden}
              hint={!wrong && !aligned}
              later={delayed}
              act={() => rotate(!flip)}
            >
              <RotateCw />
            </Tile>
            <Tile
              name="Hide"
              go
              disabled={!target || type < 0 || hidden}
              hint={aligned}
              later={delayed}
              act={() => (aligned ? hide(true) : bubble(miss + 1))}
            >
              <Eye />
            </Tile>
          </Dock>
        </>
      )}
    </Scene>
  )
}
