import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
import { launchBrowser } from './browser.mjs'
const base = process.env.BASE_URL ?? 'http://127.0.0.1:5187/'
const width = Number(process.env.WIDTH || 320)
const height = Number(process.env.HEIGHT || 480)
const rounds = Number(process.env.ROUNDS || 1)
const browser = await launchBrowser()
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
    const arrows = board.locator('.hb-gear-arrow svg')
    const before = await arrows.evaluateAll((els) => els.map((el) => el.outerHTML))
    await key('Turn key')
    const after = await arrows.evaluateAll((els) => els.map((el) => el.outerHTML))
    assert.ok(after.length > 1)
    assert.notDeepEqual(before, after)
    assert.ok(await button(toy).isEnabled())
    assert.equal(await board.locator('.hb-prop-target').count(), 1)
    if (i) await tap('Swap gears')
    await check('prop' + i)
    await tap(toy)
  }
  assert.ok(await button('Take a bow').isEnabled())
  await tap(await find('Change toy for '))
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
    if (i) {
      assert.equal(await board.locator('.hb-compare-toy').count(), 2)
      const delay = await button(right)
        .locator('.hb-hand')
        .evaluate((el) => getComputedStyle(el).animationDelay)
      assert.match(delay, /8\.5s/)
    }
    assert.equal(await board.locator('.hb-not-a-match').count(), 0)
    const wrong = (await choices()).find((s) => s.startsWith('Case ') && s !== right)
    await tap('Scan row 1')
    await tap(await find(right.split(',')[0]))
    assert.ok(await button(await find('Return to ')).isDisabled())
    assert.equal(await board.locator('.hb-found-toy').count(), 1)
    await key('Scan row 1')
    assert.equal(await board.locator('.hb-found-toy').count(), 2)
    await tap(wrong)
    const send = await find('Return to ')
    assert.match(send, /looking for .* and /)
    assert.equal(await hint(), right)
    assert.equal(await board.locator('.hb-not-a-match').count(), 1)
    await tap(send)
    assert.equal(await hint(), right)
    assert.equal(await button(right).locator('.hb-later').count(), 0)
    await check('both' + i)
    await tap(right)
    await tap(send)
  }
  await tap(await find('Carriage ', 2))
  await check('train')
  await key(await find('Carriage '))
  await tap('Depart')
  assert.equal(await board.locator('.hb-depart .hb-train-wheel').count(), 6)
}
async function post() {
  const pad = button('Ink block')
  await pad.tap({ position: { x: 1, y: 1 } })
  await tap('Peel print')
  assert.ok(await button('Press card').isDisabled())
  for (let i = 1; i <= 3; i++) {
    if (i === 2) await key('Turn stamp')
    if (i > 1) await tap('Resize stamp')
    await tap(await find('Stamp ', i - 1))
    await pad.press('ArrowRight')
    await pad.press('Enter')
  }
  await check('block')
  await tap('Press card')
  await tap('Edit block')
  await tap('Peel print')
  await pad.tap({ position: { x: 1, y: 1 } })
  await pad.tap({ position: { x: 1, y: 1 } })
  await tap('Press card')
  await check('post')
  await key(await find('Send to ', 1))
  await tap('Turn postcard')
  await check('reply')
  assert.ok(await board.locator('.hb-reply-print').count())
  assert.ok(
    await button('Turn postcard')
      .locator('.hb-post')
      .first()
      .locator('.hb-print')
      .last()
      .evaluate((el) => el.classList.contains('hb-reply-print')),
  )
  await key('Turn postcard')
  assert.equal(await page.evaluate(() => document.activeElement.ariaLabel), 'Turn postcard')
  await tap('Keep both')
}
async function buns() {
  await tap('Shape ear 2')
  assert.equal(await board.locator('.hb-ear-guide').count(), 1)
  await tap('Paw 2')
  await tap('Paw 2')
  await key('Paw 1')
  await tap('Fill bun')
  await tap('Add filling')
  await tap('Undo filling')
  await button('Add filling').press('ArrowUp')
  await key('Add filling')
  await tap(await find('Filling ', 1))
  await button('Add filling').tap({ position: { x: 25, y: 5 } })
  await tap('Reshape')
  await tap('Paw 1')
  await tap('Paw 1')
  await tap('Fill bun')
  if (round % 2 === 0) {
    await tap(await find('Filling ', 2))
    for (let i = 0; i < 8; i++) {
      await button('Add filling').press('ArrowRight')
      await key('Add filling')
    }
  }
  await check('fill')
  await tap('Fold bun')
  for (const shape of ['spiral', 'petals']) {
    await tap('Fold ' + shape)
    const positions = await board
      .locator('.hb-filling')
      .evaluateAll((els) => els.map((el) => parseFloat(el.parentElement.style.left)))
    assert.ok(positions[1] < positions[0])
    await check(shape)
  }
  await tap('Start oven')
  for (let i = 0; i < 4; i++) await key('Turn oven knob')
  await check('bake')
  await tap('Take out')
  await tap('Peek inside bun')
  assert.equal(await board.locator('.hb-bun-slice').count(), round % 2 === 0 ? 10 : 2)
  const firstBite = await board.locator('.hb-bun-center').getAttribute('src')
  await tap('Peek inside bun')
  await tap('Peek inside bun')
  assert.notEqual(await board.locator('.hb-bun-center').getAttribute('src'), firstBite)
  await check('hidden')
  await tap('Serve')
}
async function duck() {
  const before = await board.locator('.hb-extra').count()
  assert.equal(await board.locator('.hb-missing').count(), 0)
  await tap('Show me a duck')
  assert.equal(await board.locator('.hb-slide-cue').count(), 1)
  assert.equal((await choices()).filter((s) => s.startsWith('Slide duck ')).length, 3 + (round % 3))
  await tap('Slide duck 2')
  await idle()
  assert.equal(await board.locator('.hb-extra').count(), before - 1)
  await tap('Slide duck 1')
  await idle()
  if (before === 1) {
    assert.equal(await board.locator('.hb-missing').count(), 1)
    assert.equal(await board.locator('.hb-extra').count(), 0)
    await tap('Show me a duck')
    assert.equal(await board.locator('.hb-lift-cue').count(), 1)
    await check('lift')
  }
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
  assert.equal(await board.locator('.hb-parade-hat').count(), 3 + (round % 3))
  await check('parade')
  await tap('Splash parade')
}
async function clock() {
  for (let i = 0; i < 3; i++) {
    const target = await find('Hatch ')
    if (i > 0) assert.equal(await board.locator('.hb-hand.hb-later').count(), 1)
    await tap(target)
    assert.equal(await board.locator('.hb-hand.hb-later').count(), 0)
    if (i === 0) {
      for (let j = 0; j < 5; j++) await key('Turn clock')
      assert.ok(await button('Wind').isDisabled())
      assert.ok(await button('Turn clock').isDisabled())
    }
    assert.equal(await board.locator('.hb-family').count(), i)
    for (let j = 0; j < 7 && (await hint()) !== target; j++) await tap(await hint())
    await check('hour' + i)
    await key(target)
    assert.equal(await board.locator('.hb-invite').count(), 2)
    await tap('Feathers ' + ((i % 2) + 1))
    await check('chicks' + i)
    await tap('Tuck in')
  }
  const doors = (await choices()).filter((n) => n.startsWith('Door '))
  for (const door of doors) await tap(door)
  assert.match(await board.getByRole('status').textContent(), /3 families out/)
  await check('all')
  await tap(doors[0])
  assert.ok(await button('Ring bell').isEnabled())
  await tap(doors[1])
  assert.ok(await button('Ring bell').isDisabled())
  await tap(doors[0])
  await key('Ring bell')
  assert.equal(await board.locator('.hb-chirp').count(), 2)
  assert.ok(await board.locator('.hb-chick-call').count())
  assert.equal(await board.locator('.hb-hop').count(), 0)
  await shot('bell')
}
async function cars() {
  for (let i = 0; i < 2; i++) {
    await button('Build road').tap({ position: { x: 1, y: 1 } })
    assert.ok(await button('Lift road').isDisabled())
    assert.match(await board.getByRole('status').textContent(), /Follow the arrow/)
    await tap('Lay a section')
    await key('Lift road')
    if (round === 0) {
      const area = await button('Build road').boundingBox()
      const move = (x, y) =>
        page.mouse.move(area.x + (area.width * x) / 100, area.y + (area.height * y) / 100, { steps: 5 })
      if (i) await move(23, 34)
      else await move(31, 29)
      await page.mouse.down()
      if (i) await move(32, 17)
      else await move(51, 11)
      assert.match(await board.getByRole('status').textContent(), /1 of \d+ sections paved/)
      if (i) await move(50, 11)
      else await move(51, 35)
      await page.mouse.up()
      assert.match(await board.getByRole('status').textContent(), /2 of \d+ sections paved/)
      await key('Lift road')
      assert.ok(await button('Lift road').isEnabled(), 'Drag lays multiple paving stones')
    }
    await key('Build road')
    await tap('Tires 2')
    for (let j = 0; j < 15 && (await button('Build road').isEnabled()); j++) await key('Build road')
    await tap('Car 2')
    if (await button('Race').isDisabled()) {
      assert.equal(await board.locator('.hb-invite').count(), 3)
      assert.equal(await board.locator('.hb-invite .hb-hand.hb-later').count(), 1)
      assert.equal(await hint(), 'Car 2')
    }
    await tap('Undo car')
    for (let j = 0; j < 6 && (await button('Race').isDisabled()); j++) await tap('Car ' + ((j % 3) + 1))
    await check('team' + i)
    await tap('Race')
    if (!process.env.HARBOR_MOTION) {
      assert.equal(await board.locator('.hb-finish-team').count(), 1)
      assert.match(await board.getByRole('status').textContent(), /Team at the finish/)
    }
    if (i === 0) await button('Tires 2').waitFor()
    else await button('Replay road 1').waitFor()
  }
  await check('arcade')
  await key('Reverse race')
  assert.equal(await button('Reverse race').getAttribute('aria-pressed'), 'true')
  await tap('Replay road 2')
  await tap('Replay road 1')
  await idle()
  await button('Raise trophy').waitFor()
  await board.locator('.hb-parked').first().waitFor({ state: 'attached' })
  assert.equal(await board.locator('.hb-parked').count(), round < 3 ? round + 1 : [2, 3, 5][round % 3])
  await tap('Raise trophy')
}
async function fountain() {
  const gauge = await board.locator('.hb-gauge').boundingBox()
  const wheel = await button('Aim at wheel 3').boundingBox()
  assert.ok(wheel.x + wheel.width < gauge.x)
  await tap('Aim at wheel 2')
  assert.equal(await button('Aim at wheel 2').locator('.hb-aim-ring').count(), 1)
  await tap('Pump')
  if (round % 3 === 1) {
    assert.equal(await board.locator('.hb-absorbed').count(), 1)
    assert.equal(await board.locator('.hb-pump-pulse').count(), 2)
  }
  await tap('Drain')
  await tap('Change ball')
  assert.match(await board.getByRole('status').textContent(), /Wheel 2 .*ball. Lift/)
  for (let i = 0; i < 18 && !(await find('Star ')); i++) {
    await check('wheel' + i)
    await tap(await hint())
    if (await board.locator('.hb-gauge[aria-disabled=true]').count()) {
      assert.ok(await board.locator('.hb-spray').count())
      await idle()
    }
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
    if (i > 0) assert.equal(await board.locator('.hb-hand.hb-later').count(), 1)
    await tap((await choices()).find((s) => s.startsWith('Skin ') && s !== right))
    await tap('Hide')
    await check('miss' + i)
    assert.equal(await board.locator('.hb-compare').count(), 1)
    assert.equal(await hint(), right)
    await tap(right)
    if ((await hint()) === 'Turn skin') {
      await key('Turn skin')
      assert.equal(await button(right).count(), 0)
    }
    await tap('Hide')
    assert.match(await board.getByRole('status').textContent(), /Hidden in/)
    await check('hidden' + i)
    await tap('Pop out')
  }
  await tap(await find('Lead friend 1'))
  await tap(await find('Lead friend 2'))
  assert.match(
    await board.getByRole('status').textContent(),
    /Friend 2 leads, body with .*fins with .*Original fins/,
  )
  await key('Trade fins')
  assert.match(
    await board.getByRole('status').textContent(),
    /Friend 2 leads, body with .*fins with .*Fins traded/,
  )
  assert.equal(await board.locator('.hb-mixed-fin').count(), 1)
  await check('school')
  await key('Ink heart')
}
async function forge() {
  for (let i = 0; i < 2; i++) {
    await tap(await find('Mineral ', i))
    assert.equal(await board.locator('.hb-invite').count(), 2)
    assert.equal(await board.locator('.hb-hand.hb-later').count(), 1)
    await tap('Snow')
    assert.equal(await board.locator('.hb-rain').count(), 2)
    await key('Undo forge step')
    assert.equal(await board.locator('.hb-rain').count(), 0)
    await key('Rain')
    while (await find('Snow')) await tap('Snow')
    await check('cool' + i)
    assert.match(await board.getByRole('status').textContent(), /Tap the stone twice/)
    await tap('Chip stone')
    await key('Chip stone')
    await check('open' + i)
    await tap('Keep crystals')
  }
  await tap(await find('Crown 1'))
  await tap('Switch light')
  await tap(await find('Crown 2'))
  assert.match(await board.getByRole('status').textContent(), /Moonlight. Center .*crystals/)
  await check('crown')
  await key('Fly')
  assert.equal(await board.locator('.hb-takeoff [aria-pressed=true]').count(), 1)
  await page.waitForTimeout(330)
  await shot('fly')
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
      if (id === 'crystal-forge')
        assert.equal(await board.locator('.hb-takeoff > svg[viewBox="0 0 80 70"]').count(), 2)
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
