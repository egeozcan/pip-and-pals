import { useState } from 'react'
import { ArrowLeft, Check, FlipHorizontal, Sun, Undo2 } from 'lucide-react'
import type { GameProps } from '../../kit'
import { at, colors, Face, Hand, range, Scene, Sparkles, Tick } from './shared'
import './glass.css'

const rays = range(6).map(i => ({ x: 50 + 32 * Math.cos((i * Math.PI) / 3), y: 50 + 32 * Math.sin((i * Math.PI) / 3) }))
const pieces = ['M53 51C59 35 99 30 97 48Q97 66 64 63Z', 'M54 55C98 57 98 99 70 95Q51 93 54 55Z', 'M54 50C53 17 64-5 89 6Q109 20 86 37Z']
const edge = ['M52 50Q82 20 97 50Q82 80 52 50Z', 'M52 50L68 38L99 50L68 62Z']
function Glass({ i }: { i: number }) {
  return (
    <g>
      <circle r="8" fill="#ffffff85" />
      {i < 0 ? (
        <circle r="6" fill="none" stroke="#674153" strokeWidth="1.3" strokeDasharray="1.5 2" />
      ) : (
        <path
          d={['M0-6V6M-6 0H6M-4-4L4 4M-4 4L4-4', 'M-4-3L-2-3M1 3H3M3-3H4', 'M-5-3H6M-5 2H6'][i % 3]}
          strokeWidth={i % 3 === 1 ? 3.5 : 2}
          strokeLinecap="round"
          stroke={colors[i]}
        />
      )}
    </g>
  )
}
function Ornament({ type, panes, editing }: { type: number; panes: number[]; editing: boolean }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="fj-shade">
      {type === 0 && <path d="M47 48Q32 17 43 12M53 48Q68 17 57 12" fill="none" stroke="#6b3b40" strokeWidth="2.4" />}
      {rays.map(({ x, y }, i) => {
        const tint = panes[i]
        const path = type ? edge[type - 1] : pieces[[0, 1, 1, 0, 2, 2][i]]
        const transform = type ? `rotate(${i * 60} 50 50)` : x < 50 ? 'translate(100 0) scale(-1 1)' : ''
        return (
          <g key={i}>
            <g transform={transform} data-pane={i}>
              <path d={path} fill={tint < 0 ? '#fff9eaba' : colors[tint]} stroke="#6b3b40" strokeWidth="2.7" strokeLinejoin="round" />
              <path d={path} fill="none" stroke="#ffc459" strokeWidth="1.05" strokeLinejoin="round" />
            </g>
            <g transform={`translate(${x} ${y})`}>
              <path d="M-8 -7Q-4 -11 1 -10" fill="none" stroke="#fff9" strokeWidth="2.8" strokeLinecap="round" />
              {(tint >= 0 || editing) && <Glass i={tint} />}
            </g>
          </g>
        )
      })}
      {type === 0 && <ellipse cx="50" cy="58" rx="6" ry="23" fill="#fcb138" stroke="#723836" strokeWidth="2" />}
      <circle cx="50" cy="50" r="13" fill="#ffc632" stroke="#85432b" strokeWidth="2" />
      <Face x={50} y={49} s={0.54} />
    </svg>
  )
}

