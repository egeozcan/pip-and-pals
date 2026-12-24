import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
const base = process.env.BASE_URL ?? 'http://127.0.0.1:5187/'
const width = Number(process.env.WIDTH || 320)
const height = Number(process.env.HEIGHT || 480)
const rounds = Number(process.env.ROUNDS || 1)
const browser = await chromium.launch()
const page = await browser.newPage({
  viewport: { width, height },
  hasTouch: true,
  reducedMotion: process.env.HARBOR_MOTION ? 'no-preference' : 'reduce',
})
page.setDefaultTimeout(5000)
const errors = []
page.on('pageerror', (err) => errors.push(err.message))
page.on('console', (e) => {
  if (e.type() === 'error') errors.push(e.text())
})
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url())
})
const board = page.locator('.hb-stage')
const button = (name) => page.getByRole('button', { name, exact: true })
const tap = (name) => button(name).tap()
const key = (name) => button(name).press('Enter')
const choices = async (selector = 'button') =>
  board.locator(selector).evaluateAll((els) => els.map((el) => el.ariaLabel))
const find = async (prefix, i = 0) => (await choices()).filter((n) => n.startsWith(prefix))[i]
const hint = async () => board.locator('button:enabled:has(.hb-hand)').first().getAttribute('aria-label')
const idle = async () => board.locator('[aria-disabled=true]').first().waitFor({ state: 'detached' })
let id, round
async function shot(label) {
  if (!process.env.HARBOR_SHOTS) return
  await mkdir('output/harbor', { recursive: true })
  await page.screenshot({ path: 'output/harbor/' + width + '-' + id + '-' + round + '-' + label + '.png' })
}
async function check(label) {
  await idle()
  await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())))
  // Ducks swap places and crown jewels move to the middle. Check their settled hit areas.
  if (process.env.HARBOR_MOTION) {
    await board.evaluate((el) =>
      Promise.allSettled(
        [...el.querySelectorAll('button')].flatMap((b) =>
          b
            .getAnimations()
            .filter((a) => a.effect?.getTiming().iterations !== Infinity)
            .map((a) => a.finished),
        ),
      ),
    )
  }
  if (label === 'start')
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
  const broken = await board.evaluate((el) => {
    const frame = el.closest('.hb-scene').getBoundingClientRect()
    return [...el.querySelectorAll('button:enabled')].flatMap((b) => {
      const r = b.getBoundingClientRect()
      const hits = b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      return !hits ||
        r.width < 47 ||
        r.height < 47 ||
        r.left < frame.left - 1 ||
        r.top < frame.top - 1 ||
        r.right > frame.right + 1 ||
        r.bottom > frame.bottom + 1
        ? [[b.ariaLabel, r.width, r.height, r.x, r.y, hits]]
        : []
    })
  })
  assert.deepEqual(broken, [], label + ' clipped or obscured targets')
  await shot(label)
}
async function cog() {
  for (let i = 0; i < 2; i++) {
    const pegs = (await choices()).filter((s) => s.startsWith('Peg '))
    const first = pegs[0]
    await tap('Wheel ' + (3 - Number(first.at(-1))))
    await tap(first)
    assert.ok(await button(first).isEnabled())
    await check('miss' + i)
    for (const peg of pegs.reverse()) {
      await tap('Wheel ' + peg.at(-1))
      await key(peg)
    }
    const toy = await find('Balance ', i)
    assert.ok(await button(toy).isDisabled())
    await tap('Swap gears')
    if (i) await tap('Swap gears')
    await check('prop' + i)
    await tap(toy)
  }
  await key('Reverse act')
  await check('show')
  await tap('Take a bow')
}
async function bag() {
  for (let i = 0; i < 3; i++) {
    if (i === 1) await key(await find('Choose ', 1))
    await tap('Scan row 1')
    await check('half' + i)
    await key('Scan row 2')
    const right = await hint()
    const wrong = (await choices()).find((s) => s.startsWith('Case ') && s !== right)
    await tap(wrong)
    const send = await find('Return to ')
    await tap(send)
    assert.equal(await hint(), right)
    await check('both' + i)
    await tap(right)
    await tap(send)
  }
  await tap(await find('Carriage ', 2))
  await check('train')
  await key(await find('Carriage '))
  await tap('Depart')
}
async function post() {
  const pad = button('Ink block')
  await pad.tap({ position: { x: 1, y: 1 } })
  await tap('Peel print')
  assert.ok(await button('Press card').isDisabled())
  for (let i = 1; i <= 3; i++) {
    await tap('Stamp ' + i)
    await pad.press('ArrowRight')
    await pad.press('Enter')
  }
  await check('block')
  await tap('Press card')
  await tap('Edit block')
  await pad.tap({ position: { x: 1, y: 1 } })
  await tap('Press card')
  await check('post')
  await key('Send 2')
  await tap('Turn postcard')
  await check('reply')
  await key('Turn postcard')
  assert.equal(await page.evaluate(() => document.activeElement.ariaLabel), 'Turn postcard')
  await tap('Keep both')
}
async function buns() {
  await tap('Paw 2')
  await tap('Paw 2')
  await key('Paw 1')
  await tap('Fill bun')
  await tap('Add filling')
  await tap('Undo filling')
  await button('Add filling').press('ArrowUp')
  await key('Add filling')
  await tap('Filling 2')
  await button('Add filling').tap({ position: { x: 25, y: 5 } })
  await tap('Reshape')
  await tap('Paw 1')
  await tap('Paw 1')
  await tap('Fill bun')
  await check('fill')
  await tap('Fold bun')
  for (const n of [1, 2]) {
    await tap('Fold ' + n)
    await check('fold' + n)
  }
  await tap('Start oven')
  for (let i = 0; i < 4; i++) await key('Turn oven knob')
  await check('bake')
  await tap('Take out')
  await tap('Peek inside bun')
  await tap('Peek inside bun')
  await tap('Serve')
}
async function duck() {
  await tap('Slide duck 2')
  await idle()
  await tap('Slide duck 1')
  await idle()
  await key('Lift duck 2')
  await idle()
  for (let i = 0; i < 14 && !(await find('Lead duck ')); i++) {
    await check('swim' + i)
    if (await find('Open gate')) await tap('Open gate')
    else await tap(await find('Slide duck '))
    await idle()
  }
  await tap('Lead duck 2')
  await key('Lead duck 1')
  await check('parade')
  await tap('Splash parade')
}
async function clock() {
  for (let i = 0; i < 3; i++) {
    const target = await find('Hatch ')
    await tap(target)
    for (let j = 0; j < 7 && (await hint()) !== target; j++) await tap(await hint())
    await check('hour' + i)
    await key(target)
    await tap('Feathers ' + ((i % 2) + 1))
    await check('chicks' + i)
    await tap('Tuck in')
  }
  for (const i of [1, 2, 3]) await tap('Door ' + i)
  await check('all')
  await tap('Door 1')
  assert.ok(await button('Ring bell').isEnabled())
  await tap('Door 2')
  assert.ok(await button('Ring bell').isDisabled())
  await tap('Door 1')
  await key('Ring bell')
}
async function cars() {
  for (let i = 0; i < 2; i++) {
    await tap('Build road')
    await key('Lift road')
    if (round % 3 === 0 && !i) {
      const area = await button('Build road').boundingBox()
      const move = (x, y) =>
        page.mouse.move(area.x + (area.width * x) / 100, area.y + (area.height * y) / 100, { steps: 5 })
      await move(31, 29)
      await page.mouse.down()
      await move(51, 11)
      await move(51, 30)
      await page.mouse.up()
      await key('Lift road')
      assert.ok(await button('Lift road').isEnabled(), 'Drag lays multiple paving stones')
    }
    await key('Build road')
    await tap('Tires 2')
    for (let j = 0; j < 15 && (await button('Build road').isEnabled()); j++) await key('Build road')
    await tap('Car 2')
    await tap('Undo car')
    for (let j = 0; j < 6 && (await button('Race').isDisabled()); j++) await tap('Car ' + ((j % 3) + 1))
    await check('team' + i)
    await tap('Race')
    if (i === 0) await button('Tires 2').waitFor()
    else await button('Replay road 1').waitFor()
  }
  await check('arcade')
  await tap('Replay road 2')
  await tap('Replay road 1')
  await tap('Raise trophy')
}
async function fountain() {
  await tap('Pump')
  await tap('Drain')
  await tap('Change ball')
  for (let i = 0; i < 18 && !(await find('Star ')); i++) {
    await check('wheel' + i)
    await tap(await hint())
  }
  await tap('Star 3')
  await tap('Star 3')
  assert.ok(await button('Splash Fox').isDisabled())
  await tap('Star 1')
  await key('Star 2')
  await check('jets')
  await tap('Splash Fox')
}
async function cuttle() {
  for (let i = 0; i < 4; i++) {
    await tap(await hint())
    const right = await hint()
    assert.match(right, /Skin/)
    await tap('Skin ' + ((Number(right.at(-1)) % 3) + 1))
    await tap('Hide')
    await check('miss' + i)
    assert.equal(await hint(), right)
    await tap(right)
    if ((await hint()) === 'Turn skin') await key('Turn skin')
    await tap('Hide')
    await check('hidden' + i)
    await tap('Pop out')
  }
  await tap('Lead friend 1')
  await tap('Lead friend 2')
  await check('school')
  await key('Ink heart')
}
async function forge() {
  for (let i = 0; i < 2; i++) {
    await tap('Mineral ' + (i + 1))
    await key('Rain')
    while (await find('Snow')) await tap('Snow')
    await check('cool' + i)
    await tap('Chip stone')
    await key('Chip stone')
    await check('open' + i)
    await tap('Keep crystals')
  }
  await tap('Crown 1')
  await tap('Switch light')
  await tap('Crown 2')
  await check('crown')
  await key('Fly')
}
const games = {
  'cog-circus': cog,
  'bag-detective': bag,
  'stamp-post': post,
  'bunny-buns': buns,
  'duck-drain': duck,
  'cuckoo-cottage': clock,
  'comet-cars': cars,
  'fountain-fox': fountain,
  'cuttle-club': cuttle,
  'crystal-forge': forge,
}
try {
  for (const [slug, solve] of Object.entries(games)) {
    if (process.env.HARBOR_GAME && !process.env.HARBOR_GAME.split(',').includes(slug)) continue
    id = slug
    await page.goto(base + '#/' + id)
    await page.locator('.hb-' + id).waitFor()
    await tap('Restart')
    for (round = 0; round < rounds; round++) {
      const initial = await choices()
      await check('start')
      await solve()
      await button('Next round').waitFor()
      await shot('won')
      console.log('Passed ' + id + ' at ' + width + '×' + height + ', round ' + (round + 1))
      if (round + 1 < rounds) await tap('Next round')
      else {
        await tap('Play again')
        assert.deepEqual(await choices(), initial)
      }
    }
  }
  assert.deepEqual(errors, [])
} catch (err) {
  console.error(page.url(), await choices(), errors)
  await shot('error')
  throw err
} finally {
  await browser.close()
}
