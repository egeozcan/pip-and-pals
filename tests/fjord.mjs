import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
import { launchBrowser, swipe } from './browser.mjs'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5187/'
const width = Number(process.env.WIDTH || 320)
const height = Number(process.env.HEIGHT || 800)
const rounds = Number(process.env.ROUNDS || 1)
const games = [
  'shadow-zoo',
  'walnut-wiggle',
  'spin-paint',
  'glass-glow',
  'honey-hive',
  'star-seats',
  'pizza-party',
  'bubble-cave',
  'worm-world',
  'skate-lab',
]
const browser = await launchBrowser()
const page = await browser.newPage({
  viewport: { width, height },
  hasTouch: true,
  reducedMotion: process.env.FJORD_MOTION ? 'no-preference' : 'reduce',
})
page.setDefaultTimeout(5000)
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.on('response', r => {
  if (r.status() >= 400) errors.push(r.url())
})
page.on('console', e => {
  if (e.type() === 'error') errors.push(e.text())
})
const board = page.locator('.fj-stage')
const button = name => page.getByRole('button', { name, exact: true })
const tap = name => button(name).tap()
const enter = name => button(name).press('Enter')
const choices = (selector = 'button') => board.locator(selector).evaluateAll(els => els.map(el => el.ariaLabel))
const find = async (prefix, n = 0) => (await choices()).filter(name => name.startsWith(prefix))[n]
const idle = () => board.locator('button[aria-disabled=true]').first().waitFor({ state: 'detached' })
const decode = () => page.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
const count = selector => board.locator(selector).count()
// The portable build embeds the same pieces as data URLs.
const showsPiece = (selector, name) => page.locator(selector).evaluateAll((images, path) => {
  const expected = window.pipAssets?.[path] ?? path
  return images.some(img => img.getAttribute('src') === expected)
}, 'pieces/' + name + '.svg')
let id, round
async function shot(label) {
  if (!process.env.FJORD_SHOTS) return
  await mkdir('output/fjord', { recursive: true })
  await page.screenshot({ path: `output/fjord/${width}-${id}-${round}-${label}.png` })
}

async function verify(label) {
  await idle()
  await page.waitForFunction(() => !document.querySelector('.fj-stage button:active'))
  await decode()
  const invalid = await board.evaluate(el => {
    const frame = el.closest('.fj-scene').getBoundingClientRect()
    return [...el.querySelectorAll('button:enabled')].flatMap(b => {
      const r = b.getBoundingClientRect()
      const hits = b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      return !hits ||
        r.width < 47 ||
        r.height < 47 ||
        r.left < frame.left - 1 ||
        r.right > frame.right + 1 ||
        r.top < frame.top - 1 ||
        r.bottom > frame.bottom + 1
        ? [[b.ariaLabel, r.width, r.height, r.x, r.y, hits]]
        : []
    })
  })
  assert.deepEqual(invalid, [], label + ' clipped or obscured targets')
  await shot(label)
}

async function shadow() {
  for (let i = 0; i < 2; i++) {
    const guest = await find('Invite ')
    await tap(guest)
    assert.equal(await button(guest).getAttribute('aria-pressed'),'true')
    await enter('Stage light')
    assert.equal(await button('Stage light').getAttribute('aria-pressed'),'true')
    await enter(guest)
    if(i===1){
      const spots=await choices('.fj-perch')
      await tap(spots[0])
      await tap(spots[3])
      assert.ok(await button('Show puppet').isDisabled())
      assert.ok(await board.locator('.fj-try-ear').isVisible())
      await tap(spots[0])
      await tap(spots[3])
    }
    assert.ok(await button('Show puppet').isDisabled())
    await tap('Turn right ear')
    await tap('Turn right ear')
    if (i === 1) await enter('Turn right ear')
    assert.ok(await button('Show puppet').isDisabled())
    await enter('Turn left ear')
    await verify('posed' + i)
    await tap('Show puppet')
  }
  assert.equal(await count('.fj-guest'), 4)
}

