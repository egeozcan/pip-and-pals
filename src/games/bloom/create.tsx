import { useState } from 'react'
import { ArrowUp, Camera, Check, Plus } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { range, rotate, Sparkles, Stars } from './shared'

// The ship and the dressing room both allow a child to change any piece
// without losing the others. Move on automatically until everything fits.
function useStudio() {
  const [choices, setChoices] = useState([-1, -1, -1])
  const [part, setPart] = useState(0)
  function pick(index: number) {
    const next = [...choices]
    next[part] = index
    setChoices(next)
    setPart(next.indexOf(-1))
  }
  return { choices, part, setPart, pick }
}

const pilots = ['fox', 'panda', 'rabbit-face']
const finColors = ['#ef5765', '#2fc7ac', '#ffa928']
const finLabels = ['red wings', 'mint wings', 'gold wings']
const noseLabels = ['red point', 'blue dome', 'gold antenna']
const pieces = ['wings', 'pilot', 'top']
const planets = ['ringed-planet', 'globe-showing-americas', 'full-moon-face']

function Piece({ part, choice }: { part: number; choice: number }) {
  if (part === 1) return (
    <span className="bl-cabin">
      <svg viewBox="0 0 160 110">
        <path d="M37 -2H123Q135 53 131 111H29Q25 53 37 -2Z" fill="#faf8ff"/>
        <path d="M100 -2H123Q135 53 131 111H105Q118 54 100 -2Z" fill="#ccd6f8"/>
        <circle cx="80" cy="52" r="44" fill="#42599b"/>
        <circle cx="80" cy="52" r="37" fill="#8ee4ff"/>
        <path d="M49 48Q50 34 66 25" stroke="white" fill="none" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <Art name={pilots[choice]} size="40%" />
    </span>
  )
  if (part === 2) return (
    <svg viewBox="0 0 160 67">
      {choice === 0 && <path d="M37 68Q47 27 80 2Q113 27 123 68Z" fill="#f35b66"/>}
      {choice === 1 && <path d="M37 68V57A43 43 0 1 1 123 57V68Z" fill="#3ba5ff"/>}
      {choice === 2 && <g fill="#ffc442">
        <rect x="76" y="12" width="8" height="44"/><circle cx="80" cy="11" r="11"/>
        <path d="M37 68Q80 -10 123 68Z"/>
      </g>}
      <path d="M51 53L64 34" stroke="white" strokeWidth="7" strokeLinecap="round" opacity=".7"/>
    </svg>
  )
  return (
    <svg viewBox="0 0 160 76">
      <rect x="44" width="72" height="71" rx="8" fill="#829ed6"/>
      <path fill={finColors[choice]} d={[
        'M30 -2H130L158 71L112 47H48L2 71Z',
        'M30 -2H130Q162 14 153 72L110 48H50L7 72Q-2 14 30 -2',
        'M30 -2H130L157 30L148 69L110 48H50L12 69L3 30Z',
      ][choice]}/>
      <rect x="27" y="-1" width="106" height="11" rx="5" fill="#fff5c3"/>
      <rect x="41" y="60" width="78" height="12" rx="6" fill="#485487"/>
    </svg>
  )
}

export function SpaceBuilder({ win, round }: GameProps) {
  const { choices, part, setPart, pick } = useStudio()
  const [flying, setFlying] = useState(false)
  const planet = planets[round % 3]
  return (
    <div className={'bl-board bl-space' + (flying ? ' bl-in-orbit' : '')}>
      <Stars count={45}/>
      <Art name={planet} size="min(24cqw, 160px)" className="bl-planet bl-bob"/>
      <Art name="satellite" size="min(14cqw, 100px)" className="bl-satellite"/>
      {flying ? <div className="bl-space-clouds"><Art name="cloud"/><Art name="cloud"/></div> : <div className="bl-pad"/>}
      <div className={'bl-ship' + (flying ? ' bl-launch' : '')}>
        {[2, 1, 0].map(i => (
          <button key={i} aria-label={'Edit ' + pieces[i]} aria-pressed={i === part}
            disabled={choices[i] === -1 || flying} onClick={() => setPart(i)}>
            {choices[i] === -1 ?
              <span className={'bl-outline bl-part-' + i}>
                {part === i && <Plus size={36} strokeWidth={4} className="bl-bob"/>}
              </span> :
              <span key={choices[i]} className="bl-pop"><Piece part={i} choice={choices[i]}/></span>}
          </button>
        ))}
        {flying && <Art name="fire" size="50%" className="bl-jet" />}
      </div>
      <div className="bl-tray bl-row">
        {part === -1 ?
          <button className="bl-fire-button bl-bob" aria-label="Launch" disabled={flying}
            onClick={() => { setFlying(true); win() }}>
            {flying ? <><Art name={planet} size="72%"/><Check size={34} strokeWidth={4}/></> :
              <><Art name="rocket" size="72%"/><ArrowUp size={34} strokeWidth={4}/></>}
          </button> :
          rotate(range(3), round).map((choice, i) => (
            <button key={i} aria-label={'Choose ' + [finLabels, pilots, noseLabels][part][choice]}
              className={i === 0 ? 'bl-bob' : ''} onClick={() => pick(choice)}>
              <Piece part={part} choice={choice}/>
            </button>
          ))}
      </div>
    </div>
  )
}

