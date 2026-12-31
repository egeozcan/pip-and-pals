import { asset } from './assets'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import {
  ArrowRight, BookOpen, ChevronUp, Compass, Dices, House, Info, LayoutGrid, Palette,
  Play, Puzzle, RotateCcw, Star, Volume2, VolumeX, X,
} from 'lucide-react'
import './styles.css'
import { games } from './catalog'
import { FxLayer } from './FxLayer'
import { fx } from './fx'
import { getGameHint, getGameTitle, uiText, type Filter, type Lang } from './i18n'
import { PictureHint, StageHint } from './PictureHint'
import { Pip } from './Pip'
import { StickerBook, Sticker, lastPage } from './StickerBook'
import { LangContext, StageHintContext, useLang, type Category, type Game } from './kit'
import type { StageExample } from './stageHints'
import { Confetti, Scenery } from './scenery'
import {
  note, onSpeakingChange, play, playFanfare, recentSfx, setAudioMuted, sfx, silence, speak, stopHint, unlockAudio,
} from './sounds'

const filters: readonly Filter[] = ['All games', 'Puzzles', 'Create', 'Numbers', 'Explore']
const icons = { 'All games': LayoutGrid, Puzzles: Puzzle, Create: Palette, Numbers, Explore: Compass }
const categoryAccent: Record<Category, string> = {
  Puzzles: '#8760d9',
  Create: '#f26175',
  Numbers: '#298ce2',
  Explore: '#10ac88',
}
const categoryScenerySfx: Record<Category, 'pluck' | 'bubble' | 'pop' | 'rustle'> = {
  Puzzles: 'pluck',
  Create: 'pop',
  Numbers: 'bubble',
  Explore: 'rustle',
}

function Numbers() {
  return <span aria-hidden="true" className="numbers-icon">123</span>
}

function read(key: string) {
  try { return localStorage.getItem('pip.' + key) } catch { return null }
}

function save(key: string, value: string) {
  try { localStorage.setItem('pip.' + key, value) } catch { /* Private browsing can be memory-only. */ }
}

function loadStars() {
  const saved = read('stars')?.split(',') ?? []
  return new Set(saved.filter(id => games.some(game => game.id === id)))
}

function loadLang(): Lang {
  return read('lang') === 'tr' ? 'tr' : 'en'
}

function currentGame() {
  return games.find(g => location.hash === '#/' + g.id)
}

function Brand() {
  const lang = useLang()
  const [joy, setJoy] = useState(0)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function wave(e: MouseEvent<HTMLDivElement>) {
    unlockAudio()
    setJoy((n) => n + 1)
    sfx(joy % 2 ? 'giggle' : 'squeak', { pitch: 1 + (joy % 3) * 0.06 })
    note('G5', { delay: 110, type: 'bell', vol: 0.24, ms: 240 })
    const r = e.currentTarget.getBoundingClientRect()
    fx.sparkle(r.left + 34, r.top + r.height / 2, { n: 12 })
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setJoy(0), 950)
  }

  return (
    <div
      className={`brand${joy ? ' brand-joy' : ''}`}
      role="img"
      aria-label={uiText[lang].pipWave}
      onClick={wave}
      title={uiText[lang].pipWave}
    >
      <Pip pose={joy ? 'happy' : 'idle'} width={68} height={61} />
      <div aria-hidden="true">
        <span className="brand-word">Pip</span> <b>&amp;</b> <em className="brand-pals">Pals</em>
      </div>
    </div>
  )
}

function Sunburst() {
  return (
    <svg viewBox="0 0 42 46" fill="none" strokeLinecap="round" strokeWidth="7" stroke="#ffb430" aria-hidden="true">
      <path d="M37 15L28 4M26 27L6 19M23 39L11 42" />
    </svg>
  )
}

function ScallopedBadge({ id }: { id: string }) {
  const petals = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2
    return (
      <circle
        key={i}
        cx={(100 + Math.cos(a) * 82).toFixed(1)}
        cy={(100 + Math.sin(a) * 82).toFixed(1)}
        r="18"
      />
    )
  })
  return (
    <svg className="win-badge" viewBox="0 0 200 200" aria-hidden="true">
      <g fill="#FFC83D">
        {petals}
        <circle cx="100" cy="100" r="84" />
      </g>
      <circle cx="100" cy="100" r="76" fill="#fffdf6" />
      <defs>
        <clipPath id="win-badge-clip">
          <circle cx="100" cy="100" r="68" />
        </clipPath>
      </defs>
      <image
        href={asset(`art/stickers/${id}.webp`)}
        x="24"
        y="24"
        width="152"
        height="152"
        clipPath="url(#win-badge-clip)"
      />
    </svg>
  )
}

