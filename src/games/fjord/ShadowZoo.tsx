import { useState } from 'react'
import { Check, RotateCw, Spotlight, Sun } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, Hand, Scene, Sparkles } from './shared'
import './shadow.css'

const paper = ['#fff0c8', '#f69a59', '#c98057']
const guests = ['butterfly', 'bird', 'lady-beetle', 'honeybee', 'baby-chick', 'parrot']
const sides = [-1, 1]
const angles = [149, 8, 79, 44]
function perch(side: number, n: number) {
  const angle = angles[n] * Math.PI / 180
  return at(((64 + side * (14 + 40 * Math.sin(angle))) * 100) / 128, ((55 - 40 * Math.cos(angle)) * 100) / 112)
}
const ears = ['M0 5C-10 5-11-33 0-33S10 5 0 5', 'M-10 2Q-8-26 0-32Q8-28 11 2Z', 'M0-1C-18-1-18-31 0-31C18-31 18-1 0-1']
function guest(animal: number, pose: number) {
  return guests[(animal * 2 + pose - 1) % guests.length]
}
function Puppet({ animal, poses, count, lit = false, preview = false }: { animal: number; poses: number[]; count: number; lit?: boolean; preview?: boolean }) {
  const fur = lit ? paper[animal] : '#3a3159'
  return (
    <span className="fj-full fj-puppet">
      <svg viewBox="0 0 128 112" aria-hidden>
        <path d="M64 78V112" stroke="#ad6542" strokeWidth="7" strokeLinecap="round" />
        <path d="M63 78V110" stroke="#ffd28a" strokeWidth="3" strokeLinecap="round" />
        {sides.map((side, i) => (
          <g key={side} transform={`translate(${64 + 14 * side} 55) scale(${side} 1)`}>
            {(!lit || preview) &&
              [1, 2, 3]
                .slice(0, count)
                .map(n => (
                  <path
                    key={n}
                    d={ears[animal]}
                    transform={`rotate(${angles[n]})`}
                    stroke="#83657e"
                    strokeWidth="1.2"
                    strokeDasharray="2 2"
                    fill="#fffffc7d"
                  />
                ))}
            <g style={{ rotate: angles[poses[i]] + 'deg', transition: 'rotate .46s' }}>
              <path d={ears[animal]} stroke={lit ? '#773e48' : fur} strokeWidth="1.6" fill={fur} />
              <path d={ears[animal]} transform="translate(0 -5) scale(.56 .73)" fill={lit ? '#ff8b87' : '#665785'} />
              <path d="M0 -21V-9" stroke="#fff9" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 4" />
            </g>
          </g>
        ))}
        <ellipse cx="64" cy="72" rx="29" ry="25" fill={fur} stroke={lit ? '#773e48' : fur} strokeWidth="2" />
        {animal === 1 && <path d="M56 49L59 57L61 48M63 48L65 59L68 48M71 49L71 56L75 50" fill="#bd5c3c" />}
        {sides.map((side, i) => (
          <g key={side} transform={`translate(${64 + side * 13} 70)`}>
            <circle cy="-15" r="3.3" stroke="#9e553e" strokeWidth="1" fill="#ffc247" />
            <circle cy="-16" r="1.5" fill="#fff3a5" />
            {poses[i] ? (
              <>
                <ellipse rx="4" ry="5" fill={lit ? '#302637' : '#fff'} />
                <circle cx="-1" cy="-2" r="1.6" fill={lit ? 'white' : '#302637'} />
              </>
            ) : (
              <path d="M-4 0Q0 6 4 0" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" />
            )}
            <ellipse cx={side * 4} cy="8" rx="5" ry="2.7" fill="#ff8887" />
          </g>
        ))}
        <ellipse cx="64" cy="80" rx="11" ry="8" fill="#fff1d7" />
        <path d="M60 75Q64 73 68 75Q64 82 60 75" fill="#773843" />
        <path d="M57 81Q62 86 64 79Q67 86 71 81" stroke="#773843" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <path d="M64 97Q42 82 47 102L64 99Q86 111 80 91Z" fill="#e73960" stroke="#982c56" strokeWidth="1" />
        <circle cx="64" cy="98" r="4" fill="#ffd947" />
      </svg>
      {sides.map((side, i) =>
        [1, 2, 3].slice(0, count).map(n => {
          const active = poses[i] === n
          if (lit && !active && !preview) return null
          return (
            <span
              key={side * n}
              className={'fj-at fj-guest' + (active ? ' fj-bob' : '')}
              style={{
                ...perch(side, n),
                opacity: active ? 1 : 0.6,
                width: active ? '16%' : '12%',
              }}
            >
              <Art name={guest(animal, n)} />
              {active && <Sparkles />}
            </span>
          )
        }),
      )}
    </span>
  )
}

