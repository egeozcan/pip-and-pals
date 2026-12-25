import { asset } from './assets'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowRight, BookOpen, ChevronUp, Compass, Dices, House, LayoutGrid, Palette,
  Play, Puzzle, RotateCcw, Star, Volume2, VolumeX,
} from 'lucide-react'
import './styles.css'
import { games } from './catalog'
import { PictureHint, StageHint } from './PictureHint'
import { StickerBook, Sticker, lastPage } from './StickerBook'
import { StageHintContext, type Game } from './kit'
import type { StageExample } from './stageHints'
import { Confetti, Scenery } from './scenery'
import { play, silence, speak, stopHint } from './sounds'

const filters = ['All games', 'Puzzles', 'Create', 'Numbers', 'Explore'] as const
type Filter = typeof filters[number]
const icons = { 'All games': LayoutGrid, Puzzles: Puzzle, Create: Palette, Numbers, Explore: Compass }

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

function currentGame() {
  return games.find(g => location.hash === '#/' + g.id)
}

function Brand() {
  return (
    <div className="brand" role="img" aria-label="Pip and Pals">
      <img src={asset('fox.svg')} alt="" width="68" height="61" />
      <div aria-hidden="true"><span>Pip</span> <b>&amp;</b> Pals</div>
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

type MenuProps = {
  stars: Set<string>
  filter: Filter
  setFilter: (filter: Filter) => void
  open: (game: Game, source?: 'book' | 'surprise') => void
  book: number | null
  setBook: (page: number | null) => void
  sound: React.ReactNode
}

function Menu({ stars, filter, setFilter, open, sound, book, setBook }: MenuProps) {
  const visible = games.filter(g => filter === 'All games' || filter === g.category)
  const heading = useRef<HTMLHeadingElement>(null)
  const [pinned, setPinned] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setPinned(!entry.isIntersecting))
    observer.observe(heading.current!)
    return () => observer.disconnect()
  }, [])
  const surprise = () => {
    const unplayed = visible.filter(g => !stars.has(g.id))
    const pool = unplayed.length ? unplayed : visible
    open(pool[Math.floor(Math.random() * pool.length)], 'surprise')
  }
  return (
    <main className="menu">
      <header className="menu-top">
        <Brand />
        <div className="menu-actions">
          <button className="star-count raised" aria-haspopup="dialog" onClick={() => setBook(lastPage(stars))}
            aria-label={`My sticker book, ${stars.size} of ${games.length} stars earned`}>
            <Star size={30} fill="#ffce3d" color="#f4a81f" strokeWidth={2.2} />
            <strong>{stars.size}</strong><span> / {games.length}</span>
            <BookOpen className="book-icon" size={25} strokeWidth={2.6} />
          </button>
          {sound}
        </div>
      </header>
      <h1 ref={heading} className="invitation"><Sunburst />Pick a game!<Sunburst /></h1>
      <div className="choices" data-pinned={pinned}>
        <nav className="filters" aria-label="Game categories">
          {filters.map(name => {
            const Icon = icons[name]
            return (
              <button key={name} data-category={name} className="filter raised"
                aria-label={name} aria-pressed={name === filter} onClick={() => { setFilter(name); window.scrollTo(0, 0) }}>
                <Icon size={23} strokeWidth={2.7} />{name === 'All games' ? <span>All<span className="full-label"> games</span></span> : name}
              </button>
            )
          })}
        </nav>
        <button className="surprise raised" onClick={surprise} aria-label="Surprise me">
          <Dices size={26} strokeWidth={2.6} /><span>Surprise me!</span>
        </button>
      </div>
      <section className="games" key={filter} aria-label={filter}>
        {visible.map((game, i) => {
          const finished = stars.has(game.id)
          return (
            <button key={game.id} data-game={game.id} aria-label={game.title}
              data-category={game.category} onClick={() => open(game)} className="game-card">
              <span className="artwork">
                <img alt="" src={asset(`art/${game.id}.webp`)} width="760" height="502"
                  loading={i < 8 ? 'eager' : 'lazy'} draggable={false} />
                {finished && <span className="earned" title="Star earned">
                  <Star fill="#ffce3d" color="#f4a81f" size={28} strokeWidth={2}/>
                </span>}
              </span>
              <span className="card-title">{game.title}
                <span className="play-dot"><Play fill="currentColor" size={17} strokeWidth={3} /></span>
              </span>
            </button>
          )
        })}
      </section>
      <footer>
        <button className="back-top" onClick={() => { window.scrollTo(0, 0); document.querySelector<HTMLElement>('.filters [aria-pressed=true]')?.focus({ preventScroll: true }) }}>
          <ChevronUp strokeWidth={3} /> Back to top
        </button>
      </footer>
      {book !== null && <StickerBook page={book} stars={stars} turn={setBook}
        close={() => setBook(null)} open={game => open(game, 'book')} />}
    </main>
  )
}

// On a short screen there is no spare room below the board.
// Scale its actual content height so a drawing gesture can never trap a
// player above the controls. Container units still use the natural width.
function Board({ won, children }: { won: boolean; children: React.ReactNode }) {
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

  return (
    <div className="board-slot">
      <div className="board" ref={board} inert={won} data-aiming={aiming}
        onKeyDown={event => { if (event.key.startsWith('Arrow')) aim(true) }}
        onBlur={() => aim(false)} onPointerDownCapture={() => aim(false)}>
        {children}
      </div>
    </div>
  )
}