function GrownUpsDialog({
  open,
  starsCount,
  onReset,
  onClose,
}: {
  open: boolean
  starsCount: number
  onReset: () => void
  onClose: () => void
}) {
  const lang = useLang()
  const t = uiText[lang]
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [armed, setArmed] = useState(false)
  const askedAt = useRef(0)
  const armTimer = useRef<number | undefined>(undefined)

  useLayoutEffect(() => {
    const el = dialogRef.current
    if (!el) return
    if (open) {
      setArmed(false)
      if (!el.open) el.showModal()
    } else if (el.open) {
      el.close()
    }
  }, [open])

  useEffect(() => () => clearTimeout(armTimer.current), [])

  function handleReset() {
    if (!armed) {
      setArmed(true)
      askedAt.current = performance.now()
      clearTimeout(armTimer.current)
      armTimer.current = window.setTimeout(() => setArmed(false), 6000)
      sfx('click', { vol: 0.6 })
      return
    }
    // Require a deliberate 1-second pause so a child drumming on the button never wipes stars.
    const now = performance.now()
    if (now - askedAt.current < 1000) {
      askedAt.current = now
      return
    }
    clearTimeout(armTimer.current)
    setArmed(false)
    sfx('undo', { vol: 0.7 })
    onReset()
    onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="grown-ups-dialog"
      aria-labelledby="grown-ups-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="grown-ups-paper">
        <div className="grown-ups-top">
          <h2 id="grown-ups-title">{t.grownUps}</h2>
          <button className="raised round-button" aria-label={t.grownUpsClose} onClick={onClose}>
            <X size={24} strokeWidth={3} />
          </button>
        </div>
        <p>{t.grownUpsLead(games.length)}</p>
        <p>{t.grownUpsTip}</p>
        <div className="grown-ups-actions">
          <button
            className={`grown-ups-reset${armed ? ' armed' : ''}`}
            disabled={starsCount === 0}
            onClick={handleReset}
          >
            {armed ? t.grownUpsResetSure : t.grownUpsReset}
          </button>
        </div>
      </div>
    </dialog>
  )
}

type CalmGuard = { x: number; y: number; until: number } | null

type MenuProps = {
  stars: Set<string>
  justEarned: string | null
  calm: CalmGuard
  filter: Filter
  setFilter: (filter: Filter) => void
  open: (game: Game, source?: 'book' | 'surprise') => void
  resetStars: () => void
  book: number | null
  setBook: (page: number | null) => void
  sound: React.ReactNode
  language: React.ReactNode
}

