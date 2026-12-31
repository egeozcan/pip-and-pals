import { asset } from './assets'
import { fx } from './fx'
import { getStageHint, uiText, type Lang } from './i18n'
import { note, playScale, sfx } from './sounds'
import { stageHints, type StageExample } from './stageHints'
import { createContext, useContext, useEffect, useLayoutEffect, useRef } from 'react'
import type { ComponentType, CSSProperties } from 'react'
import { Check } from 'lucide-react'

export { fx, note, playScale, sfx }

export type GameProps = {
  round: number
  win: () => void
  /** While a picture hint is open, a game may render its live example here. */
  hintTarget?: HTMLSpanElement | null
}
export const StageHintContext = createContext<(example?: StageExample) => void>(() => {})
export const LangContext = createContext<Lang>('en')

export function useLang() {
  return useContext(LangContext)
}

/** Replace the opening instruction while a new part of a game is active. */
export function useStageHint(id?: keyof typeof stageHints, action?: string, result?: string) {
  const setHint = useContext(StageHintContext)
  const lang = useContext(LangContext)
  const prevId = useRef<keyof typeof stageHints | undefined>(undefined)
  useLayoutEffect(() => {
    if (!id) return
    const [hint, first, last, kind] = stageHints[id]
    setHint([getStageHint(id, hint, lang), action ?? first, result ?? last, kind])
    return () => setHint(undefined)
  }, [id, action, result, setHint, lang])
  useEffect(() => {
    if (id && id !== prevId.current) {
      sfx('sparkle', { vol: 0.72 })
      note('G5', { type: 'bell', vol: 0.25, delay: 90, ms: 260 })
    }
    prevId.current = id
  }, [id])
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
  const lang = useLang()
  return (
    <button
      className="game-done"
      aria-label={uiText[lang].done}
      disabled={disabled}
      onClick={(e) => {
        sfx('yay', { vol: 0.8 })
        const r = e.currentTarget.getBoundingClientRect()
        fx.sparkle(r.left + r.width / 2, r.top + r.height / 2, { n: 14 })
        onClick()
      }}
    >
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