export function GlassGlow({ round, win }: GameProps) {
  const type = round % 3
  const [picked, pick] = useState(0)
  const [fits, fit] = useState<{ slots: number[]; tint: number }[]>([])
  const [mirror, reflect] = useState(false)
  const [light, shine] = useState<number>()
  const [done, finish] = useState(false)
  const panes = range(6).map(() => -1)
  for (const item of fits) for (const i of item.slots) panes[i] = item.tint
  const ornament = <Ornament type={type} panes={panes} editing={light === undefined} />
  const tint = (i: number) => type + i
  function apply(i: number) {
    // Reflect the wing about the vertical axis through the ornament's face.
    const slots = mirror ? [i, (9 - i) % 6] : [i]
    if (slots.some(j => panes[j] !== tint(picked))) fit([...fits, { slots, tint: tint(picked) }])
  }
  // The pane buttons cover their embossed marks. Also accept touches
  // elsewhere on a wing, including the pointed tips of the glass.
  function fillWing(x: number, y: number) {
    const distances = rays.map(p => Math.hypot(p.x - x, p.y - y))
    const closest = Math.min(...distances)
    if (closest < 24) apply(distances.indexOf(closest))
  }
  return (
    <Scene id="glass-glow">
      {light === undefined ? (
        <>
          <div
            className="fj-at fj-glass"
            style={at(46, 39)}
            onClick={e => {
              if ((e.target as Element).closest('button')) return
              const edge = (e.target as Element).closest<SVGGElement>('[data-pane]')
              if (edge) return apply(Number(edge.dataset.pane))
              const box = e.currentTarget.getBoundingClientRect()
              fillWing(((e.clientX - box.x) * 100) / box.width, ((e.clientY - box.y) * 100) / box.height)
            }}
          >
            {ornament}
            <button className="fj-at fj-mirror" style={at(50,50,19)}
              aria-label="Mirror glass" aria-pressed={mirror} onClick={() => reflect(!mirror)}>
              <FlipHorizontal />
            </button>
            {rays.map(({ x, y }, i) => (
              <button
                key={i}
                style={at(x, y, 19)}
                className="fj-at fj-pane"
                aria-label={'Fill pane ' + (i + 1)}
                aria-description={panes[i] < 0 ? 'Empty' : 'Glass ' + (panes[i] - type + 1)}
                onClick={() => apply(i)}
              >
                {i === panes.indexOf(-1) && <Hand later={!!fits.length} />}
                {fits.at(-1)?.slots.includes(i) && <Sparkles key={fits.length} />}
              </button>
            ))}
          </div>
          <div className="fj-at fj-glass-strip" style={at(92, 39)}>
            {panes.map((n, i) => (
              <svg key={i} viewBox="-10 -10 20 20" aria-hidden>
                <Glass i={n} />
              </svg>
            ))}
          </div>
          <div className="fj-tray">
            <button className="fj-tile" disabled={!fits.length} aria-label="Undo glass" onClick={() => fit(fits.slice(0, -1))}>
              <Undo2 />
            </button>
            {range(3).map(i => (
              <button key={i} className="fj-tile" aria-label={'Glass ' + (i + 1)} aria-pressed={i === picked} onClick={() => pick(i)}>
                <svg viewBox="-11 -11 22 22" aria-hidden>
                  <rect x="-11" y="-11" width="22" height="22" rx="6" fill={colors[tint(i)]} />
                  <Glass i={tint(i)} />
                </svg>
                {i === picked && <Tick />}
              </button>
            ))}
            <button className="fj-tile fj-go" aria-label="Shine a light" disabled={!fits.length} onClick={() => shine(0)}>
              <Sun fill="#ffce30" />
              {!panes.includes(-1) && <Hand later left />}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="fj-at fj-sunbeam" style={{ ...at(50, 42), rotate: -light * 27 + 'deg' }} />
          <div className={'fj-at fj-hanging' + (done ? ' fj-bob' : '')} style={at(50, 40, 40)}>
            {ornament}
          </div>
          <div className="fj-at fj-projection" style={{ ...at(50 - 19 * light, 73, 43), transform: `skewX(${-light * 15}deg) scale(1.13,.64)` }}>
            {ornament}
            {done && <Sparkles />}
          </div>
          {done ? <span className="fj-at fj-bob" style={{...at(50 + light * 30, light ? 19 : 12, 16),color:'#e68313'}}>
            <Sun fill="#ffca27" />
          </span> : [-1, 0, 1].map(n => (
            <button
              key={n}
              className="fj-at fj-tile fj-sun"
              style={at(50 + n * 30, n ? 19 : 12)}
              aria-label={'Light ' + ['left', 'middle', 'right'][n + 1]}
              aria-pressed={n === light}
              onClick={() => shine(n)}
            >
              <Sun fill="#ffca27" />
              {n === light && <Tick />}
              {light === 0 && n === -1 && <Hand />}
            </button>
          ))}
          {!done && (
            <>
              <button className="fj-at fj-tile" style={at(13, 46)} aria-label="Change panes" onClick={() => shine(undefined)}>
                <ArrowLeft />
              </button>
              <button
                className="fj-at fj-tile fj-go"
                style={at(87, 46)}
                aria-label="Hang ornament"
                onClick={() => {
                  finish(true)
                  win()
                }}
              >
                <Check />
                <Hand left later={!light} />
              </button>
            </>
          )}
        </>
      )}
    </Scene>
  )
}