function Menu({
  stars,
  justEarned,
  calm,
  filter,
  setFilter,
  open,
  resetStars,
  sound,
  language,
  book,
  setBook,
}: MenuProps) {
  const lang = useLang()
  const t = uiText[lang]
  const visible = games.filter(g => filter === 'All games' || filter === g.category)
  const heading = useRef<HTMLHeadingElement>(null)
  const [pinned, setPinned] = useState(false)
  const [grownUpsOpen, setGrownUpsOpen] = useState(false)
  const starPct = Math.round((stars.size / games.length) * 100)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setPinned(!entry.isIntersecting))
    observer.observe(heading.current!)
    return () => observer.disconnect()
  }, [])

  const surprise = (e: MouseEvent<HTMLButtonElement>) => {
    const unplayed = visible.filter(g => !stars.has(g.id))
    const pool = unplayed.length ? unplayed : visible
    const r = e.currentTarget.getBoundingClientRect()
    fx.sparkle(r.left + r.width / 2, r.top + r.height / 2, { color: '#FFC83D', n: 12 })
    sfx('sparkle', { vol: 0.75 })
    open(pool[Math.floor(Math.random() * pool.length)], 'surprise')
  }

  function pickGame(game: Game, e: MouseEvent<HTMLButtonElement>) {
    // Absorb accidental second half of a double-tap on Home in the same spot.
    if (
      calm &&
      performance.now() < calm.until &&
      e.detail > 0 &&
      Math.hypot(e.clientX - calm.x, e.clientY - calm.y) < 60
    ) {
      calm.until = Math.max(calm.until, performance.now() + 350)
      sfx('boing', { vol: 0.35, pitch: 1.15 })
      return
    }
    sfx('pop', { vol: 0.85 })
    note('G5', { delay: 75, type: 'marimba', vol: 0.32, ms: 200 })
    const r = e.currentTarget.getBoundingClientRect()
    fx.sparkle(r.left + r.width / 2, r.top + r.height * 0.4, { color: categoryAccent[game.category], n: 9, scale: 0.85 })
    open(game)
  }

  return (
    <main className="menu">
      <header className="menu-top">
        <Brand />
        <div className="menu-actions">
          <button
            className={`star-count raised${justEarned ? ' star-bounce' : ''}`}
            style={{ '--star-pct': starPct + '%' } as React.CSSProperties}
            aria-haspopup="dialog"
            onClick={() => {
              sfx('rustle', { vol: 0.7 })
              setBook(lastPage(stars))
            }}
            aria-label={t.starBookAria(stars.size, games.length)}
          >
            <Star size={30} fill="#ffce3d" color="#f4a81f" strokeWidth={2.2} />
            <strong>{stars.size}</strong><span> / {games.length}</span>
            <BookOpen className="book-icon" size={25} strokeWidth={2.6} />
          </button>
          {language}
          {sound}
        </div>
      </header>
      <h1 ref={heading} className="invitation"><Sunburst />{t.invitation}<Sunburst /></h1>
      <div className="choices" data-pinned={pinned}>
        <nav className="filters" aria-label={t.categoriesLabel}>
          {filters.map((name, idx) => {
            const Icon = icons[name]
            const f = t.filters[name]
            return (
              <button
                key={name}
                data-category={name}
                className="filter raised"
                aria-label={f.label}
                aria-pressed={name === filter}
                onClick={() => {
                  note(['C5', 'D5', 'E5', 'G5', 'A5'][idx], { type: 'marimba', vol: 0.34, ms: 180 })
                  setFilter(name)
                  window.scrollTo(0, 0)
                }}
              >
                <Icon size={23} strokeWidth={2.7} />{f.rest ? <span>{f.short}<span className="full-label">{f.rest}</span></span> : f.short}
              </button>
            )
          })}
        </nav>
        <button className="surprise raised" onClick={surprise} aria-label={t.surpriseLabel}>
          <Dices size={26} strokeWidth={2.6} /><span data-short={t.surpriseShort}>{t.surprise}</span>
        </button>
      </div>
      <section className="games" key={filter} aria-label={t.filters[filter].label}>
        {visible.map((game, i) => {
          const finished = stars.has(game.id)
          const newlyEarned = justEarned === game.id
          const localizedTitle = getGameTitle(game.id, game.title, lang)
          return (
            <button
              key={game.id}
              data-game={game.id}
              aria-label={localizedTitle}
              data-category={game.category}
              onClick={(e) => pickGame(game, e)}
              className={`game-card${finished ? ' is-earned' : ''}${newlyEarned ? ' just-earned' : ''}`}
            >
              <span className="artwork">
                <img
                  alt=""
                  src={asset(`art/${game.id}.webp`)}
                  width="760"
                  height="502"
                  loading={i < 8 ? 'eager' : 'lazy'}
                  draggable={false}
                />
                {finished && (
                  <span className="earned" title={t.starEarnedTitle}>
                    <Star fill="#ffce3d" color="#f4a81f" size={28} strokeWidth={2} />
                  </span>
                )}
              </span>
              <span className="card-title">
                {localizedTitle}
                <span className="play-dot"><Play fill="currentColor" size={17} strokeWidth={3} /></span>
              </span>
            </button>
          )
        })}
      </section>
      <footer className="menu-footer">
        <button
          className="back-top"
          onClick={() => {
            sfx('whoosh', { vol: 0.45, pitch: 1.15 })
            window.scrollTo(0, 0)
            document.querySelector<HTMLElement>('.filters [aria-pressed=true]')?.focus({ preventScroll: true })
          }}
        >
          <ChevronUp strokeWidth={3} /> {t.backToTop}
        </button>
        <button
          className="grown-ups-btn"
          onClick={() => {
            sfx('pop', { vol: 0.55 })
            setGrownUpsOpen(true)
          }}
        >
          <Info size={18} strokeWidth={2.6} /> {t.grownUps}
        </button>
      </footer>
      <GrownUpsDialog
        open={grownUpsOpen}
        starsCount={stars.size}
        onReset={resetStars}
        onClose={() => setGrownUpsOpen(false)}
      />
      {book !== null && (
        <StickerBook
          page={book}
          stars={stars}
          turn={setBook}
          close={() => setBook(null)}
          open={game => open(game, 'book')}
        />
      )}
    </main>
  )
}

