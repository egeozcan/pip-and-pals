import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Art, useStageHint, type GameProps } from '../../kit'
import { Stage, Hint, range } from './common'
import './story.css'

const stories = [
  { pet: 'dragon-face', prop: 'herb', endings: ['glowing-star', 'red-heart'], shell: '#95e1b5', dots: '#30967c' },
  { pet: 'duck', prop: 'sweat-droplets', endings: ['sailboat', 'volleyball'], shell: '#ffe386', dots: '#e9913b' },
  { pet: 'turtle', prop: 'palm-tree', endings: ['spiral-shell', 'gem-stone'], shell: '#94d6ef', dots: '#5271ce' },
]
const pages = ['whole egg', 'cracking egg', 'peeking baby', 'hatched baby']

function Picture({ act, story, end }: { act: number, story: typeof stories[number], end?: string }) {
  const hatch = act === 2
  const gap = act === 1
  const rim = 'M15 64L28 50L43 66L55 52L69 65L85 53'
  return <span className="ce-egg" aria-hidden="true">
    {act >= 2 && <Art name={story.pet} className={hatch ? 'ce-hatchling' : 'ce-baby'}
      style={hatch && story.pet === 'turtle' ? {translate:'0 -9%'} : undefined}/>}
    {act < 3 && <svg viewBox="0 0 100 100" fill={story.shell} stroke="#693e40" strokeWidth="3" strokeLinejoin="round">
      {gap && <path d="M15 63L20 41L37 33L67 32L83 43L85 55L71 73H35Z" fill="#683e55"/>}
      {(gap || hatch) && <g stroke={story.dots} strokeWidth="4" strokeLinecap="round">
        <path d="M11 25l-5 -7M86 29l8 -5M21 13l-2 -7M80 13l5 -7"/>
      </g>}
      {act < 2 && <>
        <path d={gap ? 'M15 42Q22 1 50 1Q79 4 85 34L70 45L54 33L41 46L28 33Z' :
          'M15 64Q14 39 29 18Q50 -11 71 18Q86 39 85 64Q85 95 50 95Q15 95 15 64Z'}/>
        <circle cx="55" cy="21" r="7" stroke="none" fill={story.dots}/>
        <path d="M28 34Q30 25 39 18" fill="none" stroke="#fff9" strokeWidth="6" strokeLinecap="round"/>
        {!gap && <g fill={story.dots} stroke="none"><circle cx="36" cy="46" r="7"/><circle cx="70" cy="47" r="9"/></g>}
      </>}
      {act > 0 && <path d={rim + 'Q91 95 50 95Q16 95 15 64Z'}/>}
      <g fill={story.dots} stroke="none">
        <circle cx="33" cy="73" r="6"/><circle cx="67" cy="77" r="5"/><circle cx="49" cy="85" r="4"/>
      </g>
    </svg>}
    {end && <span className="ce-final-prop"><Art name={end} className="ce-bob"/></span>}
  </span>
}

export function StoryEggs({ round, win }: GameProps) {
  const story = stories[round % 3]
  const order = round % 3 ? [0,1,2,3] : [0,2,3]
  const [mix] = useState(() => {
    const choices = [...order]
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i+1))
      ;[choices[i], choices[j]] = [choices[j], choices[i]]
    }
    return choices
  })
  const [page, next] = useState(0)
  const [hint, show] = useState(0)
  const [end, choose] = useState('')
  const ending = page === order.length
  useStageHint(ending ? 'choose-ending' : undefined)
  const setting = end ? ['night','love','lake','splash','sand','reef'][2 * (round % 3) + story.endings.indexOf(end)] : ''
  const view = hint && !ending ? order[page] : order[page - 1] ?? 0
  function select(index: number) {
    if (order[page] !== index) return show(hint + 1)
    next(page + 1)
    show(0)
  }
  return <Stage id="story-eggs">
    <div className="ce-book">
      <button className={'ce-page ce-ending-' + setting} aria-label="Show the next picture" onClick={() => show(hint + 1)} disabled={ending}>
        {end && <span className="ce-setting-gifts">
          {range(5).map(i => <Art key={i} name={end} size="10%" style={{animationDelay: i * .12 + 's'}}/>)}
        </span>}
        <span className="ce-setting"><Art name={story.prop}/></span>
        <span className="ce-nest"/>
        <span key={page + '-' + hint + end} className={'ce-big-egg ' + (!page || hint ? 'ce-ghost ce-wiggle' : 'ce-enter')}>
          <Picture act={view} story={story} end={end}/>
        </span>
        {!!page && !hint && !ending && <span key={page} className="ce-next-card ce-enter">
          <Picture act={order[page]} story={story}/>
        </span>}
      </button>
      <div className="ce-story-strip">
        <ArrowRight strokeWidth={4}/>
        {order.map((act, i) => <span key={act} className={i === page ? 'ce-page-next' : ''}>
          {i <= page && <Picture act={act} story={story}/>}
        </span>)}
        <span className={ending && !end ? 'ce-page-next' : ''}>{end && <Art name={end}/>}</span>
      </div>
    </div>
    <div className="ce-cards">
      {end ? <div className="ce-story-recap">
        {order.map((act, i) => <span className="ce-enter" key={act} style={{animationDelay: i * .25 + 's'}}>
          <Picture act={act} story={story} end={act === 3 ? end : undefined}/>
        </span>)}
      </div> : ending ? story.endings.map(item => <button key={item} className="ce-tile"
        aria-label={'End with ' + item} onClick={() => { choose(item); win() }}>
        <Art className="ce-enter" name={item} size="85%"/><Hint delay={.8}/>
      </button>) : mix.map(act => <button key={act} className="ce-tile" disabled={order.indexOf(act) < page}
        aria-label={pages[act]} onClick={() => select(act)}>
        <Picture act={act} story={story}/>
        {order[page] === act && <Hint key={hint} delay={hint ? 0 : page ? 4 : .6}/>}
      </button>)}
    </div>
  </Stage>
}
