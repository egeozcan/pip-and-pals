import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
import { launchBrowser } from './browser.mjs'

const base = process.env.BASE_URL || 'http://127.0.0.1:5187/'
const width = Number(process.env.WIDTH || 320)
const height = Number(process.env.HEIGHT || 800)
const rounds = Number(process.env.ROUNDS || 1)
const browser = await launchBrowser()
const page = await browser.newPage({
  viewport: { width, height },
  reducedMotion: process.env.GROVE_MOTION ? 'no-preference' : 'reduce',
  hasTouch: true,
})
const errors = []
page.on('pageerror', (err) => errors.push(err))
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text())
})
page.on('response', (resp) => {
  if (resp.status() >= 400) errors.push(resp.url())
})
page.setDefaultTimeout(5000)
const board = page.locator('.gr-stage')
const button = (name) => page.getByRole('button', { name, exact: true })
const tap = (name) => button(name).tap()
const enter = (name) => button(name).press('Enter')
const labels = (prefix = '') =>
  board
    .locator('button')
    .evaluateAll(
      (buttons, prefix) => buttons.map((b) => b.ariaLabel).filter((n) => n.startsWith(prefix)),
      prefix,
    )
const first = async (prefix) => (await labels(prefix))[0]
const decode = () => page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())))
const suggested = () =>
  board.locator('button:has(.gr-hand)').evaluateAll((els) => els.map((e) => e.ariaLabel))
async function guided(end) {
  for (let i = 0; i < 30; i++) {
    const choices = await suggested()
    assert.equal(choices.length, 1, 'Expected one useful hand')
    if (choices[0].startsWith(end)) return
    await tap(choices[0])
  }
  assert.fail('Guide could not reach ' + end)
}