export function ShadowZoo({ round, win }: GameProps) {
  const [book, save] = useState<number[][]>([])
  const [poses, pose] = useState([0, 0])
  const [lit, light] = useState(false)
  const twins = book.length === 1 && poses[0] !== 0 && poses[0] === poses[1]
  const ready = poses.every(Boolean) && !twins
  const animal = (round + book.length) % 3
  const order = [...(round % 2 ? [2, 1] : [1, 2]), ...(book.length ? [3] : [])]
  const next = poses.map(p => order[(order.indexOf(p) + 1) % order.length])
  function show() {
    save([...book, poses])
    light(false)
    pose([0, 0])
    if (book.length) win()
  }
  return (
    <Scene id="shadow-zoo">
      <div className={'fj-book fj-at' + (book.length === 2 ? ' fj-spread' : '')} style={at(50, book.length === 2 ? 50 : 9)}>
        {[0, 1].map(i => (
          <span className="fj-frame" key={i}>
            {book[i] && (
              <span className="fj-full fj-bob">
                <Puppet animal={(round + i) % 3} count={i + 2} poses={book[i]} lit />
              </span>
            )}
          </span>
        ))}
      </div>
      {book.length < 2 && (
        <>
          <div className="fj-at fj-zoo-screen" style={at(50, 46)}>
            <Puppet animal={animal} poses={poses} count={order.length} lit={lit} preview />
            {twins && (
              <span className="fj-at fj-try-ear" style={perch(1, next[1])}>
                <Art name={guest(animal, next[1])} />
                <Hand left />
              </span>
            )}
            {sides.map((side, i) => order.map(n => (
              <button
                key={side * n}
                className="fj-at fj-perch"
                aria-label={`Invite ${guest(animal, n)} on ${i ? 'right' : 'left'}`}
                aria-pressed={poses[i] === n}
                style={perch(side, n)}
                onClick={() => pose(poses.map((p, j) => i === j ? (p === n ? 0 : n) : p))}
              />
            )))}
          </div>
          <button className="fj-at fj-tile fj-lantern" style={at(87, 12)} aria-label="Stage light"
            aria-pressed={lit} onClick={() => light(!lit)}>
            {lit ? <Sun fill="#ffda38" /> : <Spotlight />}
          </button>
          <div className="fj-tray fj-hinges">
            {sides.map((side, i) => (
              <button
                key={i}
                className="fj-tile"
                aria-label={`Turn ${i ? 'right' : 'left'} ear`}
                style={{ order: side }}
                onClick={() => pose(poses.map((p, j) => (i === j ? next[i] : p)))}
              >
                <RotateCw className={twins && i === 1 ? 'fj-turn-ear' : ''} style={{ transform: side < 0 ? 'scaleX(-1)' : '' }} />
                <Art name={guest(animal, next[i])} size="44%" style={{ position: 'absolute' }} />
                {poses.indexOf(0) === i && <Hand left={i === 1} />}
              </button>
            ))}
            <button className="fj-tile fj-go" aria-label="Show puppet" disabled={!ready} onClick={show}>
              <Check />
              {ready && <Hand later />}
            </button>
          </div>
        </>
      )}
    </Scene>
  )
}
