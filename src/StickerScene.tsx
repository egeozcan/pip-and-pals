import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Check, Hand, Maximize2, Minimize2, RotateCw, Sparkles, Undo2 } from 'lucide-react'
import { games } from './catalog'
import { asset } from './assets'
import { getCostumeName, getGameTitle, uiText } from './i18n'
import { fx, note, sfx, useLang } from './kit'

const costumes = ['pip-post', 'pip-chef', 'pip-show', 'pip-pilot']
const validIds = new Set([...games.map(({ id }) => id), ...costumes])
const gameById = new Map(games.map(game => [game.id, game]))
type Point = { x: number; y: number }
type Stamp = Point & { id: string; turn: number; big: boolean }
const limit = 48
const middle = { x: 50, y: 50 }
const clamp = (n: number) => Math.min(85, Math.max(15, n))

// Only store the placement of local illustrations. Keep this session's
// pictures in memory when the browser doesn't allow site storage.
const memory = new Map<string, Stamp[]>()
function load(key: string): Stamp[] {
  if (memory.has(key)) return memory.get(key)!
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (Array.isArray(saved)) {
      return saved.slice(-limit).filter(s => s && validIds.has(s.id) && typeof s.big === 'boolean' &&
        Number.isFinite(s.turn) && s.x === clamp(s.x) && s.y === clamp(s.y))
    }
  } catch { /* Start with an empty picture. */ }
  return []
}

function Cutout({ stamp }: { stamp: Stamp }) {
  return <img alt="" draggable={false} src={asset(`art/stickers/${stamp.id}.webp`)}
    style={{ left: stamp.x + '%', top: stamp.y + '%', rotate: stamp.turn + 'deg',
      width: stamp.big ? '28cqmin' : '18cqmin' }} />
}

type Props = {
  scene: string
  ids: string[]
  guide?: string
  stars: Set<string>
  close: () => void
}

