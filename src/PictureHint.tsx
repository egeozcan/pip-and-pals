import { useState } from 'react'
import { ArrowRight, Camera, Gem, Heart, Lightbulb, Star, ZoomIn } from 'lucide-react'
import { Art, type Game } from './kit'
import './picture-hint.css'

// The small examples demonstrate a rule without giving away the current move.
// Each resting position also shows the result with reduced motion enabled.
function Example({ id }: { id: string }) {
  switch (id) {
    case 'dragon-dance':
      return <>{[Heart, Star, Heart, Star].map((Shape, i) =>
        <Shape key={i} size={26} fill={i % 2 ? '#ffc844' : '#f66576'}
          stroke={i % 2 ? '#bd6609' : '#c53f56'} className={i === 3 ? 'clue-badge' : ''} />
      )}</>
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

export function PictureHint({ game }: { game: Game }) {
  const [shown, show] = useState(false)
  return (
    <button className="hint picture-hint" aria-label={'Show me. ' + game.hint}
      aria-pressed={shown} onClick={() => show(!shown)}>
      {shown
        ? <span className="clue-example" aria-hidden><Example id={game.id} /></span>
        : <><Lightbulb size={24} strokeWidth={2.5} fill="#ffd74c" />{game.hint}</>}
    </button>
  )
}
