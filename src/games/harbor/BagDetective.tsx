import { useState } from 'react'
import { ScanLine, ArrowDown, Search, X } from 'lucide-react'
import { Art, type GameProps, useStageHint } from '../../kit'
import { Scene, Tile, Dock, Hand, Tick, pals, pos, seq, dyes } from './shared'
const toys = [
  'rocket',
  'teddy-bear',
  'kite',
  'soccer-ball',
  'balloon',
  'star',
  'basketball',
  'carrot',
  'cookie',
  'crab',
  'crown',
  'ribbon',
]
const labels = [
  'sunflower',
  'comet',
  'butterfly',
  'four-leaf-clover',
  'crescent-moon',
  'tulip',
  'sun',
  'pineapple',
  'lady-beetle',
]
export function BagDetective({ round, win }: GameProps) {
  const n = round % 3
  const [found, board] = useState<number[]>([])
  const [guest, choose] = useState(0)
  const [scan, reveal] = useState([false, false])
  const [picked, pick] = useState(-1)
  const [help, cue] = useState(false)
  const [leaving, depart] = useState(false)
  const stage = found.length
  const waiting = stage === 1 && guest < 0
  const done = stage === 3
  useStageHint(done ? 'bag-train' : undefined, pals[n * 3])
  const remix = Math.floor(round / 3)
  const toy = (i: number, j: number) => toys[(i * 2 + n * 4 + j + remix) % toys.length]
  const owner = (i: number) => pals[n * 3 + i]
  const stamp = (i: number) => labels[n * 3 + i]
  const pair = [toy(guest, 0), toy(guest, 1)]
  const right = stage === 2 || n === 1 ? [...pair].reverse() : pair
  const bags = [right, stage === 0 ? [toy(guest, 2), toy(guest, 3)] : [right[0], toy(guest, 3)]]
  if (stage) bags.push([toy(guest, 4), right[1]])
  // Offset a single matching pair among two or three cases. In later
  // searches each row alone leaves a different plausible decoy.
  const target = (n + stage + 1 + remix) % bags.length
  const selected = picked === target
  const ready = scan.every(Boolean)
  const peek = picked < 0 ? [] : bags[(picked - target + bags.length) % bags.length]
  function inspect(i: number) {
    reveal(scan.map((v, k) => (k === i ? !v : v)))
    cue(false)
  }
  function handoff() {
    if (!selected) {
      reveal([true, true])
      cue(true)
      return
    }
    board([...found, guest])
    pick(-1)
    cue(false)
    reveal([false, false])
    choose(stage === 1 ? 3 - guest : -1)
  }
  function caseToys(i: number) {
    return (
      <>
        {[0, 1].map((j) => (
          <span key={j} style={{ width: '42%', aspectRatio: 1 }}>
            <Art name={toy(i, j)} />
          </span>
        ))}
      </>
    )
  }
  return (
    <Scene id="bag-detective">
      {done || waiting ? (
        <>
          <span className="hb-card" style={pos(50, 22, 56, 28)}>
            {picked >= 0 ? (
              caseToys(picked)
            ) : (
              <>
                <span style={{ width: '42%', aspectRatio: 1 }}>
                  <Art name="otter" />
                </span>
                <span style={{ width: '34%' }}>
                  <Search />
                </span>
              </>
            )}
          </span>
          <div style={{ ...pos(50, 64, 100, 5), background: '#635475', borderRadius: '4cqmin' }} />
          {(done ? found : [1, 2]).map((i, j) => (
            <button
              key={i}
              style={{
                ...pos(done ? 18 + j * 32 : 32 + j * 36, 49, 26, 27),
                background: dyes[i],
                border: '1cqmin solid white',
              }}
              className={leaving ? 'hb-card hb-depart' : 'hb-card'}
              aria-label={
                (done ? 'Carriage ' : 'Choose ') + owner(i) + ', ' + toy(i, 0) + ' and ' + toy(i, 1)
              }
              aria-pressed={picked === i}
              onClick={() => (done ? pick(i) : choose(i))}
            >
              <Art name={owner(i)} size="78%" />
              <Art name={stamp(i)} style={pos(83, 83, 47)} />
              {[25, 75].map((x) => (
                <span
                  key={x}
                  className="hb-train-wheel"
                  style={{
                    ...pos(x, 104, 27),
                    background: 'linear-gradient(90deg, #f7c032 38%, #fff8cc 38% 62%, #f7c032 62%)',
                    border: '1cqmin solid #3c3657',
                    borderRadius: '50%',
                  }}
                />
              ))}
              {j === 0 && picked < 0 && <Hand />}
            </button>
          ))}
          <Dock>
            {picked >= 0 && <Art name={owner(picked)} size="19cqmin" />}
            <Tile
              name="Depart"
              disabled={!done || picked < 0}
              hint
              act={() => {
                depart(true)
                win()
              }}
            >
              <Art name="locomotive" />
            </Tile>
          </Dock>
        </>
      ) : (
        <>
          <button
            aria-label={'Return to ' + owner(guest) + ', looking for ' + pair.join(' and ')}
            onClick={handoff}
            disabled={picked < 0 || !ready}
            className="hb-card"
            style={{ ...pos(53, 16, 75, 25), borderRadius: '8cqmin' }}
          >
            <span style={{ width: '28%', aspectRatio: 1 }}>
              <Art name={owner(guest)} />
            </span>
            {pair.map((name) => (
              <span
                key={name}
                className={ready && stage && !peek.includes(name) ? 'hb-compare-toy' : ''}
                style={{
                  width: '29%',
                  aspectRatio: 1,
                  position: 'relative',
                  background: (help || ready) && !peek.includes(name) ? '#ffe49a' : '#def9f8',
                  borderRadius: '35%',
                }}
              >
                <Art name={name} />
                {scan[peek.indexOf(name)] && (
                  <span className="hb-found-toy">
                    <Tick />
                  </span>
                )}
              </span>
            ))}
            {ready && selected && <Hand />}
          </button>
          <span style={{ ...pos(11, 31, 9), color: '#225e71' }}>
            <ArrowDown strokeWidth={4} />
          </span>
          <div
            className="hb-card"
            style={{
              ...pos(60, 73, 78, 7),
              background: 'repeating-linear-gradient(90deg,#56617d 0 7%,#937876 7% 9%)',
            }}
          />
          {[0, 1].map((j) => (
            <button
              key={j}
              className="hb-tile"
              style={pos(11, 44 + 20 * j, 19.2)}
              aria-label={'Scan row ' + (j + 1)}
              onClick={() => inspect(j)}
              aria-pressed={scan[j]}
            >
              <ScanLine />
              {scan[j] && <Tick />}
              {!scan[j] && scan.findIndex((v) => !v) === j && <Hand later={j === 1} />}
            </button>
          ))}
          {seq(bags.length).map((i) => {
            const bag = bags[(i - target + bags.length) % bags.length]
            const eliminated = (picked === i || help) && bag.some((v, j) => scan[j] && !pair.includes(v))
            return (
              <button
                key={i}
                className={'hb-shade hb-case' + (stage ? ' hb-compare' : '')}
                style={{
                  ...pos(60 + (i - (bags.length - 1) / 2) * 26, 54, 24, 40),
                  background: dyes[i],
                  border: '.9cqmin solid #6d424a',
                  borderRadius: '4cqmin',
                }}
                aria-label={
                  'Case ' + (i + 1) + ', ' + bag.map((v, j) => (scan[j] ? v : 'covered')).join(' and ')
                }
                aria-pressed={picked === i}
                onClick={() => {
                  pick(i)
                  if (!scan.some(Boolean)) inspect(0)
                  if (i !== picked) cue(false)
                }}
              >
                <span
                  style={{
                    ...pos(50, -6, 57, 15),
                    border: '1.4cqmin solid #7d5039',
                    borderBottom: 'none',
                    borderRadius: '4cqmin 4cqmin 0 0',
                  }}
                />
                {bag.map((v, j) => (
                  <span
                    key={j}
                    style={{
                      ...pos(50, 25 + 50 * j, 82, 45),
                      background: scan[j] ? '#fffae9' : '#ffffff77',
                      borderRadius: '25%',
                    }}
                  >
                    {scan[j] ? (
                      <>
                        <Art className="hb-pop" name={v} />
                        {picked === i && pair.includes(v) && <Tick />}
                      </>
                    ) : (
                      <Art name={stamp((guest + i - target + 3) % 3)} size="56%" />
                    )}
                  </span>
                ))}
                {eliminated && (
                  <span
                    className="hb-not-a-match"
                    style={{
                      ...pos(50, 50, 73, 33),
                      color: '#c62e42',
                      background: '#fff9e8',
                      borderRadius: '50%',
                    }}
                  >
                    <X strokeWidth={5} />
                  </span>
                )}
                {picked === i && (
                  <span style={{ ...pos(50, -1, 50, 29), background: '#fff', borderRadius: '50%' }}>
                    <Search />
                  </span>
                )}
                {ready && target === i && !selected && <Hand later={!help} />}
              </button>
            )
          })}
          {scan.map(
            (seen, j) => seen && <span key={j} className="hb-scan" style={pos(21, 44 + j * 20, 1.3, 17)} />,
          )}
          <Dock>
            <Art name="locomotive" size="18cqmin" />
            {seq(3).map((i) => (
              <span
                className="hb-card"
                style={{ height: '15cqmin', width: '17cqmin', position: 'relative' }}
                key={i}
              >
                {i < stage && (
                  <>
                    <Art name={owner(found[i])} />
                    <Art name={stamp(found[i])} style={pos(86, 75, 55)} />
                  </>
                )}
              </span>
            ))}
            <Art name="otter" size="17cqmin" />
          </Dock>
        </>
      )}
    </Scene>
  )
}
