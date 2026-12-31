import { useState, type MouseEvent, type Ref } from 'react'
import { ArrowRight, Camera, Gem, Heart, Lightbulb, ZoomIn } from 'lucide-react'
import { Art, fx, sfx, useLang, type Game } from './kit'
import { getGameHint, uiText } from './i18n'
import type { StageExample } from './stageHints'
import './picture-hint.css'

// The small examples demonstrate a rule without giving away the current move.
// Each resting position also shows the result with reduced motion enabled.
function Example({ id }: { id: string }) {
  switch (id) {
    case 'magnet-bay':
      return <>
        <Art name="wood" size={30} />
        <svg viewBox="0 0 57 42" width="57" height="42" aria-hidden>
          <path d="M17 23V17a11 11 0 1 1 22 0v6" stroke="#e94152" strokeWidth="10" fill="none" />
          <path d="M17 18v6m22-6v6" stroke="#7d95ae" strokeWidth="10" />
          <g className="clue-pull" stroke="#3d587d" strokeWidth="4" fill="none">
            <circle cx="15" cy="31" r="5" />
            <path d="M20 30H46m-4 0v7m-6-7v5" />
          </g>
        </svg>
        <Art name="soccer-ball" size={27} />
      </>
    case 'season-spin':
      return <>{['blossom', 'sun', 'maple-leaf', 'snowflake'].map((name, i) =>
        <Art key={name} name={name} size={27} className="clue-season" style={{ animationDelay: i + 's' }} />
      )}</>
    case 'shadow-zoo':
      return <>
        <Art name="butterfly" size={27} />
        <svg viewBox="0 0 64 42" width="64" height="42" fill="#473462" aria-hidden>
          <ellipse cx="32" cy="30" rx="17" ry="12"/>
          <ellipse cx="20" cy="13" rx="5" ry="14" className="clue-ear" />
          <ellipse cx="42" cy="13" rx="5" ry="14" transform="rotate(22 42 13)" />
          <circle cx="23" cy="21" r="4" fill="#ffcc5d" stroke="#fff" strokeWidth="1.5" />
          <path d="M26 30v2m12-2v2" stroke="white" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <Art name="bird" size={27} />
      </>
    case 'walnut-wiggle':
      return <svg viewBox="0 0 135 42" width="135" height="42" aria-hidden>
        <g fill="#c66d3a" stroke="#854520" strokeWidth="2">
          <circle cx="56" cy="23" r="6"/><circle cx="79" cy="23" r="6"/>
          <ellipse cx="67.5" cy="29" rx="15" ry="11" fill="#ffd38d"/>
          <path d="M62 27v2m11-2v2m-7 4h3" strokeWidth="3" strokeLinecap="round" stroke="#452435"/>
        </g>
        {[0, 45, 90].map(x => <g key={x} transform={`translate(${x} 0)`}>
          <g className={x === 45 ? 'clue-nut' : ''}>
            <path d="M4 35a18 19 0 1 1 36 0q-18 7-36 0Z" fill="#d78a42" stroke="#8a481c" strokeWidth="2.5"/>
            <path d="M20 18Q10 24 11 34m14-16q9 6 8 16" stroke="#fdd283" strokeWidth="3" fill="none"/>
            {x === 45 && <path d="M22 25c-7-8-11 2 0 8 11-6 7-16 0-8" fill="#fff" />}
          </g>
        </g>)}
      </svg>
    case 'spin-paint':
      return <>
        <svg viewBox="0 0 42 42" width="42" height="42" aria-hidden>
          <circle cx="21" cy="21" r="20" fill="#e1f4ff" />
          <g className="clue-swirl" fill="none" strokeWidth="5" strokeLinecap="round">
            <path d="M22 20C36 9 2 0 6 26" stroke="#e94a70"/>
            <path d="M23 23C29 8 45 26 29 35" stroke="#1aa8ab"/>
            <path d="M18 20C8 23 14 42 27 32" stroke="#ffad2e"/>
          </g>
        </svg>
        <Art name="backhand-index-pointing-up" size={32} style={{ rotate: '-50deg', marginLeft: -9 }} />
      </>
    case 'glass-glow':
      return <>
        <Art name="sun" size={28} />
        <Art name="butterfly" size={35} />
        <Art name="butterfly" size={30} className="clue-projection" />
      </>
    case 'honey-hive':
      return <svg viewBox="0 0 120 42" width="120" height="42" aria-hidden>
        {[2, 34].map(x => <g key={x} transform={`translate(${x} 5)`}>
          <path d="M1 8L14 0 27 8V24L14 32 1 24Z" fill={x === 2 ? '#ffbc29' : '#fff3d4'} stroke="#d27a16" strokeWidth="3"/>
        </g>)}
        <path d="M82 7H112V11Q117 13 117 20V35Q117 40 112 40H82Q77 40 77 35V20Q77 13 82 11Z" fill="#e5fbff" stroke="#3e829a" strokeWidth="3"/>
        <path d="M80 5H114" stroke="#3e829a" strokeLinecap="round" strokeWidth="5"/>
        <path className="clue-pour" d="M97 13C93 19 88 23 88 27a9 9 0 1 0 18 0C106 23 101 19 97 13" fill="#ffbc29" stroke="#d27a16" strokeWidth="2"/>
      </svg>
    case 'bridge-crew':
      return <>
        <Art name="beaver" size={34} />
        <svg viewBox="0 0 96 42" width="96" height="42" aria-hidden>
          <rect y="27" width="96" height="15" rx="4" fill="#6ec8ea" />
          <path fill="#8bb449" d="M0 19h23v23H0zM73 19h23v23H73z" />
          <path stroke="#905a30" strokeWidth="2" d="M23 18H73" strokeDasharray="4 3" />
          <g className="clue-plank">
            <rect x="22" y="13" width="52" height="15" rx="4" stroke="#af6724" strokeWidth="2" fill="#ffc154"/>
            <path d="M48 13v15" stroke="#af6724" strokeWidth="2"/>
            <circle cx="35" cy="21" r="2" fill="#af6724" /><circle cx="61" cy="21" r="2" fill="#af6724" />
          </g>
        </svg>
      </>
    case 'splash-lab':
      return <span className="clue-tank">
        <Art name="duck" size={26} />
        <Art name="rock" size={21} className="clue-sink" />
      </span>
    case 'moon-wheels':
      return <>
        <svg viewBox="0 0 47 36" width="44" height="36" className="clue-rover" aria-hidden>
          <g fill="#283960"><circle cx="10" cy="28" r="7"/><circle cx="23" cy="28" r="7"/><circle cx="36" cy="28" r="7"/></g>
          <rect x="2" y="10" width="43" height="15" rx="6" fill="#fe9646" stroke="#cf6318" strokeWidth="2" />
          <rect x="14" y="1" width="24" height="16" rx="6" fill="#283960" />
          <path d="M22 6v5m10-5v5" stroke="#8deafa" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <ArrowRight size={22} strokeWidth={3} /><Gem size={28} stroke="#8e349e" fill="#f3a5fa" />
      </>
    case 'safari-snap':
      return <>
        <ZoomIn size={26} strokeWidth={2.6} />
        <Art name="giraffe" size={40} className="clue-zoom" />
        <Camera size={28} fill="#90dbcc" />
      </>
  }
}