// On a short screen there is no spare room below the board.
// Scale its actual content height so a drawing gesture can never trap a
// player above the controls. Container units still use the natural width.
function Board({
  won,
  celebrating,
  category,
  overlay,
  children,
}: {
  won: boolean
  celebrating: boolean
  category: Category
  overlay?: React.ReactNode
  children: React.ReactNode
}) {
  const board = useRef<HTMLDivElement>(null)
  // After touch input Firefox may leave :focus-visible off on the first arrow key.
  const [aiming, aim] = useState(false)
  useLayoutEffect(() => {
    const element = board.current!
    const slot = element.parentElement!
    const resize = () => {
      const ratio = Math.min(1, slot.clientHeight / element.offsetHeight, slot.clientWidth / element.offsetWidth)
      element.style.setProperty('--fit', String(ratio))
    }
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    observer.observe(slot)
    resize()
    // A fast drawing stroke can start a browser fling that eats the next
    // tap, even with touch-action: none. React's touch listeners are passive.
    function keepDrawing(event: TouchEvent) {
      if (event.cancelable && event.target instanceof Element &&
          (event.target.closest('[data-drag]') || event.target.closest('button')?.querySelector('.aim-cursor'))) {
        event.preventDefault()
      }
    }
    element.addEventListener('touchmove', keepDrawing, { passive: false })
    return () => {
      observer.disconnect()
      element.removeEventListener('touchmove', keepDrawing)
    }
  }, [])

  function handleBoardPointerDown(e: PointerEvent<HTMLDivElement>) {
    aim(false)
    unlockAudio()
    if (won || !e.isPrimary || e.button > 0) return
    const target = e.target as Element | null
    if (!target) return
    const btn = target.closest('button:not(:disabled)')
    if (btn) {
      // Skip sparkle bursts on freehand drawing pads so strokes stay crisp.
      if (!btn.querySelector('.aim-cursor') && !btn.closest('[data-drag]')) {
        fx.ring(e.clientX, e.clientY, { color: categoryAccent[category], r: 28 })
        fx.sparkle(e.clientX, e.clientY, { color: categoryAccent[category], n: 5, scale: 0.62 })
      }
      return
    }
    // Every touch on scenery still answers immediately with sight and sound.
    if (!target.closest('button, input, canvas')) {
      fx.ring(e.clientX, e.clientY, { color: '#ffffff', r: 30 })
      fx.puff(e.clientX, e.clientY, { color: '#ffffff', n: 5, scale: 0.68 })
      sfx(categoryScenerySfx[category], { vol: 0.34, pitch: 0.92 + Math.random() * 0.25 })
    }
  }

  return (
    <div className="board-slot">
      <div
        className="board"
        ref={board}
        inert={won}
        data-celebrate={celebrating}
        data-aiming={aiming}
        onKeyDown={event => { if (event.key.startsWith('Arrow')) aim(true) }}
        onBlur={() => aim(false)}
        onPointerDownCapture={handleBoardPointerDown}
      >
        {children}
      </div>
      {overlay}
    </div>
  )
}

type RoomProps = {
  game: Game
  earn: (id: string) => void
  exit: (e?: MouseEvent<HTMLButtonElement>) => void
  sound: React.ReactNode
  language: React.ReactNode
  muted: boolean
}

