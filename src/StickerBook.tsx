import { useLayoutEffect, useRef, useState } from 'react'
import { Palette, ChevronLeft, ChevronRight, Play, Star, X } from 'lucide-react'
import { StickerScene } from './StickerScene'
import { asset } from './assets'
import { games } from './catalog'
import { getBookPageTitle, getGameTitle, uiText } from './i18n'
import { sfx, useLang, type Game } from './kit'
import './sticker-book.css'

const pages: { title: string; scene: string; ids: string[]; guide?: string }[] = [
  { title: 'Treetop town', scene: 'snail-mail', guide: 'pip-post',
    ids: ['owl-inn', 'snail-mail', 'beak-buffet', 'stamp-post', 'cuckoo-cottage'] },
  { title: 'Market day', scene: 'snack-stack', guide: 'pip-chef',
    ids: ['snack-stack', 'yak-salon', 'popcorn-pals', 'bag-detective', 'bunny-buns'] },
  { title: 'Showtime', scene: 'cog-circus', guide: 'pip-show',
    ids: ['magic-loom', 'pop-up-park', 'seal-scales', 'prism-party', 'cog-circus'] },
  { title: 'Off we go', scene: 'duck-drain', guide: 'pip-pilot',
    ids: ['duck-drain', 'comet-cars', 'fountain-fox', 'cuttle-club', 'crystal-forge'] },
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
  const lang = useLang()
  const t = uiText[lang]
  const dialog = useRef<HTMLDialogElement>(null)
  const { title, scene, ids, guide } = pages[page]
  const [editing, edit] = useState(false)
  const origin = useRef<string | null>(null)
  function decorate(selector: string) {
    sfx('sparkle', { vol: 0.65 })
    origin.current = selector
    edit(true)
  }
  useLayoutEffect(() => {
    if (!editing && origin.current) {
      dialog.current?.querySelector<HTMLElement>(origin.current)?.focus({ preventScroll: true })
      origin.current = null
    }
  }, [editing])
  const move = (offset: number) => {
    sfx('rustle', { pitch: offset > 0 ? 1.08 : 0.92, vol: 0.7 })
    turn((page + pages.length + offset) % pages.length)
  }

  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => {
      element.close()
      document.querySelector<HTMLElement>('.star-count')?.focus({ preventScroll: true })
    }
  }, [])

  return (
    <dialog className="sticker-book" ref={dialog} aria-label={t.stickerBook}
      onCancel={event => {
        if (editing && event.cancelable) {
          event.preventDefault()
          edit(false)
        } else close()
      }}
      onClick={event => { if (event.target === event.currentTarget) editing ? edit(false) : close() }}
      onKeyDown={event => {
        if (editing) {
          // Repeated native dialog cancellations can become non-cancelable.
          // Handle Escape inside the editor so the book stays open.
          if (event.key === 'Escape') {
            event.preventDefault()
            edit(false)
          }
          return
        }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          move(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}>
      <div className="book-paper">
        {editing ? <StickerScene {...pages[page]} stars={stars} close={() => edit(false)} /> : <>
          <header>
            <button className="raised decorate" aria-label={t.decoratePage}
              onClick={() => decorate('.decorate')}><Palette strokeWidth={2.6} /></button>
            <h2>{t.stickerBook}</h2>
            <button className="raised" aria-label={t.closeStickerBook} onClick={close}><X strokeWidth={3} /></button>
          </header>
          <div className="book-page" style={{ backgroundImage: `url("${asset('art/scenes/' + scene + '.webp')}")` }}>
            {[...ids, ...(guide ? [guide] : [])].map((id, slot) => {
              if (id === guide) return (
                <button key={slot} className="pip-paint" onClick={() => decorate('.pip-paint')} aria-label={t.makeStickerPicture}>
                  <span className="sticker"><img alt="" src={asset(`art/stickers/${id}.webp`)} /><Palette /></span>
                  <span className="sticker-name">{t.decorateButton}</span>
                </button>
              )
              const game = games.find(game => game.id === id)!
              const earned = stars.has(id)
              const localizedTitle = getGameTitle(game.id, game.title, lang)
              // Keep the focused button in the same position as the page turns.
              return (
                <button key={slot} data-sticker={id} aria-label={t.playSticker(localizedTitle, earned)}
                  onClick={() => open(game)}>
                  <Sticker key={id} id={id} earned={earned} />
                  <span className="sticker-name">{localizedTitle}</span>
                </button>
              )
            })}
          </div>
          <nav aria-label={t.stickerPages}>
            <button aria-label={t.previousPage} onClick={() => move(-1)}><ChevronLeft strokeWidth={3} /></button>
            <div aria-live="polite" aria-atomic="true">{getBookPageTitle(title, lang)}<small>{page + 1} / {pages.length}</small></div>
            <button aria-label={t.nextPage} onClick={() => move(1)}><ChevronRight strokeWidth={3} /></button>
          </nav>
        </>}
      </div>
    </dialog>
  )
}
