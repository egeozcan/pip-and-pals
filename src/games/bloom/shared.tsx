import { useEffect, useState } from 'react'
import { Art, playScale, sfx } from '../../kit'

export function range(length: number) {
  return Array.from({ length }, (_, i) => i)
}

export function rotate<T>(items: T[], offset: number) {
  return items.map((_, i) => items[(i + offset) % items.length])
}

// Keep each puzzle still while the child explores it, even after a miss.
export function useSeed() {
  const [seed] = useState(() => Math.floor(Math.random() * 360))
  return seed
}

// Three finds tell a short story. Leave the discovery on screen before
// advancing, and keep the last find visible while the shell celebrates.
export function useFinds(delay = 930) {
  const [step, setStep] = useState(0)
  const [found, setFound] = useState(false)
  const [tries, setTries] = useState<number[]>([])
  useEffect(() => {
    if (!found || step === 2) return
    const id = setTimeout(() => {
      setStep(step + 1)
      setFound(false)
      setTries([])
    }, delay)
    return () => clearTimeout(id)
  }, [found, step, delay])

  function choose(index: number, correct: boolean) {
    if (found) return
    if (!correct) {
      sfx('boing', { vol: 0.52, pitch: 0.88 })
      return setTries([...tries, index])
    }
    playScale(step, 'marimba')
    sfx('sparkle', { vol: 0.65 })
    setFound(true)
  }
  return {
    step, found, choose, tries: tries.length, miss: tries.at(-1),
    total: step + Number(found), hint: !found && tries.length >= 2,
  }
}

export function Stars({ count = 30 }: { count?: number }) {
  return (
    <div className="bl-stars" aria-hidden="true">
      {range(count).map(i => (
        <i key={i} style={{ left: (i * 43 + 6) % 97 + '%', top: (i * 61 + 8) % 99 + '%', width: 3 + i % 4 }} />
      ))}
    </div>
  )
}

export function Sky() {
  return (
    <div className="bl-sky" aria-hidden="true">
      <Art name="cloud" size="min(22cqw, 160px)" />
      <Art name="sun" size="min(16cqw, 118px)" />
      <Art name="cloud" size="min(16cqw, 130px)" />
    </div>
  )
}

export function Hills({ snow = false }: { snow?: boolean }) {
  return (
    <svg className="bl-hills" viewBox="0 0 640 215" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 56Q130 -20 308 77T640 25V216H0Z" fill={snow ? '#f0faff' : '#9ada95'} />
      <path d="M0 78Q201 157 397 66T640 74V216H0Z" fill={snow ? '#d5f3ff' : '#71c99e'} />
      <path d="M0 90Q210 52 416 106T640 106V216H0Z" fill={snow ? '#f5feff' : '#cded86'} />
    </svg>
  )
}

export function Sparkles() {
  return <div className="bl-sparkle" aria-hidden="true"><Art name="sparkles" /><Art name="sparkles" /></div>
}