type RoomProps = {
  game: Game
  earn: (id: string) => void
  exit: () => void
  sound: React.ReactNode
  muted: boolean
}

function Room({ game, earn, exit, sound, muted }: RoomProps) {
  const [round, setRound] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [won, setWon] = useState(false)
  const [showReward, setShowReward] = useState(false)
  const [cue, setStage] = useState<StageExample>()
  const [hintTarget, setHintTarget] = useState<HTMLSpanElement | null>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const win = useCallback(() => setWon(true), [])

  useEffect(() => () => silence(), [])

  useEffect(() => {
    if (cue) stopHint()
  }, [cue])


  function restart(advance: boolean) {
    setShowReward(false)
    setWon(false)
    silence()
    if (advance) setRound(r => r + 1)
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
    const timer = window.setTimeout(() => setShowReward(true), 1100)
    return () => clearTimeout(timer)
  }, [won, earn, game.id])

  useEffect(() => {
    if (!showReward) return
    if (!muted) play('win')
    next.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [showReward])

  return (
    <main className="room" data-category={game.category}>
      <header className="room-top">
        <button className="raised round-button home" onClick={exit} aria-label="Home">
          <House size={28} strokeWidth={2.7} />
        </button>
        <h1 ref={title} tabIndex={-1}>{game.title}</h1>
        <div className="room-actions">
          <button className="raised round-button" onClick={() => restart(false)} aria-label={showReward ? 'Play again' : 'Restart'}>
            <RotateCcw size={25} strokeWidth={2.7} />
          </button>
          {sound}
        </div>
      </header>
      <div className="guide" aria-live="polite">
        {showReward ? (
          <div className="reward">
            <span><Sticker id={game.id} earned />Great job!</span>
            <button className="advance raised" aria-label="Next round" ref={next} onClick={() => restart(true)}>
              Next round <ArrowRight size={25} strokeWidth={3.5} />
            </button>
          </div>
        ) : cue ? (
          <StageHint key={cue[0]} example={cue} />
        ) : game.pictureHint && !won ? (
          <PictureHint key={attempt} game={game} targetRef={setHintTarget} />
        ) : muted || won ? <p>{game.hint}</p> : (
          <button className="hint spoken-hint" onClick={() => speak(game.id)} aria-label={'Hear hint. ' + game.hint}>
            <Volume2 size={21} strokeWidth={2.6} />{game.hint}
          </button>
        )}
      </div>
      <Board won={won}>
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
  const [muted, setMuted] = useState(() => read('muted') === 'yes')
  const [stars, setStars] = useState(loadStars)
  const [book, setBook] = useState<number | null>(null)
  const returnTo = useRef<{ y: number; target: string } | null>(null)

  useEffect(() => {
    history.scrollRestoration = 'manual'
    function navigate() { setGame(currentGame()) }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useLayoutEffect(() => {
    document.title = game ? game.title + ' · Pip & Pals' : 'Pip & Pals'
    if (game || !returnTo.current) return
    const { target, y } = returnTo.current
    window.scrollTo(0, y)
    document.querySelector<HTMLElement>(target)?.focus({ preventScroll: true })
  }, [game])

  const earn = useCallback((id: string) => {
    setStars(previous => previous.has(id) ? previous : new Set([...previous, id]))
  }, [])

  useEffect(() => { save('stars', [...stars].join(',')) }, [stars])

  function open(selected: Game, source?: 'book' | 'surprise') {
    const target = source === 'surprise' ? '.surprise'
      : source === 'book' ? `[data-sticker="${selected.id}"]` : `[data-game="${selected.id}"]`
    returnTo.current = { y: window.scrollY, target }
    history.pushState({ fromMenu: true }, '', '#/' + selected.id)
    if (!muted && !selected.pictureHint) speak(selected.id)
    setGame(selected)
  }

  function exit() {
    if (history.state?.fromMenu) history.back()
    else {
      history.replaceState(null, '', location.pathname + location.search)
      setGame(undefined)
    }
  }

  function toggle() {
    if (muted) play('tap')
    else silence()
    save('muted', muted ? 'no' : 'yes')
    setMuted(!muted)
  }

  const SoundIcon = muted ? VolumeX : Volume2
  const sound = (
    <button className="raised round-button sound" aria-label={muted ? 'Turn sound on' : 'Turn sound off'} onClick={toggle}>
      <SoundIcon size={26} strokeWidth={2.7} />
    </button>
  )

  return (
    <div className="app" onClickCapture={e => {
      if (!muted && (e.target as Element).closest('button:not(.sound, .spoken-hint):not(:disabled)')) play('tap')
    }}>
      <Scenery />
      {game ? <Room key={game.id} game={game} earn={earn} exit={exit} sound={sound} muted={muted} />
        : <Menu stars={stars} filter={filter} setFilter={setFilter} open={open} sound={sound}
            book={book} setBook={setBook} />}
    </div>
  )
}
