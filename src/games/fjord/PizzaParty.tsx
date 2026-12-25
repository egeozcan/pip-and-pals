import { useState } from 'react'
import { Check, RefreshCw, Undo2 } from 'lucide-react'
import { Art, type GameProps } from '../../kit'
import { at, Hand, pals, range, Scene, Sparkles, Tick, useAction } from './shared'
import './pizza.css'

const menus = [
  [
    [1, 1],
    [2, 2],
  ],
  [
    [1, 3],
    [3, 1],
  ],
  [
    [2, 2],
    [1, 1, 2],
  ],
]
const toppings = ['olive', 'ear-of-corn', 'pineapple', 'broccoli', 'cheese-wedge', 'hot-pepper']
const extra = ['tomato', 'herb', 'bell-pepper', 'mushroom']
type Serving = { size: number; count: number; wedges: number[]; topping: string[]; shift: number }
function Wheel() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden>
      <path d="M37 24L55 7" stroke="#984726" strokeWidth="13" strokeLinecap="round" />
      <path d="M37 22L54 6" stroke="#f38241" strokeWidth="8" strokeLinecap="round" />
      <circle cx="24" cy="40" r="20" fill="#b9e8ef" stroke="#45395d" strokeWidth="3" />
      <circle cx="24" cy="40" r="5" fill="#5f5881" />
      <path d="M10 40Q10 27 25 26" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  )
}
function rad(i: number, size: number, d: number) {
  const a = ((i + 0.5) * Math.PI * 2) / size
  return at(50 + d * Math.sin(a), 50 - d * Math.cos(a))
}
function Slice({ i, size, ghost = false }: { i: number; size: number; ghost?: boolean }) {
  const arc = size === 2 ? 'M50 3A47 47 0 0 1 50 97' : 'M50 3A47 47 0 0 1 97 50'
  return (
    <g transform={`rotate(${(i * 360) / size} 50 50)`}>
      <path
        d={arc + 'L50 50Z'}
        stroke={ghost ? '#a7602b' : '#9d4c22'}
        strokeWidth={ghost ? 3 : 1.6}
        strokeDasharray={ghost ? '5 4' : undefined}
        fill={ghost ? '#ffde8a77' : '#ffce44'}
        strokeLinejoin="round"
      />
      {!ghost && (
        <>
          <path d={arc} fill="none" stroke="#b15928" strokeWidth="5" />
          <path d={arc} fill="none" stroke="#ffa443" strokeWidth="3.3" strokeDasharray="9 2" />
          <path
            d={size === 2 ? 'M57 10Q126 50 56 91' : 'M56 10Q83 14 90 44'}
            stroke="#ef6232"
            strokeWidth="3"
            strokeDasharray="5 6"
            fill="none"
          />
        </>
      )}
    </g>
  )
}
function Plate({ serving }: { serving: Serving }) {
  const { size, count, wedges, shift, topping } = serving
  return (
    <span className="fj-full fj-pizza-plate">
      <svg viewBox="0 0 100 100" aria-hidden>
        {range(count).map(i => (
          <Slice key={i} size={size} i={i} ghost={i >= wedges.length} />
        ))}
      </svg>
      {wedges.map((w, i) => (
        <span key={w} className="fj-full fj-pop">
          <Art name={extra[(w + shift) % 4]} className="fj-at" size={size===4 ? '12%' : '24%'} style={rad(i, size, size===4 ? 12 : 31)} />
          <Art name={topping[w]} className="fj-at" size={size===4 ? '23%' : '18%'} style={rad(i, size, size===4 ? 30 : 13)} />
        </span>
      ))}
    </span>
  )
}
export function PizzaParty({ round, win }: GameProps) {
  const menu = menus[round % 3]
  const [book, save] = useState<Serving[]>([])
  const [sauce, pick] = useState([0, 0, 0, 0])
  const [dressed, dress] = useState(false)
  const [cuts, cut] = useState(0)
  const [slices, serve] = useState<number[]>([])
  const [help, nudge] = useState(0)
  const { busy, run } = useAction()
  const pizza = Number(book.length >= menu[0].length)
  const guest = book.length - pizza * menu[0].length
  const orders = menu[pizza]
  const size = orders.reduce((a, b) => a + b)
  const count = orders[guest]
  const shift = round + pizza
  const ready = slices.length === count
  const sliced = cuts === size / 2
  const taken = [...book.slice(pizza * menu[0].length).flatMap(p => p.wedges), ...slices]
  const done = book.length === menu.flat().length
  const ingredient = (i: number) => toppings[(i + 2 * round + pizza) % toppings.length]
  const topping = sauce.map(ingredient)
  const friend = (i: number) => pals[(i + round * 2) % pals.length]
  const serving = { topping, size, count, wedges: slices, shift }
  const free = range(size).filter(i => !taken.includes(i))
  function customize(i: number) {
    if (busy) return
    pick(sauce.map((s, j) => i === j ? (s + 1) % 3 : s))
    dress(true)
  }
  function transfer(i: number) {
    if (ready || taken.includes(i)) nudge(help + 1)
    else {
      serve([...slices, i])
      nudge(0)
    }
  }
  function confirm() {
    if (!ready) return nudge(help + 1)
    save([...book, serving])
    serve([])
    nudge(0)
    if (guest === orders.length - 1) {
      if (pizza) win()
      else {
        cut(0)
        dress(false)
        pick([0, 0, 0, 0])
      }
    }
  }
  return (
    <Scene id="pizza-party">
      <div className={'fj-at fj-banquet' + (done ? ' fj-feast' : '')} style={at(50, done ? 50 : 10)}>
        {menu.flat().map((_, i) => (
          <span key={i} className={done ? 'fj-bob' : ''}>
            {book[i] ? (
              <>
                <Plate serving={book[i]} />
                <Art name={friend(i)} className="fj-diner" />
              </>
            ) : (
              <Art name={friend(i)} style={{ opacity: i === book.length ? 1 : 0.4 }} />
            )}
          </span>
        ))}
      </div>
      {!done && (
        <>
          <div
            className="fj-at fj-pizza"
            style={at(31, 48)}
            onClick={e => {
              if ((e.target as Element).closest('button')) return
              const rect = e.currentTarget.getBoundingClientRect()
              const a = Math.atan2(e.clientX - rect.x - rect.width / 2, rect.y + rect.height / 2 - e.clientY)
              const i = Math.floor((a * size) / (2 * Math.PI) + size) % size
              if (sliced) transfer(i)
              else customize(i)
            }}
          >
            <svg viewBox="0 0 100 100" aria-hidden>
              <circle cx="50" cy="50" r="51" fill="#e6a259" stroke="#984c21" strokeWidth="2" />
              {range(cuts ? cuts * 2 : 2).map(i => (taken.includes(i) ? null : <Slice key={i} i={i} size={cuts ? cuts * 2 : 2} />))}
              {!sliced && <path d={cuts ? 'M2 50H98' : 'M50 2V98'} stroke="#66264d" strokeWidth="2.4" strokeDasharray="4 3" />}
            </svg>
            {free.map(i => (
              <span key={i + topping[i]} className="fj-full fj-sprinkle">
                {size===4 ? <Art name={extra[(i+shift)%4]} size="11%" style={rad(i, size, 12)} className="fj-at" /> : <>
                  <Art name={topping[i]} size="13%" style={rad(i, size, 12)} className="fj-at fj-pop" />
                  <Art name={topping[i]} size="11%" style={rad(i + 0.24, size, 30)} className="fj-at fj-pop" />
                  <Art name={topping[i]} size="11%" style={rad(i - 0.24, size, 30)} className="fj-at fj-pop" />
                </>}
              </span>
            ))}
            {free.map(i =>
              sliced ? (
                <button
                  key={i}
                  className="fj-at fj-wedge"
                  style={{ ...rad(i, size, 29) }}
                  aria-label={'Serve slice ' + (i + 1)}
                  aria-description={topping[i]}
                  onClick={() => transfer(i)}
                >
                  <Art name={size===4 ? topping[i] : extra[(i + shift) % 4]} size="70%" className={help ? 'fj-wiggle' : ''} />
                  {!ready && i === free[0] && <Hand key={help} later={slices.length > 0 && !help} />}
                </button>
              ) : (
                <button key={i} className="fj-at fj-wedge" style={rad(i, size, 29)}
                  aria-label={'Customize slice ' + (i + 1)} aria-description={topping[i]}
                  disabled={busy} onClick={() => customize(i)}>
                  <Art key={topping[i]} name={size===4 ? topping[i] : extra[(i + shift) % 4]} size="66%" className="fj-pop" />
                  <RefreshCw />
                </button>
              ),
            )}
            {busy && (
              <span className={'fj-at fj-cut' + (cuts ? ' fj-across' : '')}>
                <Wheel />
              </span>
            )}
          </div>
          <span className="fj-at fj-chef" style={at(80, 30, 19)}>
            <Art name={sliced ? friend(book.length) : 'mouse-face'} />
            {!sliced && (
              <svg viewBox="0 0 64 32" aria-hidden>
                <path d="M14 30L12 20Q-2 16 7 6Q14 1 22 7Q31-5 41 6Q60 0 61 14Q60 21 51 21V30Z" fill="white" stroke="#643a4b" strokeWidth="2" />
              </svg>
            )}
          </span>
          <button
            className="fj-at fj-serving"
            style={at(80, 56, 33)}
            aria-label={'Return last of ' + count + ' slices'}
            disabled={!sliced || !slices.length}
            onClick={() => {
              serve(slices.slice(0, -1))
              nudge(0)
            }}
          >
            <Plate serving={serving} />
            {!!slices.length && <Undo2 />}
          </button>
          <div className="fj-tray">
            {!sliced ? (
              <>
                {range(3).map(i => (
                  <button
                    key={i}
                    className="fj-tile"
                    aria-label={'Add ' + ingredient(i)}
                    aria-pressed={sauce.slice(0, size).every(s => s === i)}
                    disabled={busy}
                    onClick={() => {
                      pick(sauce.map(() => i))
                      dress(true)
                    }}
                  >
                    <Art name={ingredient(i)} />
                    {sauce.slice(0, size).every(s => s === i) && <Tick />}
                    {!dressed && i === 1 && !cuts && <Hand />}
                  </button>
                ))}
                <button className="fj-tile" aria-label="Cut pizza" aria-disabled={busy} onClick={() => run(570, () => cut(cuts + 1))}>
                  <Wheel />
                  {!busy && (dressed || cuts > 0) && <Hand left />}
                </button>
              </>
            ) : (
              <button className="fj-tile fj-go" style={{ opacity: ready ? 1 : 0.63 }} aria-label="Give plate" onClick={confirm}>
                <Check />
                {ready && <Hand key={help} />}
              </button>
            )}
          </div>
        </>
      )}
      {done && <Sparkles />}
    </Scene>
  )
}
