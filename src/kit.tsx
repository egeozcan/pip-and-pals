import { asset } from './assets'
import { stageHints, type StageExample } from './stageHints'
import { createContext, useContext, useLayoutEffect } from 'react'
import type { ComponentType, CSSProperties } from 'react'
import { Check } from 'lucide-react'

export type GameProps = {
  round: number
  win: () => void
  /** While a picture hint is open, a game may render its live example here. */
  hintTarget?: HTMLSpanElement | null
}
export const StageHintContext = createContext<(example?: StageExample) => void>(() => {})

/** Replace the opening instruction while a new part of a game is active. */
export function useStageHint(id?: keyof typeof stageHints, action?: string, result?: string) {
  const setHint = useContext(StageHintContext)
  useLayoutEffect(() => {
    if (!id) return
    const [hint, first, last, kind] = stageHints[id]
    setHint([hint, action ?? first, result ?? last, kind])
    return () => setHint(undefined)
  }, [id, action, result, setHint])
}

export type Category = 'Puzzles' | 'Create' | 'Numbers' | 'Explore'

export type Game = {
  id: string
  title: string
  category: Category
  hint: string
  pictureHint?: boolean
  Play: ComponentType<GameProps>
}

type ArtProps = {
  name: string
  size?: number | string
  className?: string
  style?: CSSProperties
  alt?: string
}

export function Art({ name, size = '100%', className, style, alt = '' }: ArtProps) {
  return (
    <img alt={alt} draggable={false} src={asset(`pieces/${name}.svg`)} className={className}
      style={{ width: size, height: size, objectFit: 'contain', userSelect: 'none', pointerEvents: 'none', ...style }} />
  )
}

export function Done({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children?: React.ReactNode }) {
  return (
    <button className="game-done" aria-label="Done" disabled={disabled} onClick={onClick}>
      <Check size={34} strokeWidth={4} />{children}
    </button>
  )
}

export function Backdrop({ id, className = '', style }: { id: string; className?: string; style?: CSSProperties }) {
  return (
    <img alt="" aria-hidden="true" draggable={false} src={asset(`art/scenes/${id}.webp`)}
      className={`game-backdrop ${className}`} style={style} />
  )
}
