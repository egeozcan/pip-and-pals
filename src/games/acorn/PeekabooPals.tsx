import { useEffect, useState } from 'react'
import { Art, Done, playScale, sfx, useStageHint, type GameProps } from '../../kit'
import { HintHand, Meadow, Sticker, shuffle } from './common'

const snacks: Record<string, string> = {
  chipmunk: 'chestnut', 'rabbit-face': 'carrot', bear: 'strawberry',
  'monkey-face': 'banana', panda: 'herb', 'mouse-face': 'cheese-wedge',
}

export function PeekabooPals({ round, win }: GameProps) {
  const count = Math.min(4, round + 2)
  const [deck] = useState(() => {
    const cast = shuffle(Object.keys(snacks)).slice(0, count)
    return shuffle([...cast, ...cast])
  })
  const [peek, setPeek] = useState(true)
  const [first, setFirst] = useState<number>()
  const [miss, setMiss] = useState<number>()
  const [mistakes, setMistakes] = useState(0)
  const [matches, setMatches] = useState<string[]>([])
  const [snack, feed] = useState({ animal: '', turn: 0 })
  const [served, serve] = useState<string[]>([])
  const full = matches.length === count
  useStageHint(full ? (served.length ? 'picnic-done' : 'share-basket') : undefined)
  function picnic(animal: string) {
    sfx('munch', { vol: 0.72 })
    feed({ animal, turn: snack.turn + 1 })
    if (!served.includes(animal)) serve([...served, animal])
  }
  useEffect(() => {
    const timer = setTimeout(() => setPeek(false), 1350 + count * 250)
    return () => clearTimeout(timer)
  }, [count])
  useEffect(() => {
    if (miss === undefined) return
    const timer = setTimeout(() => { setMiss(undefined); setFirst(undefined) }, 1000)
    return () => clearTimeout(timer)
  }, [miss])

  function flip(index: number) {
    if (matches.includes(deck[index])) {
      picnic(deck[index])
      return
    }
    if (miss !== undefined) return
    setPeek(false)
    if (index === first || first === undefined) {
      sfx('pop', { pitch: 1.05, vol: 0.7 })
      setFirst(index === first ? undefined : index)
    } else if (deck[index] !== deck[first]) {
      sfx('boing', { vol: 0.52, pitch: 0.88 })
      setMiss(index)
      setMistakes(mistakes + 1)
    } else {
      playScale(matches.length, 'bell')
      sfx('sparkle', { vol: 0.7 })
      setFirst(undefined)
      setMatches([...matches, deck[index]])
      setMistakes(0)
    }
  }

  return <div className="ac-stage ac-pals">
    <Meadow />
    <div className="ac-pals-baskets">
      {Array.from({ length: count }, (_, i) => <button key={i}
        aria-label={matches[i] ? 'Share ' + snacks[matches[i]] : 'Empty basket ' + (i + 1)}
        disabled={!matches[i]} onClick={() => picnic(matches[i])}>
        <Sticker name="basket" width={95} x={50} y={55} />
        {matches[i] && <Sticker name={snacks[matches[i]]} width={66} x={50} y={27} effect="ac-pop" />}
        {served.includes(matches[i]) && <Sticker name="red-heart" width={42} x={80} y={75} effect="ac-pop"/>}
        {full && served.length === 0 && i === 0 && <HintHand />}
      </button>)}
      {full && <Done disabled={!served.length} onClick={win}>{!!served.length && <HintHand delay={2}/>}</Done>}
    </div>
    <div className="ac-pals-grid" style={{ gridTemplateColumns: 'repeat(' + count + ', 1fr)' }}>
      {deck.map((animal, index) => {
        const matched = matches.includes(animal)
        const open = peek || matched || first === index || miss === index
        const nudge = !open && (first === undefined ? (matches.length === 0 && index === 0) : (mistakes >= 2 && deck[first] === animal))
        const hand = !full && snack.turn === 0 && matches.length === 1 && matched && index === deck.indexOf(animal) && first === undefined
        return <button key={index} aria-label={open ? (matched ? 'Feed ' : 'Peek at ') + animal : 'Leaf ' + (index + 1)}
          onClick={() => flip(index)} className={matched ? 'ac-pals-match' : ''}>
          <span className={'ac-pals-card' + (open ? ' ac-pals-open' : '')}>
            <span className="ac-pals-face">
              <Art name={animal} size="82%" className={matches.length === count ? 'ac-hop' : ''} />
              {matched && <Sticker name={served.includes(animal) ? snacks[animal] : 'red-heart'} x={79} y={14} width={32} effect="ac-pop" />}
              {matched && snack.animal === animal &&
                <Sticker key={snack.turn} name={snacks[animal]} width={51} x={50} y={72} effect="ac-nibble" />}
            </span>
            <span className="ac-pals-back"><Art name="leaf-fluttering-in-wind" size="74%" /></span>
          </span>
          {miss === undefined && (nudge || hand) && <HintHand delay={hand ? .7 : .2} />}
        </button>
      })}
    </div>
  </div>
}
