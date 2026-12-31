import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp, Camera, Check, Plus, RefreshCw } from 'lucide-react'
import { Art, sfx, useStageHint, type GameProps } from '../../kit'
import { range, rotate, Stars } from './shared'

// The ship and the dressing room both allow a child to change any piece
// without losing the others. Move on automatically until everything fits.
function useStudio() {
  const [choices, setChoices] = useState([-1, -1, -1])
  const [part, setPart] = useState(0)
  function pick(index: number) {
    sfx('pop', { pitch: 0.96 + part * 0.1, vol: 0.72 })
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
  const [route, visit] = useState<string[]>([])
  const targets = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (flying && route.length < 2) targets.current?.querySelector<HTMLButtonElement>('button:enabled')?.focus({ preventScroll: true })
  }, [flying, route])
  const planet = route.at(-1)
  useStageHint(flying ? 'planet-trip' : undefined)
  return (
    <div className={'bl-board bl-space' + (flying ? ' bl-in-orbit' : '')}>
      <Stars count={45}/>
      {planet && <Art key={planet} name={planet} size="min(24cqw, 160px)" className="bl-planet bl-bob"/>}
      {flying && <div className="bl-orbit-trail" role="status" aria-label={route.length + ' of 2 places visited'}>
        {[0, 1].map(i => <span key={i}>{route[i] && <Art name={route[i]} className="bl-pop" />}</span>)}
      </div>}
      {planet && <Art key={'hello-' + planet} name={['shooting-star', 'rainbow', 'alien'][planets.indexOf(planet)]}
        className="bl-welcome bl-pop" size="min(14cqw, 88px)" />}
      <Art name="satellite" size="min(14cqw, 100px)" className="bl-satellite"/>
      {flying ? <div className="bl-space-clouds"><Art name="cloud"/><Art name="cloud"/></div> : <div className="bl-pad"/>}
      <div key={route.length} className={'bl-ship' + (flying ? ' bl-launch' : '')}>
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
      <div className="bl-tray bl-row" ref={targets}>
        {flying ? rotate(planets,round).map((stop,i,options) => (
          <button key={stop} autoFocus={i === 0} aria-label={'Visit ' + stop} disabled={route.includes(stop)}
            onClick={() => { visit([...route,stop]); if (route.length === 1) win() }}>
            <Art name={stop} size="82%"/>
            {route.includes(stop) && <Check className="bl-visited" strokeWidth={4}/>}
            {route.length < 2 && i === options.findIndex(option => !route.includes(option)) &&
              <Art name="backhand-index-pointing-up" className="bl-finger"/>}
          </button>
        )) : part === -1 ?
          <button autoFocus className="bl-fire-button bl-bob" aria-label="Launch" disabled={flying}
            onClick={() => { sfx('whoosh', { vol: 0.85 }); setFlying(true) }}>
            <Art name="rocket" size="72%"/><ArrowUp size={34} strokeWidth={4}/>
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
        <span className={'bl-acc-' + i + ' bl-pop' + (i === 1 && choice === 2 ? ' bl-goggles' : '')} key={i + '-' + choice}>
          <Accessory part={i} choice={choice}/>
        </span>)}
    </span>
  )
}

export function PandaParty({ win, round }: GameProps) {
  const { choices, part, setPart, pick } = useStudio()
  const [pose, setPose] = useState(-1)
  const [guest, invite] = useState(round % guests.length)
  const snap = pose >= 0
  const [captured, shoot] = useState(false)
  useStageHint(snap ? 'party-photo' : undefined, guests[guest])
  return (
    <div className="bl-board bl-party" data-captured={captured}>
      <span className="game-reader" role="status">{snap && (captured ? "Photo with " : "Guest is ") + guests[guest]}</span>
      <Stars />
      <div className={'bl-mirror' + (snap ? ' bl-photo' : '')}
        style={{ borderColor: ['#ffda46', '#ae8cff', '#ff8594'][choices[0]] }}>
        <div className="bl-model">
          <div className={'bl-movement bl-pose-' + poses[pose]}><Panda choices={choices} /></div>
        </div>
        {snap && <>
          <Art name={poseIcons[pose]} size="34%" className={'bl-prop-' + pose + ' bl-pop bl-party-prop'} />
          <button aria-label={'Change party guest, now ' + guests[guest]} className="bl-guest" onClick={() => invite((guest+1)%guests.length)}>
            {!captured && <RefreshCw className="bl-swap" strokeWidth={3} />}
            <Art key={guest} name={guests[guest]} className="bl-pop"/>
            <Art name={wardrobe[0][choices[0]] === 'party-hat' ? 'ribbon' : wardrobe[0][choices[0]]} size="50%" className="bl-guest-hat"/>
          </button>
          <Art className="bl-glint" name="sparkles" size="18%"/>
        </>}
      </div>
      <div className="bl-tabs">
        {choices.map((choice, i) => (
          <button key={i} aria-pressed={part === i} aria-label={'Edit ' + outfits[i]} onClick={() => { setPart(i); setPose(-1) }}>
            <Accessory part={i} choice={Math.max(0, choice)}/>
            {choice !== -1 && <Check size={20} strokeWidth={4}/>}
          </button>
        ))}
      </div>
      <div className="bl-tray bl-row">
        {part === -1 ? <>
          {[choices[0] * 2, choices[0] * 2 + 1].map((p) => (
            <button key={p} className="bl-pose-button" aria-label={'Pose for photo ' + poses[p]} aria-pressed={pose===p}
              onClick={() => setPose(p)}>
              <span className={'bl-little-model bl-pose-' + poses[p]}><Panda choices={choices}/></span>
              <Art name={poseIcons[p]} size="42%"/>
            </button>))}
          <button className="bl-camera" aria-label="Take photo" disabled={!snap} onClick={() => { shoot(true); win() }}>
            <Camera size={40} strokeWidth={3} />
            {snap && <Art name="backhand-index-pointing-up" className="bl-finger"/>}
          </button>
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
