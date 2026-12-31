import { useState, type MouseEvent } from 'react'
import { fx } from './fx'
import { sfx } from './sounds'

function Cloud({ x, y, scale, className = '' }: { x: number; y: number; scale: number; className?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} className={className}>
      <path d="M13 46C-7 46-3 20 18 22C20 6 36 2 46 10C60-11 91 0 92 21C116 12 124 43 100 44Z" fill="#fffefa" />
      <path d="M4 35C14 47 94 35 112 31Q115 46 95 46H17Q6 46 4 35" fill="#fff" />
    </g>
  )
}

export function Scenery() {
  const [sunPop, setSunPop] = useState(0)
  const [beePop, setBeePop] = useState(0)

  function pokeSun(e: MouseEvent<SVGSVGElement>) {
    e.stopPropagation()
    setSunPop((n) => n + 1)
    sfx('ding', { pitch: 1 + (sunPop % 3) * 0.08 })
    const r = e.currentTarget.getBoundingClientRect()
    fx.sparkle(r.left + r.width / 2, r.top + r.height / 2, { color: '#FFC83D', n: 12 })
  }

  function pokeBee(e: MouseEvent<SVGSVGElement>) {
    e.stopPropagation()
    setBeePop((n) => n + 1)
    sfx('squeak', { pitch: 1.05 + (beePop % 3) * 0.1 })
    const r = e.currentTarget.getBoundingClientRect()
    fx.puff(r.left + r.width * 0.85, r.top + r.height * 0.3, { color: '#FFE08A', n: 7 })
  }

  return (
    <div className="scenery" aria-hidden="true">
      <svg viewBox="0 0 1440 620" width="100%" preserveAspectRatio="none">
        <Cloud x={-43} y={109} scale={1.6} className="sc-cloud-slow" />
        <Cloud x={275} y={148} scale={0.67} className="sc-cloud-mid" />
        <Cloud x={1120} y={122} scale={1} className="sc-cloud-slow" />
        <Cloud x={1370} y={192} scale={1.45} className="sc-cloud-mid" />
        <path d="M0 244Q124 189 269 271L501 334H0Z" fill="#c6e8ac" />
        <path d="M1080 290Q1299 202 1440 231V368H1080Z" fill="#b9e6c1" />
        <path d="M0 264Q154 295 341 289T698 278T1092 289Q1266 294 1440 249V620H0Z" fill="var(--cream)" />
      </svg>
      <svg
        className={`visitor bee${beePop ? ' visitor-boing' : ''}`}
        key={'bee-' + beePop}
        viewBox="0 0 250 128"
        onClick={pokeBee}
      >
        <g transform="translate(0 -101)" fill="none" stroke="#96c7c9" strokeWidth="3" strokeLinecap="round" strokeDasharray="5 9">
          <path d="M-25 225Q56 276 126 186Q159 143 122 149C76 161 164 233 218 143" />
        </g>
        <g className="bee-fly" transform="translate(222 35) rotate(24)">
          <path d="M-2-1C-35-24-11-40 1-10C6-46 33-31 6-2" fill="#fff" strokeWidth="2" stroke="#95c7ce" />
          <path d="M-14-6L-23-1L-14 3" fill="#4a3950" />
          <ellipse rx="18" ry="13" fill="#ffc63f" />
          <path d="M-9-11Q-14 0-9 11M1-12Q-4 0 1 12" stroke="#503b46" strokeWidth="5" fill="none" />
          <circle cx="10" cy="-2" r="2" fill="#503b46" />
        </g>
      </svg>
      <svg
        className={`visitor sun${sunPop ? ' visitor-boing' : ''}`}
        key={'sun-' + sunPop}
        viewBox="0 0 108 108"
        onClick={pokeSun}
      >
        <g transform="translate(54 54) rotate(10)">
          <g className="sun-rays" stroke="#ffc54e" strokeLinecap="round" strokeWidth="6">
            {Array.from({ length: 10 }, (_, i) => (
              <path d="M0-40L0-49" transform={`rotate(${i * 36})`} key={i} />
            ))}
          </g>
          <circle r="32" fill="#ffcc4c" />
          <g className="sun-eyes">
            <circle cx="-11" cy="0" r="3" fill="#76442c" />
            <circle cx="11" cy="0" r="3" fill="#76442c" />
          </g>
          <path d="M-5 6q5 7 10 0" fill="none" stroke="#76442c" strokeWidth="3" strokeLinecap="round" />
          <g fill="#ff9465">
            <ellipse cx="-18" cy="7" rx="5" ry="3" />
            <ellipse cx="18" cy="7" rx="5" ry="3" />
          </g>
        </g>
      </svg>
      <svg className="bushes" viewBox="0 0 1440 620" width="100%" preserveAspectRatio="none">
        <g fill="#a4d990">
          <path d="M0 224C24 207 55 228 54 251C75 235 95 250 96 279L0 264Z" />
          <path d="M1440 213Q1401 198 1396 231Q1373 218 1368 261L1440 248Z" />
        </g>
      </svg>
    </div>
  )
}

export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 38 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 53) % 100) + '%',
            animationDelay: ((i * 31) % 650) + 'ms',
            background: ['#ffb428', '#f96957', '#69ccb7', '#b795f4', '#78bef7'][i % 5],
          }}
        />
      ))}
    </div>
  )
}