export function StickerScene({ scene, ids, guide, stars, close }: Props) {
  const lang = useLang()
  const t = uiText[lang]
  const labelFor = (id: string) => {
    const g = gameById.get(id)
    return g ? getGameTitle(g.id, g.title, lang) : getCostumeName(id, lang)
  }
  const key = 'pip.picture.' + scene
  const [stamps, change] = useState(() => load(key))
  const recent = [...stars].reverse()
  const choices = [...new Set([
    ...recent.filter(id => ids.includes(id)), guide ?? costumes[0], ...recent, ...costumes,
  ])].slice(0, 6)
  const [selected, select] = useState(choices[0])
  const [big, enlarge] = useState(true)
  const [turn, rotate] = useState(0)
  const [cursor, aim] = useState(middle)
  const [aiming, setAiming] = useState(false)
  const [draft, drag] = useState<Point>()
  const [dancing, dance] = useState(false)
  const paper = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const element = paper.current!
    const keepPaper = (event: TouchEvent) => { if (event.cancelable) event.preventDefault() }
    element.focus({ preventScroll: true })
    element.addEventListener('touchmove', keepPaper, { passive: false })
    return () => element.removeEventListener('touchmove', keepPaper)
  }, [])

  const stamp = (at: Point) => ({ id: selected, big, turn, ...at })

  function save(next: Stamp[]) {
    dance(false)
    change(next)
    memory.set(key, next)
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* memory keeps the drawing */ }
  }

  function place(at: Point, client?: { x: number; y: number }) {
    sfx('pop', { pitch: big ? 0.92 + Math.random() * 0.14 : 1.12 + Math.random() * 0.16, vol: 0.8 })
    if (client) {
      fx.sparkle(client.x, client.y, { n: 9, scale: 0.85 })
    } else if (paper.current) {
      const r = paper.current.getBoundingClientRect()
      fx.sparkle(r.left + (at.x / 100) * r.width, r.top + (at.y / 100) * r.height, { n: 9, scale: 0.85 })
    }
    save([...stamps.slice(1 - limit), stamp(at)])
    aim(at)
    drag(undefined)
  }

  function pointer(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button > 0) return
    const target = event.currentTarget
    if (event.type === 'pointerdown') {
      setAiming(false)
      target.setPointerCapture(event.pointerId)
    }
    else if (!target.hasPointerCapture(event.pointerId)) return
    const rect = target.getBoundingClientRect()
    const at = { x: clamp((event.clientX - rect.x) * 100 / rect.width),
      y: clamp((event.clientY - rect.y) * 100 / rect.height) }
    if (event.type === 'pointerup') place(at, { x: event.clientX, y: event.clientY })
    else drag(at)
  }

  function move(event: KeyboardEvent) {
    const { key } = event
    if (!key.startsWith('Arrow')) return
    event.preventDefault()
    setAiming(true)
    dance(false)
    aim(({ x, y }) => ({
      x: clamp(x + (key === 'ArrowLeft' ? -7 : key === 'ArrowRight' ? 7 : 0)),
      y: clamp(y + (key === 'ArrowUp' ? -7 : key === 'ArrowDown' ? 7 : 0)),
    }))
  }

  return <>
    <div className="scene-tools" role="group" aria-label={t.decorateWithStickers}>
      <button className="raised" aria-label={t.undoSticker} disabled={!stamps.length}
        onClick={() => { sfx('undo', { vol: 0.7 }); save(stamps.slice(0, -1)) }}><Undo2 /></button>
      <button className="raised" aria-label={big ? t.smallerStickers : t.biggerStickers}
        onClick={() => { sfx('slide', { pitch: big ? 0.85 : 1.18, vol: 0.55 }); enlarge(!big) }}>{big ? <Minimize2 /> : <Maximize2 />}</button>
      <button className="raised" aria-label={t.turnSticker}
        onClick={() => { sfx('click', { pitch: 1.05, vol: 0.7 }); rotate((turn + 45) % 360) }}><RotateCw /></button>
      <button className="raised" aria-label={t.dance} aria-pressed={dancing} disabled={!stamps.length}
        onClick={() => {
          const next = !dancing
          dance(next)
          if (next) {
            ;['C5', 'E5', 'G5', 'C6'].forEach((n, i) => note(n, { delay: i * 85, type: 'marimba', vol: 0.36 }))
            if (paper.current) {
              const r = paper.current.getBoundingClientRect()
              fx.sparkle(r.left + r.width / 2, r.top + r.height / 2, { n: 16 })
            }
          } else {
            sfx('tap', { vol: 0.55 })
          }
        }}><Sparkles fill="#ffce3d" /></button>
      <button className="raised scene-done" aria-label={t.backToStickers}
        onClick={() => { sfx('ding', { vol: 0.65 }); close() }}><Check strokeWidth={3.5} /></button>
    </div>
    <button ref={paper} className="book-page scene-paper" data-dance={dancing} aria-label={t.placeSticker}
      style={{ backgroundImage: `url("${asset('art/scenes/' + scene + '.webp')}")` }}
      onPointerDown={pointer} onPointerMove={pointer} onPointerUp={pointer} onPointerCancel={() => drag(undefined)}
      data-aiming={aiming} onBlur={() => setAiming(false)}
      onKeyDown={move} onClick={event => { if (!event.detail) place(cursor) }}>
      {stamps.map((item, index) => <Cutout key={index} stamp={item} />)}
      {draft ? <Cutout stamp={stamp(draft)} /> : <span className="scene-preview" data-first={!stamps.length}>
        <Cutout stamp={stamp(cursor)} />
        {!stamps.length && <Hand fill="#ffd873" stroke="#984b22" />}
      </span>}
    </button>
    <div className="scene-tray" role="group" aria-label={t.stickerChoices}>
      {choices.map(id =>
        <button key={id} aria-label={t.stampSticker(labelFor(id))} aria-pressed={selected === id}
          onClick={() => { sfx('pluck', { pitch: 1.08, vol: 0.6 }); select(id); dance(false) }}>
          <img src={asset(`art/stickers/${id}.webp`)} alt="" draggable={false}
            style={selected === id ? { rotate: turn + 'deg', scale: big ? '1' : '.75' } : undefined} />
          {selected === id && <Check strokeWidth={4} />}
        </button>
      )}
    </div>
  </>
}