export function PictureHint({ game, targetRef }: { game: Game, targetRef: Ref<HTMLSpanElement> }) {
  const [shown, show] = useState(false)
  const lang = useLang()
  const hint = getGameHint(game.id, game.hint, lang)
  function toggle(e: MouseEvent<HTMLButtonElement>) {
    const next = !shown
    show(next)
    sfx(next ? 'ding' : 'pop', { pitch: next ? 1.05 : 0.92, vol: 0.7 })
    if (next) {
      const r = e.currentTarget.getBoundingClientRect()
      fx.sparkle(r.left + r.width / 2, r.top + r.height / 2, { color: '#FFC83D', n: 8, scale: 0.75 })
    }
  }
  return (
    <button className="hint picture-hint" aria-label={uiText[lang].showMe(hint)}
      aria-pressed={shown} onClick={toggle}>
      {shown
        ? <span className="clue-example" ref={targetRef} aria-hidden><Example id={game.id} /></span>
        : <><Lightbulb size={24} strokeWidth={2.5} fill="#ffd74c" />{hint}</>}
    </button>
  )
}

export function StageHint({ example: [hint, action, result, kind] }: { example: StageExample }) {
  const [pictures, show] = useState(true)
  const lang = useLang()
  const t = uiText[lang]
  return <button className="hint picture-hint stage-hint" aria-pressed={pictures}
    aria-label={hint + (pictures ? t.showWords : t.showPictures)} onClick={() => {
      sfx('pop', { pitch: pictures ? 0.92 : 1.08, vol: 0.65 })
      show(!pictures)
    }}>
    {pictures ? <span className="stage-example" aria-hidden>
      <span><Art name={action} size={36} /><Art name="backhand-index-pointing-up" size={23} className="stage-pointer" /></span>
      {kind === 'choice' ? <Heart size={20} fill="#ff82a6" /> : <ArrowRight size={20} strokeWidth={3} />}
      <Art name={result} className="stage-result" size={36} />
    </span> : <><Lightbulb size={24} fill="#ffd74c" />{hint}</>}
  </button>
}