function Room({ game, earn, exit, sound, language, muted }: RoomProps) {
  const lang = useLang()
  const t = uiText[lang]
  const localizedTitle = getGameTitle(game.id, game.title, lang)
  const localizedHint = getGameHint(game.id, game.hint, lang)
  const [round, setRound] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [won, setWon] = useState(false)
  const [showReward, setShowReward] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [celebratePop, setCelebratePop] = useState(0)
  const [cue, setStage] = useState<StageExample>()
  const [hintTarget, setHintTarget] = useState<HTMLSpanElement | null>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const win = useCallback(() => setWon(true), [])

  useEffect(() => onSpeakingChange(setSpeaking), [])
  useEffect(() => () => silence(), [])

  useEffect(() => {
    if (cue) stopHint()
  }, [cue])

  function restart(advance: boolean) {
    setShowReward(false)
    setWon(false)
    silence()
    if (advance) {
      sfx('pop', { pitch: 1.08, vol: 0.75 })
      setRound(r => r + 1)
    } else {
      sfx('whoosh', { pitch: 0.95, vol: 0.55 })
    }
    setAttempt(a => a + 1)
  }

  useLayoutEffect(() => {
    title.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [attempt])

  useEffect(() => {
    if (!won) return
    stopHint()
    earn(game.id)
    // Immediate joyous burst the moment the final move lands.
    if (!muted) sfx('yay', { vol: 0.85 })
    const cx = window.innerWidth / 2
    const cy = window.innerHeight * 0.48
    fx.sparkle(cx - 90, cy - 20, { n: 12, scale: 1.1 })
    const t1 = window.setTimeout(() => fx.sparkle(cx + 90, cy - 30, { n: 12, scale: 1.1 }), 160)
    const t2 = window.setTimeout(() => fx.sparkle(cx, cy + 10, { n: 14, scale: 1.15 }), 320)
    const timer = window.setTimeout(() => setShowReward(true), 1100)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(timer)
    }
  }, [won, earn, game.id, muted])

  useEffect(() => {
    if (!showReward) return
    if (!muted) {
      play('win')
      playFanfare()
    }
    fx.confetti()
    next.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [showReward, muted])

  const praiseLine = t.praise[round % t.praise.length]

  const celebrationOverlay = showReward ? (
    <div
      className={`win-overlay${celebratePop ? ' win-overlay-pop' : ''}`}
      key={'ov-' + celebratePop}
      onClick={(e) => {
        setCelebratePop((n) => n + 1)
        sfx('giggle', { pitch: 1 + (celebratePop % 3) * 0.08 })
        fx.sparkle(e.clientX, e.clientY, { n: 14, scale: 1.05 })
        fx.hearts(e.clientX, e.clientY - 20, 4)
      }}
      aria-hidden="true"
    >
      <div className="win-stage">
        <div className="win-pip">
          <Pip pose="cheer" width={120} height={108} />
        </div>
        <ScallopedBadge id={game.id} />
      </div>
    </div>
  ) : null

  return (
    <main className="room" data-category={game.category}>
      <header className="room-top">
        <button className="raised round-button home" onClick={exit} aria-label={t.home}>
          <House size={28} strokeWidth={2.7} />
        </button>
        <h1 ref={title} tabIndex={-1}>{localizedTitle}</h1>
        <div className="room-actions">
          <button className="raised round-button" onClick={() => restart(false)} aria-label={showReward ? t.playAgain : t.restart}>
            <RotateCcw size={25} strokeWidth={2.7} />
          </button>
          {language}
          {sound}
        </div>
      </header>
      <div className="guide" aria-live="polite">
        {showReward ? (
          <div className="reward">
            <span><Sticker id={game.id} earned />{praiseLine}</span>
            <button className="advance raised" aria-label={t.nextRound} ref={next} onClick={() => restart(true)}>
              {t.nextRound} <ArrowRight size={25} strokeWidth={3.5} />
            </button>
          </div>
        ) : cue ? (
          <StageHint key={cue[0]} example={cue} />
        ) : game.pictureHint && !won ? (
          <PictureHint key={attempt} game={game} targetRef={setHintTarget} />
        ) : muted || won ? <p>{localizedHint}</p> : (
          <button
            className="hint spoken-hint"
            data-speaking={speaking}
            onClick={() => speak(game.id, lang)}
            aria-label={t.hearHint(localizedHint)}
          >
            <span className="hint-pip" aria-hidden="true">
              <Pip pose={speaking ? 'talk' : 'idle'} width={32} height={29} />
            </span>
            <Volume2 size={21} strokeWidth={2.6} />{localizedHint}
          </button>
        )}
      </div>
      <Board won={won} celebrating={showReward} category={game.category} overlay={celebrationOverlay}>
        <StageHintContext.Provider value={setStage}>
          <game.Play key={attempt} round={round} win={win} hintTarget={hintTarget} />
        </StageHintContext.Provider>
      </Board>
      {showReward && <Confetti />}
    </main>
  )
}

export default function App() {
  const [game, setGame] = useState(currentGame)
  const [filter, setFilter] = useState<Filter>('All games')
  const [muted, setMuted] = useState(() => {
    const m = read('muted') === 'yes'
    setAudioMuted(m)
    return m
  })
  const [lang, setLang] = useState<Lang>(loadLang)
  const [stars, setStars] = useState(loadStars)
  const [justEarned, setJustEarned] = useState<string | null>(null)
  const [book, setBook] = useState<number | null>(null)
  const returnTo = useRef<{ y: number; target: string } | null>(null)
  const calmRef = useRef<CalmGuard>(null)
  const t = uiText[lang]

  useEffect(() => {
    setAudioMuted(muted)
  }, [muted])

  useEffect(() => {
    history.scrollRestoration = 'manual'
    function navigate() { setGame(currentGame()) }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useLayoutEffect(() => {
    document.documentElement.lang = lang
    document.title = game ? getGameTitle(game.id, game.title, lang) + ' · Pip & Pals' : 'Pip & Pals'
    if (game || !returnTo.current) return
    const { target, y } = returnTo.current
    window.scrollTo(0, y)
    document.querySelector<HTMLElement>(target)?.focus({ preventScroll: true })
  }, [game, lang])

  const earn = useCallback((id: string) => {
    setStars(previous => {
      if (previous.has(id)) return previous
      setJustEarned(id)
      return new Set([...previous, id])
    })
  }, [])

  useEffect(() => { save('stars', [...stars].join(',')) }, [stars])

  useEffect(() => {
    if (!justEarned || game) return
    const timer = window.setTimeout(() => setJustEarned(null), 2600)
    return () => clearTimeout(timer)
  }, [justEarned, game])

  function open(selected: Game, source?: 'book' | 'surprise') {
    const target = source === 'surprise' ? '.surprise'
      : source === 'book' ? `[data-sticker="${selected.id}"]` : `[data-game="${selected.id}"]`
    returnTo.current = { y: window.scrollY, target }
    history.pushState({ fromMenu: true }, '', '#/' + selected.id)
    if (!muted && !selected.pictureHint) speak(selected.id, lang)
    setGame(selected)
  }

  function exit(e?: MouseEvent<HTMLButtonElement>) {
    if (e && e.detail > 0) {
      calmRef.current = { x: e.clientX, y: e.clientY, until: performance.now() + 650 }
    } else {
      calmRef.current = null
    }
    sfx('tap', { vol: 0.7 })
    if (history.state?.fromMenu) history.back()
    else {
      history.replaceState(null, '', location.pathname + location.search)
      setGame(undefined)
    }
  }

  function resetStars() {
    setStars(new Set())
    setJustEarned(null)
    save('stars', '')
  }

  function toggle() {
    const nextMuted = !muted
    setAudioMuted(nextMuted)
    if (!nextMuted) {
      unlockAudio()
      sfx('ding', { vol: 0.65 })
      play('tap')
    } else {
      silence()
    }
    save('muted', nextMuted ? 'yes' : 'no')
    setMuted(nextMuted)
  }

  function toggleLang() {
    const nextLang: Lang = lang === 'en' ? 'tr' : 'en'
    stopHint()
    save('lang', nextLang)
    setLang(nextLang)
    sfx('pop', { pitch: nextLang === 'tr' ? 1.08 : 0.96, vol: 0.6 })
    if (game && !muted && !game.pictureHint) speak(game.id, nextLang)
  }

  const SoundIcon = muted ? VolumeX : Volume2
  const sound = (
    <button className="raised round-button sound" aria-label={muted ? t.turnSoundOn : t.turnSoundOff} onClick={toggle}>
      <SoundIcon size={26} strokeWidth={2.7} />
    </button>
  )
  const language = (
    <button className="raised lang-toggle" aria-label={t.switchLang} onClick={toggleLang}>
      <span data-active={lang === 'en'}>EN</span>
      <span data-active={lang === 'tr'}>TR</span>
    </button>
  )

  return (
    <LangContext.Provider value={lang}>
      <div
        className="app"
        onPointerDownCapture={() => unlockAudio()}
        onClick={e => {
          if (
            !muted &&
            !recentSfx() &&
            (e.target as Element).closest('button:not(.sound, .spoken-hint, .lang-toggle):not(:disabled)')
          ) {
            play('tap')
          }
        }}
      >
        <Scenery />
        {game ? (
          <Room key={game.id} game={game} earn={earn} exit={exit} sound={sound} language={language} muted={muted} />
        ) : (
          <Menu
            stars={stars}
            justEarned={justEarned}
            calm={calmRef.current}
            filter={filter}
            setFilter={setFilter}
            open={open}
            resetStars={resetStars}
            sound={sound}
            language={language}
            book={book}
            setBook={setBook}
          />
        )}
        <FxLayer />
      </div>
    </LangContext.Provider>
  )
}
