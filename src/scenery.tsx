function Cloud({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M13 46C-7 46-3 20 18 22C20 6 36 2 46 10C60-11 91 0 92 21C116 12 124 43 100 44Z" fill="#fffefa"/>
      <path d="M4 35C14 47 94 35 112 31Q115 46 95 46H17Q6 46 4 35" fill="#fff" />
    </g>
  )
}

export function Scenery() {
  return (
    <div className="scenery" aria-hidden="true">
      <svg viewBox="0 0 1440 620" width="100%" preserveAspectRatio="none">
        <Cloud x={-43} y={109} scale={1.6} />
        <Cloud x={275} y={148} scale={0.67} />
        <Cloud x={1120} y={122} scale={1} />
        <Cloud x={1370} y={192} scale={1.45} />
        <path d="M0 244Q124 189 269 271L501 334H0Z" fill="#c6e8ac" />
        <path d="M1080 290Q1299 202 1440 231V368H1080Z" fill="#b9e6c1" />
        <path d="M0 264Q154 295 341 289T698 278T1092 289Q1266 294 1440 249V620H0Z" fill="var(--cream)" />
      </svg>
      <svg className="visitor bee" viewBox="0 0 250 128">
        <g transform="translate(0 -101)" fill="none" stroke="#96c7c9" strokeWidth="3" strokeLinecap="round" strokeDasharray="5 9">
          <path d="M-25 225Q56 276 126 186Q159 143 122 149C76 161 164 233 218 143" />
        </g>
        <g transform="translate(222 35) rotate(24)">
          <path d="M-2-1C-35-24-11-40 1-10C6-46 33-31 6-2" fill="#fff" strokeWidth="2" stroke="#95c7ce"/>
          <path d="M-14-6L-23-1L-14 3" fill="#4a3950"/>
          <ellipse rx="18" ry="13" fill="#ffc63f" />
          <path d="M-9-11Q-14 0-9 11M1-12Q-4 0 1 12" stroke="#503b46" strokeWidth="5" fill="none" />
          <circle cx="10" cy="-2" r="2" fill="#503b46" />
        </g>
      </svg>
      <svg className="visitor sun" viewBox="0 0 108 108">
        <g transform="translate(54 54) rotate(10)">
          <g stroke="#ffc54e" strokeLinecap="round" strokeWidth="6">
            {Array.from({ length: 10 }, (_, i) => <path d="M0-40L0-49" transform={`rotate(${i * 36})`} key={i}/>)}
          </g>
          <circle r="32" fill="#ffcc4c"/>
          <circle cx="-11" cy="0" r="3" fill="#76442c"/><circle cx="11" cy="0" r="3" fill="#76442c"/>
          <path d="M-5 6q5 7 10 0" fill="none" stroke="#76442c" strokeWidth="3" strokeLinecap="round"/>
          <g fill="#ff9465"><ellipse cx="-18" cy="7" rx="5" ry="3"/><ellipse cx="18" cy="7" rx="5" ry="3"/></g>
        </g>
      </svg>
      <svg className="bushes" viewBox="0 0 1440 620" width="100%" preserveAspectRatio="none">
        <g fill="#a4d990">
          <path d="M0 224C24 207 55 228 54 251C75 235 95 250 96 279L0 264Z"/>
          <path d="M1440 213Q1401 198 1396 231Q1373 218 1368 261L1440 248Z"/>
        </g>
      </svg>
    </div>
  )
}

export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 38 }, (_, i) => (
        <i key={i} style={{
          left: (i * 53 % 100) + '%', animationDelay: (i * 31 % 650) + 'ms',
          background: ['#ffb428', '#f96957', '#69ccb7', '#b795f4', '#78bef7'][i % 5],
        }} />
      ))}
    </div>
  )
}
