import type { CSSProperties } from 'react'
import { Hand, Undo2 } from 'lucide-react'
import { Art, sfx } from '../../kit'

export const range = (n: number) => Array.from({ length: n }, (_, index) => index)

export function shuffle<T>(source: T[]) {
  const values = [...source]
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  return values
}

export function HintHand({ delay = 0 }: { delay?: number }) {
  return <span aria-hidden="true" className="ac-finger" style={{ '--hint-delay': delay + 's' } as CSSProperties}>
    <Hand color="#614033" fill="#ffe1ae" strokeWidth="2.2" />
  </span>
}

export function Undo({ onClick, disabled }: { onClick: () => void, disabled: boolean }) {
  return <button className="ac-tile ac-undo" aria-label="Undo" onClick={() => { sfx('undo', { vol: 0.7 }); onClick() }} disabled={disabled}>
    <Undo2 size={30} strokeWidth={3} />
  </button>
}

type StickerProps = {
  name: string
  x: number
  y: number
  width: string | number
  rotate?: number
  effect?: string
}

export function Sticker({ name, x, y, width, rotate = 0, effect = '' }: StickerProps) {
  return <span aria-hidden="true" className="ac-sticker" style={{
    left: x + '%', top: y + '%', width: typeof width === 'number' ? width + '%' : width, rotate: rotate + 'deg',
  }}>
    <Art name={name} className={effect} />
  </span>
}

export function Meadow() {
  return <div aria-hidden="true" className="ac-meadow">
    <svg viewBox="0 0 900 500" preserveAspectRatio="none">
      <path d="M0 250Q140 181 298 232T609 245T900 187V500H0" fill="#9adab0"/>
      <path d="M0 299Q180 152 485 274T900 226V500H0" fill="#c6ed95"/>
      <path d="M0 326Q158 374 429 306T900 328V500H0" fill="#a2dc7a"/>
      <path d="M0 447Q139 367 453 414T900 394V500H0" fill="#81cb80"/>
    </svg>
    <Sticker name="cloud" x={7} y={16} width="min(24cqw, 160px)" />
    <Sticker name="cloud" x={93} y={26} width="min(16cqw, 110px)" />
    <Sticker name="deciduous-tree" x={1} y={44} width="min(25cqw, 164px)" />
    <Sticker name="deciduous-tree" x={99} y={50} width="min(22cqw, 134px)" />
    {[5, 15, 80, 95].map((x, i) => <Sticker key={x} name={i % 2 ? 'blossom' : 'herb'} x={x} y={[86, 66, 79, 62][i]} width="min(8cqw, 42px)" rotate={i % 2 ? 14 : -18} />)}
  </div>
}
