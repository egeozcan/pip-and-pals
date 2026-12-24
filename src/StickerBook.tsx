import { useLayoutEffect, useRef } from 'react'
import { BookOpen, ChevronLeft, ChevronRight, Play, Star, X } from 'lucide-react'
import { asset } from './assets'
import { games } from './catalog'
import type { Game } from './kit'
import './sticker-book.css'

const pages = [
  { title: 'Up in the sky', scene: 'kite-club',
    ids: ['kite-club', 'wind-riders', 'sparkle-sky', 'moon-wheels', 'space-builder', 'firefly-count'] },
  { title: 'Under the sea', scene: 'shell-chain',
    ids: ['shell-chain', 'bubble-cave', 'ocean-glow', 'fish-trails', 'whale-wishes', 'sand-palace'] },
  { title: 'Little chefs', scene: 'twin-treats',
    ids: ['pizza-party', 'picnic-pack', 'honey-hive', 'twin-treats', 'sundae-shop', 'bunny-picnic'] },
  { title: 'Forest friends', scene: 'season-spin',
    ids: ['walnut-wiggle', 'season-spin', 'worm-world', 'fox-puzzle', 'peekaboo-pals', 'cozy-camp'] },
  { title: 'Make it shine', scene: 'spin-paint',
    ids: ['spin-paint', 'glass-glow', 'clay-cafe', 'butterfly-paint', 'snow-lace', 'magic-mix'] },
  { title: 'Play day', scene: 'star-seats',
    ids: ['skate-lab', 'star-seats', 'star-bowling', 'panda-party', 'puppet-show', 'dragon-dance'] },
  { title: 'Sleepy village', scene: 'pillow-pairs',
    ids: ['pillow-pairs', 'stitch-pals', 'shadow-zoo', 'paws-clinic', 'story-eggs', 'ribbon-rescue'] },
  { title: 'Busy builders', scene: 'magnet-bay',
    ids: ['happy-lift', 'magnet-bay', 'bridge-crew', 'train-tracks', 'puppy-bus', 'marble-falls'] },
  { title: 'By the river', scene: 'chomp-pond',
    ids: ['chomp-pond', 'lock-lagoon', 'ferry-jam', 'frog-bounce', 'splash-lab', 'penguin-parade'] },
  { title: 'Wild wonders', scene: 'safari-snap',
    ids: ['safari-snap', 'dino-dig', 'tall-tails', 'monster-maker', 'bee-hop', 'cloud-garden'] },
]

export function lastPage(stars: Set<string>) {
  const latest = [...stars].at(-1)
  return latest ? Math.max(0, pages.findIndex(page => page.ids.includes(latest))) : 0
}

export function Sticker({ id, earned }: { id: string; earned: boolean }) {
  return (
    <span className="sticker" data-earned={earned} aria-hidden>
      <img alt="" draggable={false} src={asset(`art/stickers/${id}.webp`)} />
      {earned ? <Star fill="#ffce3d" color="#d7830b" /> : <Play fill="currentColor" />}
    </span>
  )
}

type BookProps = {
  page: number
  turn: (page: number) => void
  stars: Set<string>
  close: () => void
  open: (game: Game) => void
}

export function StickerBook({ page, turn, stars, close, open }: BookProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { title, scene, ids } = pages[page]
  const move = (offset: number) => turn((page + pages.length + offset) % pages.length)

  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => {
      element.close()
      document.querySelector<HTMLElement>('.star-count')?.focus({ preventScroll: true })
    }
  }, [])

  return (
    <dialog className="sticker-book" ref={dialog} aria-label="My sticker book" onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close() }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          move(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}>
      <div className="book-paper">
        <header>
          <BookOpen strokeWidth={2.6} />
          <h2>My sticker book</h2>
          <button className="raised" aria-label="Close sticker book" onClick={close}><X strokeWidth={3} /></button>
        </header>
        <div className="book-page" style={{ backgroundImage: `url("${asset('art/scenes/' + scene + '.webp')}")` }}>
          {ids.map((id, slot) => {
            const game = games.find(game => game.id === id)!
            const earned = stars.has(id)
            // Keep the focused button in the same position as the page turns.
            return (
              <button key={slot} data-sticker={id} aria-label={`Play ${game.title}${earned ? ', sticker earned' : ''}`}
                onClick={() => open(game)}>
                <Sticker key={id} id={id} earned={earned} />
                <span className="sticker-name">{game.title}</span>
              </button>
            )
          })}
        </div>
        <nav aria-label="Sticker pages">
          <button aria-label="Previous page" onClick={() => move(-1)}><ChevronLeft strokeWidth={3} /></button>
          <div aria-live="polite" aria-atomic="true">{title}<small>{page + 1} / {pages.length}</small></div>
          <button aria-label="Next page" onClick={() => move(1)}><ChevronRight strokeWidth={3} /></button>
        </nav>
      </div>
    </dialog>
  )
}