async function walnut() {
  let snack = ''
  for (let i = 0; i < 3; i++) {
    const target = (await choices('.fj-nut-memory'))[0].slice(7)
    if (i) assert.equal(target, snack)
    await tap('Hide snack clues')
    await tap('Swap shells')
    if (!process.env.FJORD_MOTION) {
      const preview = await choices('.fj-walnut')
      assert.ok(preview.includes('Lift ' + target + ' shell'))
      assert.equal(await count('.fj-closed-eye'), 0)
    }
    await idle()
    const xs=await board.locator('.fj-walnut').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().x))
    assert.deepEqual(xs,[...xs].sort((a,b)=>a-b))
    assert.ok((await choices('.fj-walnut')).every(name => name.startsWith('Lift mystery shell ')))
    await enter('Show snack clues')
    const right = 'Lift ' + target + ' shell'
    const wrong = (await choices('.fj-walnut')).find(s => s !== right)
    await tap(wrong)
    await verify('peek' + i)
    await enter('Watch again')
    await idle()
    assert.equal(await count('.fj-open'), 0)
    await tap(right)
    const gift = await find('Give ', i % 2)
    snack = gift.slice(5)
    await tap(gift)
  }
  assert.equal(await count('.fj-juggle'), 3)
}

async function paint() {
  const plate = button('Paint a streak')
  assert.ok(await button('Test spinner').isDisabled())
  await plate.tap()
  await tap('Undo pour')
  assert.ok(await button('Test spinner').isDisabled())
  await plate.tap({ position: { x: 12, y: 10 } })
  await tap(await find('Paint 2 '))
  await tap('Reverse wheel')
  await plate.press('ArrowDown')
  await board.locator('.aim-cursor').waitFor()
  await plate.press('Enter')
  await tap(await find('Paint 3 '))
  const box = await plate.boundingBox()
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.4)
  await page.mouse.down()
  await plate.dispatchEvent('pointercancel',{ pointerType:'touch', pointerId:992, isPrimary:false })
  await page.mouse.move(box.x + box.width * 1.04, box.y + box.height * 0.7, { steps: 20 })
  await page.mouse.up()
  assert.equal(await count('.fj-plate polyline'), 6)
  await tap('Repeat pattern 1')
  await enter('Repeat pattern 2')
  assert.equal(await count('.fj-plate use'), 3)
  await tap('Test spinner')
  await verify('test')
  await tap('Paint more')
  await verify('pours')
  await tap('Test spinner')
  await enter(await find('Launch top 2 '))
  assert.equal(await count('.fj-plate polyline'), 6)
  assert.equal(await count('.fj-plate use'), 3)
}

async function glass() {
  assert.ok(await button('Shine a light').isDisabled())
  await tap('Mirror glass')
  await tap('Fill pane 1')
  assert.equal(await button('Fill pane 4').getAttribute('aria-description'), 'Glass 1')
  await tap('Undo glass')
  assert.equal(await button('Fill pane 4').getAttribute('aria-description'), 'Empty')
  await enter('Mirror glass')
  if(round % 3 === 0) {
    const glass = await board.locator('.fj-glass').boundingBox()
    await page.touchscreen.tap(glass.x + glass.width * .87, glass.y + glass.height * .08)
    assert.equal(await button('Fill pane 6').getAttribute('aria-description'), 'Glass 1')
    await tap('Undo glass')
  }
  await tap('Fill pane 1')
  await tap('Glass 2')
  await tap('Fill pane 1')
  await tap('Undo glass')
  for (let i = 2; i <= 6; i++) {
    await tap('Glass ' + ((i % 3) + 1))
    await enter('Fill pane ' + i)
  }
  await verify('all')
  await tap('Shine a light')
  await tap('Light right')
  await verify('projection')
  await tap('Change panes')
  await tap('Undo glass')
  await tap('Fill pane 5')
  await tap('Shine a light')
  await enter('Light left')
  await tap('Hang ornament')
  assert.equal(await count('.fj-sun'),0)
  assert.equal(await count('.fj-hanging circle[stroke-dasharray], .fj-projection circle[stroke-dasharray]'),0)
}

