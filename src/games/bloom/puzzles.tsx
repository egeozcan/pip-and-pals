import { useState } from 'react'
import { Art, useStageHint, type GameProps } from '../../kit'
import { Hills, Sky, Sparkles, Stars, range, rotate, useFinds, useSeed } from './shared'

const props = [
  ['billed-cap', 'crown', 'top-hat'],
  ['soccer-ball', 'teddy-bear', 'kite'],
  ['watermelon', 'cupcake', 'banana'],
]

function Penguin({ toy, hat }: { toy: string; hat: boolean }) {
  return (
    <span className="bl-penguin">
      <svg viewBox="0 0 160 185" aria-hidden="true">
        <g fill="#ffb535" stroke="#f5912d" strokeWidth="3">
          <ellipse cx="49" cy="170" rx="26" ry="12"/><ellipse cx="111" cy="170" rx="26" ry="12"/>
        </g>
        <path d="M37 69 Q-3 100 6 136 Q13 147 36 123L124 123 Q147 147 154 136Q162 103 121 69" fill="#263553"/>
        <path d="M24 64C24 -18 136 -18 136 64C136 106 174 172 80 172S24 106 24 64" fill="#314765"/>
        <path d="M80 49C54 6 14 65 47 90C-3 188 164 188 113 90C146 65 106 6 80 49" fill="#fffdf3"/>
        <g fill="#25304f"><ellipse cx="58" cy="65" rx="7" ry="9"/><ellipse cx="102" cy="65" rx="7" ry="9"/></g>
        <g fill="white"><circle r="2.5" cx="60" cy="61"/><circle r="2.5" cx="104" cy="61"/></g>
        <g fill="#ffaf9d"><ellipse cx="47" cy="79" rx="8" ry="5"/><ellipse cx="113" cy="79" rx="8" ry="5"/></g>
        <path d="M65 77Q80 66 95 77Q80 98 65 77" fill="#ff9e1d"/>
        <path d="M36 100Q80 117 124 100" fill="none" stroke="#ff6862" strokeWidth="13" strokeLinecap="round"/>
        <path d="M102 107L111 132" fill="none" stroke="#ff6862" strokeWidth="15" strokeLinecap="round"/>
      </svg>
      <Art name={toy} size="58%" className={hat ? 'bl-hat' : 'bl-prop'} />
    </span>
  )
}

export function PenguinParade({ win, round }: GameProps) {
  const seed = useSeed()
  const [lead, setLead] = useState<number>()
  const { step, total, found, choose, tries, hint } = useFinds(1000)
  const [marching, march] = useState(false)
  useStageHint(total === 3 ? lead === undefined ? 'parade-leader' : 'lead-parade' : undefined)
  const winners = props.map(row => rotate(row, round)[1])
  const [common, rare] = rotate(props[step], round)
  const odd = (seed + step * (seed % 2 + 1)) % 3
  return (
    <div className="bl-board bl-ice">
      <Sky /><Hills snow />
      {total === 3 ? lead === undefined ?
        <div className="bl-example bl-row"><Art name="penguin" /><Art name="crown" /></div> :
        <button className="bl-example bl-row bl-go" onClick={() => { march(true); win() }} aria-label="Start parade">
          <Art name="triangular-flag" /><Art name={winners[lead]} />
        </button> : <div className="bl-example bl-row" aria-hidden="true">
        <Art name={common} /><Art name={common} /><span><Art name={rare} /></span>
      </div>}
      <div className="bl-floes bl-row">
        {total === 3 ? winners.map((toy, i) =>
          <button key={toy} autoFocus={i === 0} aria-pressed={lead === i} aria-label={'Lead with ' + toy} onClick={() => setLead(i)}>
            <span className={lead === i ? 'bl-hint' : 'bl-bob'}>
              <Penguin toy={toy} hat={i === 0}/>
              {lead === i && <Sparkles/>}
            </span>

          </button>) : range(3).map(i => {
          const chosen = i === odd
          const toy = chosen ? rare : common
          return (
            <button key={i} aria-label={`Penguin ${i + 1} with ${toy}`} aria-disabled={found} onClick={() => choose(i, chosen)}>
              <span key={step + '-' + tries} className={
                chosen ? found ? 'bl-slide' : hint ? 'bl-hint' : '' : tries && !found ? 'bl-wiggle' : ''
              }>
                <Penguin toy={toy} hat={step === 0}/>
                {chosen && hint && <Sparkles />}
              </span>
            </button>
          )
        })}
      </div>
      <div className={'bl-parade bl-row' + (marching ? ' bl-march' : '')} aria-label={`${total} of 3 parade friends`}>
        {rotate(range(3),lead === undefined ? 0 : lead + 1).map(i => <div key={i}>
          {i < total && <Penguin toy={winners[i]} hat={i === 0} />}
          {lead === i && <Art name="triangular-flag" className="bl-parade-flag" size="68%"/>}
        </div>)}
      </div>
    </div>
  )
}