let id, visit
async function shot(name) {
  if (!process.env.GROVE_SHOTS) return
  await mkdir('output/grove', { recursive: true })
  await page
    .locator('.gr-scene')
    .screenshot({ path: 'output/grove/' + id + '-' + width + '-' + visit + '-' + name + '.png' })
}
async function verify(name) {
  await decode()
  const tiny = await board.evaluate((el) => {
    const rect = el.getBoundingClientRect()
    return [...el.querySelectorAll('button:enabled')]
      .filter((button) => {
        const b = button.getBoundingClientRect()
        return (
          b.width < 44 ||
          b.height < 44 ||
          b.left < rect.left - 1 ||
          b.right > rect.right + 1 ||
          b.top < rect.top - 1 ||
          b.bottom > rect.bottom + 1 ||
          !button.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
        )
      })
      .map((b) => b.ariaLabel)
  })
  assert.deepEqual(tiny, [], 'Cropped, tiny or obscured button in ' + name)
  await shot(name)
}
async function owl() {
  for (let floor = 0; floor < 2; floor++) {
    const initial = await labels('Room')
    if (visit || floor) assert.equal(await board.locator('.gr-delay').count(), 1)
    await tap(initial[0])
    assert.equal(await board.locator('.gr-prediction').count(), 3)
    await verify('preview' + floor)
    await enter(await first('Pull '))
    assert.notDeepEqual(await labels('Room'), initial)
    await tap('Undo')
    assert.deepEqual(await labels('Room'), initial)
    await guided('Tuck')
    assert.ok((await labels('Room')).every((v) => v.endsWith('asleep')))
    await verify('floor' + floor)
    await tap('Tuck in floor')
  }
  const dreams = await labels('Dream')
  await tap(dreams.at(-1))
  await enter(dreams[0])
  assert.equal(await board.locator('.gr-dream-star').count(), 2)
  await verify('dream')
  await tap('Finish')
}
async function snack(r) {
  const orders = [
    ['01', '100'],
    ['001', '1101'],
    ['0110', '01010'],
  ][r]
  for (let j = 0; j < 2; j++) {
    const singles = (await labels('Add ')).slice(0, 2)
    const status = await board.getByRole('status').textContent()
    const order = status
      .split('. ')[1]
      .split(' then ')
      .map((name) => (name === singles[0].slice(4) ? '0' : '1'))
      .join('')
    if (visit < 3) assert.equal(order, orders[j])
    if (visit === 3) assert.notEqual(order, orders[j])
    const good = Number(order[0])
    assert.ok(status.includes('Next add ' + singles[good].slice(4)))
    await tap(singles[1 - good])
    assert.ok(await button('Undo').isDisabled())
    await verify('retry' + j)
    await enter(singles[good])
    assert.equal(await board.locator('.gr-recipe-check').count(), 1)
    await tap('Undo')
    let reverse = false
    for (let i = 0; i < order.length; ) {
      const duo = order.slice(i, i + 2)
      if (duo === '01' || duo === '10') {
        if ((duo === '10') !== reverse) {
          await tap('Turn pair over')
          reverse = !reverse
        }
        await tap((await labels('Add '))[2])
        i += 2
      } else {
        await tap(singles[Number(order[i])])
        i++
      }
    }
    await verify('order' + j)
    await tap(j ? 'Pointy roll' : 'Round roll')
  }
  await tap('Bite sandwich 2')
  await enter('Bite sandwich 1')
  await verify('lunch')
  await tap('Finish')
}
async function mail(r) {
  const boxes = await labels('Box')
  const index = (i) => (i + boxes.length - (Math.floor(visit / 3) % boxes.length)) % boxes.length
  assert.equal(await board.locator('.gr-lock').count(), boxes.length)
  assert.equal(await board.locator('.gr-roof-key').count(), boxes.length)
  assert.ok(boxes.every((box) => box.includes('lock, gives') && box.endsWith('key')))
  await tap(boxes[index(r === 0 ? 1 : 0)])
  assert.equal(await board.locator('.gr-needed').count(), 2)
  await verify('key')
  assert.deepEqual(await labels('Box'), boxes)
  const ids = [
    [2, 0, 1],
    [2, 1, 3, 0],
    [2, 3, 0, 1],
  ][r]
  await enter(boxes[index(ids[0])])
  await tap('Undo')
  assert.deepEqual(await labels('Box'), boxes)
  for (const i of ids) await tap(boxes[index(i)])
  assert.ok((await labels('Box')).every((s) => s.endsWith('open')))
  await verify('lane')
  await tap('Open mailbag')
  const mail = await labels('Read')
  await tap(mail.at(-1))
  await enter(mail[0])
  assert.equal(await board.locator('.gr-keepsake').count(), 2)
  await verify('postcard')
  await tap('Finish')
}
async function yak() {
  const initial = await labels('Lock')
  assert.equal((await labels('Clip')).length, 2)
  const x = (await button('Trim').boundingBox()).x
  const clip = await first('Clip')
  await tap(clip)
  await tap(initial[0])
  await tap('Undo')
  assert.equal(await button(clip).getAttribute('aria-pressed'), 'true')
  await tap(initial[1])
  assert.ok((await labels('Lock'))[1].startsWith(initial[1] + ' with '))
  await tap('Undo')
  await tap('Trim')
  await tap(initial.find((v) => !v.includes('length 0')))
  assert.equal((await button('Trim').boundingBox()).x, x)
  await enter('Undo')
  assert.deepEqual(await labels('Lock'), initial)
  for (let i = 0; i < 3; i++) await tap(await first('Lock'))
  await tap('Grow')
  await tap(await first('Lock'))
  assert.match(await first('Lock'), /length 1/)
  await tap('Curl')
  await tap(await first('Lock'))
  await tap((await labels('Clip'))[1])
  await tap(await first('Lock'))
  await tap(await first('Clip'))
  await tap((await labels('Lock'))[1])
  assert.equal(await board.locator('.gr-hair-clip').count(), 2)
  await tap(await first('Lock'))
  assert.equal(await board.locator('.gr-hair-clip').count(), 2)
  await tap(await first('Lock'))
  assert.equal(await board.locator('.gr-hair-clip').count(), 1)
  await tap('Undo')
  await verify('clip')
  await tap('Try the mirror')
  await enter('Blow left')
  await tap('Back to grooming')
  await tap('Try the mirror')
  await tap('Blow right')
  await verify('portrait')
  await enter('Photograph')
}
async function loom(r) {
  const spools = await labels('Spool ')
  assert.deepEqual(
    spools.map((s) => s.split(', ')[1]),
    ['zigzags', 'dashes', 'diamonds'],
  )
  assert.equal(await board.locator('.gr-knot').count(), 0)
  const count = await board.locator('.gr-under').count()
  await tap('Reverse weave')
  assert.equal(await board.locator('.gr-under').count(), 5 - count)
  await tap('Left shuttle')
  assert.equal(await board.locator('.gr-weft .gr-knot').count(), 1)
  await tap('Undo')
  assert.equal(await button('Reverse weave').getAttribute('aria-pressed'), 'true')
  for (let i = 0; i < 3 + r; i++) {
    await tap(spools[i % 3])
    await enter(i % 2 ? 'Right shuttle' : 'Left shuttle')
  }
  await verify('woven')
  await tap('Fly rug')
  const places = await labels('Fly to')
  await tap(places[1])
  await tap(places[1])
  assert.equal(await first('Finish'), undefined)
  await tap('Back to loom')
  await tap('Fly rug')
  await tap(places[0])
  await tap(places[2])
  assert.ok(await board.locator('.gr-flight-medal').count())
  await verify('rug')
  await tap('Finish')
}
async function park() {
  const rides = await labels('Fold')
  const slot = (i) => first('Slot ' + i)
  await tap(await slot(1))
  assert.match((await suggested())[0], /^Fold /)
  assert.notEqual((await suggested())[0], rides[0])
  await enter(await slot(1))
  assert.match(await slot(1), /left/)
  await tap('Undo')
  assert.match(await slot(1), /right/)
  for (const i of [2, 3]) {
    await tap(rides[i - 1])
    await tap(await slot(i))
  }
  await verify('paper')
  await tap('Invite visitors')
  const visitors = await labels('Visitor')
  assert.ok(visitors.every((v) => v.includes('favorite')))
  await tap(await slot(1))
  assert.equal(await button(visitors[1]).getAttribute('aria-pressed'), 'true')
  await tap(visitors[0])
  await tap(await slot(2))
  assert.equal(await first('Keep park'), undefined)
  await tap(visitors[0])
  await tap(await slot(1))
  await tap(await slot(2))
  assert.ok(await button('Keep park').isVisible())
  await tap('Edit book')
  await tap(rides[0])
  await tap(await slot(1))
  await tap(await slot(2))
  assert.equal(await board.locator('.gr-ticket').count(), 1)
  await tap('Undo')
  assert.equal(await board.locator('.gr-ticket').count(), 2)
  await tap(await slot(2))
  await tap('Invite visitors')
  assert.equal(await first('Keep park'), undefined)
  assert.equal(await board.locator('.gr-ticket').count(), 1)
  await tap((await labels('Visitor'))[1])
  await tap(await slot(2))
  await tap(await slot(3))
  await verify('tickets')
  await enter('Keep park')
}
async function seal(r) {
  const levels = [
    [
      [1, 2],
      [3, 1],
    ],
    [
      [2, 2],
      [2, 1],
    ],
    [
      [2, 1],
      [3, 2],
    ],
  ][r]
  for (const [count, peg] of levels) {
    assert.equal(await board.locator('.gr-peg-distance').count(), 2)
    const slide = await first('Slide to ')
    await tap(slide)
    assert.notEqual(await first('Slide to '), slide)
    await tap(await first('Slide to '))
    await tap('Load 3')
    await tap('Near peg')
    await enter('Load ' + count)
    await tap(peg === 2 ? 'Far peg' : 'Near peg')
    assert.match(
      await board.getByRole('status').textContent(),
      /Level seesaw! Your ice tower is ready to save\./,
    )
    assert.equal(await board.locator('.gr-full:not(.gr-mini-plank *)').count(), 2 * count * peg)
    await verify('tower' + count)
    await tap('Save ice tower')
  }
  await tap('Toss to seal 1')
  await enter('Toss to seal 2')
  assert.equal(await board.locator('.gr-catch').count(), 2)
  await verify('jets')
  await tap('Finish')
}
async function corn(r) {
  if (!visit) {
    assert.deepEqual(await suggested(), ['Kernels 2'])
    const delay = await button('Kernels 2')
      .locator('.gr-hand')
      .evaluate((el) => getComputedStyle(el).animationDelay)
    assert.match(delay, /3\.5s/)
  }
  await tap('Kernels 2')
  await tap('Puffs 2')
  assert.equal(await board.locator('.gr-yield').count(), 4)
  if (!r && visit < 6) {
    assert.match(await board.getByRole('status').textContent(), /Too many/)
    await tap('Pop batch, too many puffs')
    assert.ok(await button('Undo').isDisabled())
  }
  await tap('Kernels 1')
  await tap('Puffs 1')
  await tap('Pop batch')
  await enter('Undo')
  const tubs = [2, 2, 3][r]
  for (let i = 0; i < tubs; i++) {
    await tap('Puffs 2')
    if (i === 1) await tap('Kernels 2')
    await guided('Seat tub')
    const full = await board.getByRole('status').textContent()
    const size = Number(full.match(/All (\d+)/)[1])
    assert.equal(await button('Seat tub').locator('.gr-popped').count(), size)
    assert.equal(await button('Seat tub').locator('.gr-tub svg').count(), 1)
    await verify('tub' + i)
    await tap('Seat tub')
  }
  await tap('Screen tub 2')
  await tap('Screen tub 2')
  assert.equal(await board.locator('.gr-playing').count(), 1)
  await enter('Screen tub 1')
  const pose = await board.locator('.gr-dancer').first().getAttribute('class')
  await enter('Screen tub 1')
  assert.notEqual(await board.locator('.gr-dancer').first().getAttribute('class'), pose)
  await verify('movie')
  await tap('Finish')
}
async function prism(r) {
  await tap(await first('Wake'))
  const targets =
    visit >= 3
      ? [
          [6, 3, 5],
          [7, 1, 4],
          [3, 6, 7],
        ][r]
      : [
          [1, 2, 3],
          [4, 6, 5],
          [5, 3, 7],
        ][r]
  const lamps = await labels('Lamp')
  const moths = await labels('Wake')
  if (!visit) {
    await tap('Lamp moon')
    await tap('Light moon')
    assert.equal((await suggested()).length, 1)
    await tap('Lamp moon')
    assert.deepEqual(await suggested(), ['Lamp heart'])
    await tap(moths[2])
    await tap('Lamp heart')
    assert.deepEqual(await suggested(), ['Lamp star'])
    assert.ok(await button(moths[2]).evaluate((el) => el.classList.contains('gr-glow')))
    await tap('Lamp heart')
  }
  let mask = 0
  for (const i of [2, 0, 1]) {
    for (let j = 0; j < 3; j++) if ((mask ^ targets[i]) & (1 << j)) await tap(lamps[j])
    mask = targets[i]
    await verify('mixed' + i)
    await enter(moths[i])
  }
  await tap(await first('Dance with '))
  assert.equal(await board.locator('.gr-dance-partner').count(), 1)
  for (let j = 0; j < 3; j++) if (mask & (1 << j)) await tap(lamps[j])
  assert.equal(await first('Finish'), undefined)
  await tap('Dance dark')
  assert.equal(await board.locator('.gr-mix').count(), 2)
  await verify('dance')
  await tap('Finish')
}
async function birds(r) {
  const names = ['Hummingbird', 'Duck', 'Finch']
  const before = await labels('Patch')
  await tap(names[(r + 1) % 3])
  if (!visit) assert.deepEqual(await suggested(), [before[1]])
  await tap(before[0])
  assert.deepEqual(await labels('Patch'), before)
  await enter(names[r])
  await tap(before[0])
  assert.notDeepEqual(await labels('Patch'), before)
  await guided('Open nursery')
  await verify('fed')
  await tap('Open nursery')
  const eggs = await labels('Hatch')
  await tap(eggs[1])
  await tap(eggs[0])
  await tap(eggs[2])
  assert.match((await suggested())[0], /^Share with/)
  await enter(eggs[0].replace('Hatch', 'Share with'))
  assert.equal(await board.locator('.gr-share').count(), 1)
  assert.match((await suggested())[0], /^Share with/)
  assert.ok(await button('Finish').isVisible())
  await guided('Finish')
  assert.equal(await board.locator('.gr-share').count(), 3)
  await verify('nursery')
  await tap('Finish')
}
const games = {
  'owl-inn': owl,
  'snack-stack': snack,
  'snail-mail': mail,
  'yak-salon': yak,
  'magic-loom': loom,
  'pop-up-park': park,
  'seal-scales': seal,
  'popcorn-pals': corn,
  'prism-party': prism,
  'beak-buffet': birds,
}
try {
  for (id of Object.keys(games)) {
    if (process.env.GROVE_GAME && !process.env.GROVE_GAME.includes(id)) continue
    await page.goto(base + '#/' + id)
    await board.waitFor()
    await tap('Restart')
    for (visit = 0; visit < rounds; visit++) {
      await verify('initial')
      const initial = await labels()
      await games[id](visit % 3)
      await button('Next round').waitFor()
      await decode()
      await shot('won')
      console.log('Passed ' + id + ' at ' + width + 'px, round ' + (visit + 1))
      if (visit === rounds - 1) {
        await tap('Play again')
        assert.deepEqual(await labels(), initial, 'Replay changed initial challenge')
      } else await tap('Next round')
    }
  }
  assert.deepEqual(errors, [])
} catch (error) {
  console.error(page.url(), await labels())
  await shot('error')
  throw error
} finally {
  await browser.close()
}
