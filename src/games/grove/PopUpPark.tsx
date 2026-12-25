import { useState } from 'react'
import { BookOpenCheck, Pencil, Tickets } from 'lucide-react'
import { Art, type GameProps, useStageHint } from '../../kit'
import { At, B, Finish, Piece, Spark, Stage, Svg, Undo, ink, palette, seq } from './shared'

const toys = [
  ['slide', 'swing', 'spring'],
  ['tunnel', 'swing', 'spring'],
  ['slide', 'mill', 'spring'],
]
const friends = [
  ['chipmunk', 'rabbit-face'],
  ['hedgehog', 'fox'],
  ['panda', 'hamster'],
]
const steps = [
  [0, 0, 0],
  [6, 0, -6],
  [5, -7, 5],
]
const seats: Record<string, number[]> = {
  slide: [76, 63],
  swing: [66, 48],
  spring: [59, 36],
  tunnel: [78, 63],
  mill: [78, 41],
}
type Fold = { ride: number; mirror: boolean }
function Ride({ type, i, tall = false }: { type: string; i: number; tall?: boolean }) {
  const color = palette[i % 6]
  return (
    <Svg>
      <ellipse cx="50" cy="90" rx="47" ry="7" fill="#573144" opacity=".22" />
      <path d="M4 86H94L87 96H10Z" fill="#ffffdf" stroke="#bc7547" strokeWidth="2" />
      <path d="M12 90H85" stroke="#bd865e" strokeWidth="2" strokeDasharray="4" />
      <g stroke={ink} strokeWidth="3" fill={color}>
        {type === 'slide' && (
          <>
            <path d="M12 84V27H33V86M15 68H32M15 54H32M15 40H32" fill="#ffbf40" />
            <path
              d={
                tall
                  ? 'M8 7H37Q47 75 94 76L90 88Q34 89 24 20H8Z'
                  : 'M8 23H36Q67 72 94 73L91 87Q55 86 24 36H8Z'
              }
            />
            <path d="M14 30H29Q56 74 84 78" stroke="white" opacity=".75" fill="none" strokeDasharray="4" />
          </>
        )}
        {type === 'swing' && (
          <>
            <path d="M7 86L19 17H80L93 86H82L72 25H27L17 86Z" />
            <path d="M32 22L48 67M65 22L81 67" stroke="#98512d" strokeWidth="4" />
            <rect x="39" y="65" width="50" height="9" rx="3" fill="#ffcb42" />
            <path d="M24 21H74" stroke="#fff9cd" strokeDasharray="4" />
          </>
        )}
        {type === 'tunnel' && (
          <>
            <path d="M6 85V68Q5 27 38 27H65Q93 27 93 71V85Z" />
            <path d="M41 84V59Q41 35 65 35T89 59V84Z" fill="#483552" />
            <path d="M12 71Q11 35 35 35" fill="none" stroke="white" strokeDasharray="4" />
          </>
        )}
        {type === 'spring' && (
          <>
            <path d="M49 85L37 79L64 72L41 61L63 53" fill="none" stroke="#4e4e89" strokeWidth="6" />
            <path d="M15 27Q16 49 67 41L84 26Q93 44 79 56Q24 68 15 27" />
            <path d="M37 50L73 48" stroke="white" strokeDasharray="4" />
          </>
        )}
        {type === 'mill' && (
          <>
            <path d="M29 85L42 34H60L75 85Z" fill="#ffdc8a" />
            {seq(4).map((n) => (
              <g key={n} transform={'rotate(' + n * 90 + ' 50 42)'}>
                <path d="M50 42L24 8H50Z" />
                <path d="M50 42L24 8L24 34Z" fill="#fffdf3" />
              </g>
            ))}
            <circle cx="50" cy="42" r="7" fill="#fece40" />
          </>
        )}
      </g>
      <path d="M79 32V7L97 13L79 20" fill="#ff3762" stroke={ink} strokeWidth="2" />
      <path d="M81 11L87 14" stroke="white" strokeWidth="3" />
    </Svg>
  )
}
export function PopUpPark({ round, win }: GameProps) {
  const r = round % 3
  const [value, set] = useState<(Fold | null)[]>([null, null, null])
  const [history, record] = useState<{ slot: number; old: Fold | null; ticket: number }[]>([])
  const [tab, pick] = useState(0)
  const [play, open] = useState(false)
  useStageHint(play ? 'park-visitors' : undefined, friends[r][0])
  const [who, select] = useState(0)
  const [passengers, seat] = useState([-1, -1, -1])
  const [serial, turn] = useState([0, 0, 0])
  const ready = value.every((v) => v !== null)
  const finish = passengers.includes(0) && passengers.includes(1)
  const favorite = (person: number) => (person + r + Math.floor(round / 3)) % 3
  const built = (ride: number) => value.some((v) => v?.ride === ride)
  const offer = !ready && built(tab) ? [favorite(0), favorite(1), 0, 1, 2].find((i) => !built(i)) : undefined
  const wished = value.findIndex((v, i) => passengers[i] === -1 && v?.ride === favorite(who))
  const target = play ? (wished >= 0 ? wished : passengers.indexOf(-1)) : value.indexOf(null)
  const switchRider = play && !finish && passengers.includes(who)
  const page = (i: number, person: number) =>
    seat(passengers.map((v, j) => (j === i ? person : v === person ? -1 : v)))
  function undo() {
    const { slot, old, ticket } = history.at(-1)!
    set(value.map((ride, j) => (slot === j ? old : ride)))
    if (value[slot]?.ride !== old?.ride) page(slot, ticket)
    record(history.slice(0, -1))
  }
  function fold(i: number) {
    if (play) {
      page(i, who)
      if (!passengers.includes(1 - who) || passengers[i] === 1 - who) select(1 - who)
      turn(serial.map((v, j) => (i === j ? v + 1 : v)))
      return
    }
    const old = value[i]
    if (old?.ride !== tab) page(i, -1)
    record([...history, { slot: i, old, ticket: passengers[i] }])
    set(value.map((item, k) => (k === i ? { ride: tab, mirror: old?.ride === tab && !old.mirror } : item)))
  }
  return (
    <Stage id="pop-up-park">
      <At x={50} y={38} w={94} h={65} c={'gr-book ' + (play ? 'gr-reveal' : '')} key={+play}>
        <At x={50} y={78} w={100} h={43} c="gr-paper" />
        <At x={50} y={50} w={1} h={94} c="gr-spine" />
      </At>
      {value.map((folded, i) => {
        const type = toys[r][folded?.ride ?? tab],
          [sx, sy] = seats[type]
        const visitor = passengers[i]
        return (
          <B
            key={i}
            bare
            label={
              'Slot ' +
              (i + 1) +
              ' ' +
              (folded ? type + (folded.mirror ? ' left' : ' right') : 'empty') +
              (visitor >= 0 ? ', riding ' + friends[r][visitor] : '')
            }
            x={20 + i * 30}
            y={37 + steps[r][i]}
            w={29}
            h={45}
            act={() => fold(i)}
            hand={i === target && (play ? !switchRider && !finish : offer === undefined)}
            later={i > 0}
          >
            <At x={50} y={81} w={96} h={7} c="gr-slot" />
            <At
              x={50}
              y={51}
              w={100}
              h={89}
              style={{ scale: folded?.mirror ? '-1 1' : '1' }}
              key={type + String(folded?.mirror)}
            >
              <At x={50} y={50} w={100} h={100} c={folded ? 'gr-rise' : 'gr-draft'}>
                <Ride type={type} i={r + i} tall={r === 2} />
              </At>
              {visitor >= 0 && play && (
                <At x={sx} y={sy} w={40} h={33} key={serial[i]} c={'gr-passenger gr-' + type}>
                  <Art name={friends[r][visitor]} />
                  <Spark />
                </At>
              )}
            </At>
            {visitor >= 0 && <Piece name={friends[r][visitor]} x={50} y={106} w={46} h={29} c="gr-ticket" />}
            {visitor >= 0 && favorite(visitor) === folded?.ride && (
              <Piece key={serial[i]} name="red-heart" x={79} y={100} w={36} h={24} c="gr-pop gr-favorite" />
            )}
          </B>
        )
      })}
      {play ? (
        <>
          <B x={11} y={87} label="Edit book" act={() => open(false)}>
            <Pencil />
          </B>
          {friends[r].map((v, i) => (
            <B
              key={v}
              label={'Visitor ' + v + ', favorite ' + toys[r][favorite(i)]}
              x={38 + i * 24}
              y={87}
              w={21}
              h={20}
              act={() => select(i)}
              on={i === who}
              hand={switchRider && i !== who}
              later
            >
              <Art name={v} />
              <At x={10} y={15} w={63} h={61} c="gr-bubble">
                <Ride type={toys[r][favorite(i)]} i={r + favorite(i)} tall={r === 2} />
              </At>
            </B>
          ))}
          {finish && (
            <Finish win={win} y={87} label="Keep park">
              <BookOpenCheck />
            </Finish>
          )}
        </>
      ) : (
        <>
          <Undo y={87} act={history.length ? undo : undefined} />
          {toys[r].map((v, i) => (
            <B
              key={v}
              label={'Fold ' + v}
              x={30.5 + i * 19.5}
              w={17.2}
              y={87}
              h={21}
              act={() => pick(i)}
              on={tab === i}
              hand={i === offer}
            >
              <Ride type={v} i={i + r} tall={r === 2} />
              {friends[r].map(
                (guest, person) =>
                  favorite(person) === i && (
                    <Piece
                      name={guest}
                      key={guest}
                      x={10}
                      y={7}
                      w={56}
                      h={50}
                      c={i === offer ? 'gr-bubble gr-choice-pulse' : 'gr-bubble'}
                    />
                  ),
              )}
            </B>
          ))}
          <B go x={89} y={87} label="Invite visitors" act={ready ? () => open(true) : undefined} hand={ready}>
            <Tickets />
          </B>
        </>
      )}
    </Stage>
  )
}