async function honey() {
  const crowns=()=>board.locator('.fj-bee-crown .fj-mark').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('fill')))
  const bees=await crowns()
  if(round) {
    const shares=await choices('.fj-share-jars')
    assert.equal(shares.length,2)
    const choice=shares[round%2]
    await tap(choice)
    const [left,right]=choice.match(/\d+/g).map(Number)
    assert.equal(await count('.fj-reserve .fj-drop'),right)
    assert.equal(await count('button.fj-jar .fj-drop')-1,left)
    await verify('share')
  }
  for (let i = 1; i <= 2; i++) {
    const lid = 'Seal jar ' + i
    await tap(lid)
    const start = await choices('.fj-cell')
    const food = await find('Pour ')
    await tap(food)
    if(i===1 && round) assert.equal(await count('.fj-reserve .fj-jar-lid > span'), start.length - 1)
    await enter('Return ' + food.slice(5))
    assert.deepEqual(await choices('.fj-cell'), start)
    if (i === 2) await tap(await find('Sealed '))
    for (const cell of start.filter(s => s.startsWith('Pour ')).reverse()) {
      if (await count('.fj-ready')) break
      await tap(cell)
    }
    assert.equal(await count('.fj-ready'), 1)
    if (i === 1) {
      const current = await choices('.fj-cell')
      assert.ok(await button(await find('Save for next jar ')).isDisabled())
      assert.deepEqual(await choices('.fj-cell'), current)
    }
    await verify('recipe' + i)
    await enter(lid)
    if (i === 1) {
      await tap('Reopen first jar')
      assert.equal(await count('.fj-ready'), 1)
      await tap(lid)
    }
  }
  assert.equal(await count('.fj-honey-stick'), 2)
  assert.equal(await count('.fj-honey-stick .fj-drop'),4+round%3)
  assert.equal(await count('.fj-jar-badge'),2)
  if(round) assert.deepEqual(await crowns(),bees)
}

async function seats() {
  const initial = await choices('.fj-cabin')
  let gate = 0
  for (let i = 0; i < 3; i++) {
    const ticket = (await choices('.fj-ticket'))[0]
    const distance = Number(ticket.split(' ')[1])
    const seats = await choices('.fj-cabin')
    await tap(seats[gate])
    const rider = (await choices('.fj-tray button:enabled')).at(-1)
    await tap(rider)
    if(i===1){
      await page.locator('.picture-hint').tap()
      assert.equal(await page.locator('.fj-clue-count i').count(),distance)
      assert.ok(await showsPiece('.clue-example img:first-child', rider.slice(10)))
      await page.locator('.picture-hint').tap()
    }
    for (let j = 0; j < distance; j++) await tap(ticket)
    assert.equal(await count('.fj-wheel .fj-counted'), distance)
    await tap(seats[gate])
    assert.deepEqual(await choices('.fj-cabin'), seats)
    assert.equal(await count('.fj-wheel .fj-step-bead'), distance)
    gate = (gate + distance) % initial.length
    assert.match(seats[gate], /empty/)
    await verify('count' + i)
    await enter(seats[gate])
    await idle()
    assert.ok((await choices('.fj-cabin'))[gate].includes(rider.slice(10)))
  }
}

async function pizza() {
  const menu = [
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
  ][round % 3]
  for (const orders of menu) {
    await tap(await find('Add ', 2))
    const slice = button('Customize slice 1')
    const topping = await slice.getAttribute('aria-description')
    await slice.tap()
    const chosen = await slice.getAttribute('aria-description')
    assert.notEqual(chosen, topping)
    while (await find('Cut pizza')) {
      await tap('Cut pizza')
      await idle()
    }
    assert.equal(await button('Serve slice 1').getAttribute('aria-description'), chosen)
    for (const count of orders) {
      await tap('Give plate')
      const plate = 'Return last of ' + count + ' slices'
      assert.ok(await button(plate).isDisabled())
      const before = await choices('.fj-wedge')
      await tap(before.at(-1))
      await enter(plate)
      assert.deepEqual(await choices('.fj-wedge'), before)
      for (let j = 0; j < count; j++) await tap((await choices('.fj-wedge')).at(-1))
      const remaining = await choices('.fj-wedge')
      if (remaining.length) await tap(remaining[0])
      assert.deepEqual(await choices('.fj-wedge'), remaining)
      await verify('plate' + before.length)
      await tap('Give plate')
    }
  }
}