const wardrobe = [
  ['crown', 'top-hat', 'party-hat'],
  ['sunglasses', 'glasses', 'goggles'],
  ['ribbon', 'scarf', 'necktie'],
]
const outfits = ['hat', 'glasses', 'neckwear']
const poses = ['bow', 'jump', 'tilt', 'rabbit', 'float', 'shimmy']
const poseIcons = ['rose', 'star', 'magic-wand', 'rabbit-face', 'balloon', 'party-popper']
const guests = ['fox', 'hamster', 'koala']

function Accessory({ part, choice }: { part: number; choice: number }) {
  if (part === 0 && choice === 2) return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M10 92L50 9L90 92Q50 103 10 92Z" fill="#fa5b92"/>
      <path d="M41 27L68 47L76 64L35 40ZM27 56L86 84L90 92L76 95L21 69Z" fill="#ffdd56"/>
      <circle cx="50" cy="10" r="10" fill="#ffdd56"/>
    </svg>
  )
  return <Art name={wardrobe[part][choice]}/>
}

function Panda({ choices }: { choices: number[] }) {
  return (
    <span className="bl-panda">
      <Art name="panda"/>
      {choices.map((choice, i) => choice !== -1 &&
        <span className={'bl-acc-' + i + ' bl-pop'} key={i + '-' + choice}>
          <Accessory part={i} choice={choice}/>
        </span>)}
    </span>
  )
}

export function PandaParty({ win, round }: GameProps) {
  const { choices, part, setPart, pick } = useStudio()
  const [pose, setPose] = useState(-1)
  const snap = pose >= 0
  return (
    <div className="bl-board bl-party">
      <Stars />
      <div className={'bl-mirror' + (snap ? ' bl-photo' : '')}
        style={{ borderColor: ['#ffda46', '#ae8cff', '#ff8594'][choices[0]] }}>
        <div className={'bl-model bl-pose-' + poses[pose]}><Panda choices={choices} /></div>
        {snap && <>
          <Art name={poseIcons[pose]} size="34%" className={'bl-prop-' + pose + ' bl-pop bl-party-prop'} />
          <Art name={guests[round % 3]} size="36%" className="bl-guest bl-pop"/>
          <Sparkles/>
        </>}
      </div>
      <div className="bl-tabs">
        {choices.map((choice, i) => (
          <button key={i} aria-pressed={part === i} aria-label={'Edit ' + outfits[i]} disabled={snap} onClick={() => setPart(i)}>
            <Accessory part={i} choice={Math.max(0, choice)}/>
            {choice !== -1 && <Check size={20} strokeWidth={4}/>}
          </button>
        ))}
      </div>
      <div className="bl-tray bl-row">
        {part === -1 ? <>
          <Camera className="bl-camera" size={40} strokeWidth={3} />
          {[choices[0] * 2, choices[0] * 2 + 1].map((p) => (
            <button key={p} className="bl-pose-button" aria-label={'Pose for photo ' + poses[p]} disabled={snap}
              onClick={() => { setPose(p); win() }}>
              <span className={'bl-little-model bl-pose-' + poses[p]}><Panda choices={choices}/></span>
              <Art name={poseIcons[p]} size="42%"/>
            </button>))}
        </> : rotate(range(3), round).map((choice, i) => (
          <button key={i} aria-label={'Wear ' + (part === 0 && choice === 2 ? 'party hat' : wardrobe[part][choice])}
            className={i === 0 ? 'bl-bob' : ''} onClick={() => pick(choice)}>
            <Accessory part={part} choice={choice}/>
          </button>
        ))}
      </div>
    </div>
  )
}