type TentDesign = { striped: boolean; badge: string }
function Tent({ design, show, wiggle }: { design: TentDesign; show?: string; wiggle?: 'badge' | 'roof' }) {
  return (
    <span className="bl-tent">
      <svg viewBox="0 0 180 154" aria-hidden="true" className={wiggle === 'roof' ? 'bl-wiggle' : ''}>
        <path d="M4 146L87 14Q91 8 95 14L176 146Z" fill={design.striped ? '#f85266' : '#6355d7'}/>
        {design.striped ?
          <path d="M74 34H107L117 50H64ZM51 71H130L140 87H41ZM28 108H153L163 124H18Z" fill="#ffbf7e"/> :
          [[90, 43], [69, 74], [111, 74], [45, 109], [135, 109]].map(([x,y]) =>
            <path key={x} d="M0 -15L4 -5L15 -4L7 3L10 14L0 8L-10 14L-7 3L-15 -4L-4 -5Z" fill="#ffe574" transform={`translate(${x} ${y})`}/>)}
        <path d="M4 146L90 12L176 146" stroke="#fff1b7" fill="none" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="4" y="139" width="172" height="13" rx="6" fill="#ffc34c"/>
        <path d="M46 146L90 81L134 146Z" fill="#404871" stroke="#fffae2" strokeWidth="6"/>
      </svg>
      <Art name={show ?? design.badge} size={show ? '54%' : '41%'} className={show ? 'bl-camper bl-pop' : wiggle === 'badge' ? 'bl-badge bl-wiggle' : 'bl-badge'} />
    </span>
  )
}

const badges = ['frog', 'rabbit-face', 'fox']
const campers = ['bear', 'raccoon', 'koala', 'hamster', 'tiger-face']
const ornaments = ['blossom', 'strawberry', 'mushroom']
export function CozyCamp({ win, round }: GameProps) {
  const seed = useSeed()
  const { step, total, found, choose, tries, hint, miss } = useFinds(1150)
  const [dreams, tuck] = useState<number[]>([])
  useStageHint(total === 3 ? 'camp-bedtime' : undefined)
  const group = rotate(campers, round)
  const designs = rotate(badges, seed).map((badge, i) => ({ striped: (i + round) % 2 === 0, badge }))
  const target = designs[step]
  const another = designs[(step + 1) % 3].badge
  const options = rotate(step === 0 ?
    [target, { striped: !target.striped, badge: another }] :
    [target, { ...target, striped: !target.striped }, { ...target, badge: another }], seed + step)
  const wrongFeature = (i: number) => options[i].striped !== target.striped ? 'roof' : 'badge'
  return (
    <div className="bl-board bl-camp">
      <Stars />
      <Art name="crescent-moon" className="bl-moon" size="min(14cqw, 90px)" />
      <div className="bl-treetops"><Art name="evergreen-tree" /><Art name="evergreen-tree" /></div>
      <div className="bl-campsite bl-row" aria-label={`${total} of 3 campers settled`}>
        {designs.map((design, i) => (
          <div className="bl-pitch" key={i}>
            {i < total && <>
              <Tent design={design} show={group[i]} />
              <Art name="glowing-star" className="bl-lantern bl-pop" size="40%"/>
              <Art name={ornaments[badges.indexOf(design.badge)]} className="bl-decor" size="42%"/>
            </>}
          </div>
        ))}
      </div>
      {total === 3 ?
        <div className="bl-owl bl-row"><Art name="owl" size="100%" className="bl-pop" />
          {dreams.map((i, order) => <span className="bl-dream" key={i} style={{left: [-52,112,111][order]+'%', top: [30,6,56][order]+'%'}}>
            <Art name={ornaments[badges.indexOf(designs[i].badge)]} className="bl-pop" /></span>)}
        </div> :
        <div className="bl-request bl-row">
          <Art name={group[step]} size="min(24cqw, 121px)" className="bl-bob"/>
          <div key={step + '-' + tries} role="img" aria-label={`Looking for ${target.striped ? 'stripes' : 'stars'} and ${target.badge}`}>
            <Tent design={target} wiggle={!found && miss !== undefined ? wrongFeature(miss) : undefined}/>
          </div>
        </div>}
      <div className="bl-tents bl-row">
        {total === 3 ? designs.map((design, i) => (
          <button key={group[i]} autoFocus={i === 0} className={dreams.includes(i) ? 'bl-asleep' : 'bl-bob'}
            aria-label={'Tuck in ' + group[i]} disabled={dreams.includes(i)}
            onClick={() => { tuck([...dreams, i]); if (dreams.length === 2) win() }}>
            <Tent design={design} show={dreams.includes(i) ? 'crescent-moon' : group[i]} />
            {i === designs.findIndex((_, j) => !dreams.includes(j)) && <Art name="backhand-index-pointing-up" className="bl-finger"/>}
          </button>)) : options.map((design, i) => (
          <button key={i} aria-label={`Tent with ${design.striped ? 'stripes' : 'stars'} and ${design.badge}`} aria-disabled={found}
            onClick={() => choose(i, design === target)} className={hint && design === target ? 'bl-hint' : ''}>
            <span key={step + '-' + tries}>
              <Tent design={design} show={found && design === target ? group[step] : undefined}
                wiggle={!found && i === miss ? wrongFeature(i) : undefined} />
            </span>
            {design === target && (found || hint) && <Sparkles />}
          </button>
        ))}
      </div>
    </div>
  )
}