async function bubbles() {
  for (let i = 0; i < 3; i++) {
    await tap('Send pulse')
    await tap(await find('Bubble 1 '))
    await tap(await find('Bubble 1 '))
    assert.equal(await count('.fj-charged'), 0)
    const bubbles = await choices('.fj-bubble')
    const start = await button(bubbles[0]).boundingBox()
    const end = await button(bubbles[1]).boundingBox()
    await swipe(page, [start, end].map(box => [box.x + box.width / 2, box.y + box.height / 2]), 5)
    assert.equal(await count('.fj-charged'), 2)
    await tap(bubbles[0])
    await tap(bubbles[1])
    assert.equal(await count('.fj-charged'), 0)
    const first = bubbles.length === 5 ? 3 : bubbles.length === 4 ? 2 : 1
    await tap(bubbles[first])
    await tap('Send pulse')
    assert.equal(await count('.fj-collected'), 0)
    await verify('gap' + i)
    if (bubbles.length > 2 && round % 2 === 0) {
      for (const b of bubbles.slice(0, bubbles.length===5?3:2)) if ((await button(b).getAttribute('aria-pressed')) !== 'true') await tap(b)
      assert.equal(await count('.fj-collected'), 1)
    } else for (const b of bubbles) if (b !== bubbles[first]) await tap(b)
    assert.ok(await count('.fj-found'))
    await verify('linked' + i)
    await enter('Send pulse')
    await idle()
    assert.equal(await count('.fj-porthole'), i + 1)
  }
}

async function worm() {
  const soil = button('Dig a tunnel')
  const crop = button('Choose crop 1')
  const initial = await crop.getAttribute('aria-description')
  await crop.press('Enter')
  const planted = await crop.getAttribute('aria-description')
  assert.notEqual(planted, initial)
  assert.ok(await button('Flood garden').isDisabled())
  await soil.press('ArrowUp')
  await board.locator('.aim-cursor').waitFor()
  await soil.press('Enter')
  await tap('Undo tunnel')
  const box = await soil.boundingBox()
  const roots = await board.locator('.fj-root').evaluateAll(nodes =>
    nodes.map(n => {
      const b = n.getBoundingClientRect()
      return { x: b.left + b.width / 2, y: b.top + b.height / 2 }
    }),
  )
  const first = roots[0]
  await page.mouse.move(box.x + box.width * 0.17, box.y + box.height * 0.75)
  await page.mouse.down()
  await page.mouse.move(first.x, first.y, { steps: 10 })
  await page.mouse.up()
  assert.ok(await count('.fj-watered'))
  for (const p of roots.slice(1)) await page.touchscreen.tap(p.x, p.y)
  assert.equal(await count('.fj-watered'), 3)
  await verify('ready')
  await enter('Flood garden')
  assert.equal(await count('.fj-tray'), 0)
  assert.ok(await showsPiece('.fj-root img', planted))
}

async function skate() {
  const rug = button('Carpet')
  if (await rug.count() && await rug.getAttribute('aria-pressed') === 'true') await rug.tap()
  await tap('Jump')
  await tap('Ramp 2')
  await tap('Roll to 2')
  await idle()
  assert.equal(await count('.fj-banner svg'), 1)
  await enter('Jump')
  await tap('Roll to 2')
  await idle()
  assert.equal(await count('.fj-banner img'), 1)
  if (await rug.count()) {
    await rug.tap()
    assert.equal(await rug.getAttribute('aria-pressed'), 'true')
    assert.ok(await find('Roll to 1'))
  } else await tap('Ramp 1')
  await enter('Roll to 1')
  await idle()
  await tap('Ramp 3')
  if (await rug.count()) {
    assert.ok(await find('Roll to 2'))
    await rug.tap()
    assert.equal(await rug.getAttribute('aria-pressed'), 'false')
  }
  await verify('tall')
  await tap('Roll to 3')
}

try {
  const solve = [shadow, walnut, paint, glass, honey, seats, pizza, bubbles, worm, skate]
  for (const [index, game] of games.entries()) {
    if (process.env.FJORD_GAME && process.env.FJORD_GAME !== game) continue
    id = game
    await page.goto(base + '#/' + id)
    await page.locator('.fj-' + id).waitFor()
    await tap('Restart')
    for (round = 0; round < rounds; round++) {
      const initial = await choices()
      await verify('start')
      if (index < 6) {
        await page.locator('.picture-hint').tap()
        await board.locator('.fj-hand').first().waitFor()
        await page.locator('.picture-hint').tap()
      }
      await solve[index]()
      await button('Next round').waitFor()
      await decode()
      await shot('won')
      console.log('Passed ' + id + ' at ' + width + '×' + height + ', round ' + (round + 1))
      if (round + 1 === rounds) {
        await tap('Play again')
        assert.deepEqual(await choices(), initial, 'replay changed the challenge')
      } else await tap('Next round')
    }
  }
  assert.deepEqual(errors, [])
} catch (error) {
  console.error(page.url(), await choices())
  await shot('error')
  throw error
} finally {
  await browser.close()
}
