import { asset } from './assets'
import type { ComponentType, CSSProperties } from 'react'
import { Check } from 'lucide-react'

export type GameProps = { round: number; win: () => void }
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

export function Done({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <button className="game-done" aria-label="Done" disabled={disabled} onClick={onClick}>
      <Check size={34} strokeWidth={4} />
    </button>
  )
}

export function Backdrop({ id, className = '', style }: { id: string; className?: string; style?: CSSProperties }) {
  return (
    <img alt="" aria-hidden="true" draggable={false} src={asset(`art/scenes/${id}.webp`)}
      className={`game-backdrop ${className}`} style={style} />
  )
}
