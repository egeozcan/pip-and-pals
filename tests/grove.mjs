import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const base = process.env.BASE_URL || 'http://127.0.0.1:5187/'
const width = Number(process.env.WIDTH || 320)
const height = Number(process.env.HEIGHT || 800)
const rounds = Number(process.env.ROUNDS || 1)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', hasTouch: true })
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
    await tap(initial[0])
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
    const order = orders[j]
    const singles = (await labels('Add ')).slice(0, 2)
    const good = Number(order[0])
    await tap(singles[1 - good])
    assert.ok(await button('Undo').isDisabled())
    await enter(singles[good])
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
  await tap(boxes[r === 0 ? 1 : 0])
  assert.deepEqual(await labels('Box'), boxes)
  const ids = [
    [2, 0, 1],
    [2, 1, 3, 0],
    [2, 3, 0, 1],
  ][r]
  await enter(boxes[ids[0]])
  await tap('Undo')
  assert.deepEqual(await labels('Box'), boxes)
  for (const i of ids) await tap(boxes[i])
  assert.ok((await labels('Box')).every((s) => s.endsWith('open')))
  await verify('lane')
  await tap('Open mailbag')
  const mail = await labels('Read')
  await tap(mail.at(-1))
  await enter(mail[0])
  await verify('postcard')
  await tap('Finish')
}
async function yak() {
  const initial = await labels('Lock')
  await tap(initial.find((v) => !v.includes('length 0')))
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
  await tap('Reverse weave')
  await tap('Left shuttle')
  await tap('Undo')
  assert.equal(await button('Reverse weave').getAttribute('aria-pressed'), 'true')
  for (let i = 0; i < 3 + r; i++) {
    await tap('Spool ' + (1 + (i % 3)))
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
  await verify('rug')
  await tap('Finish')
}
async function park() {
  const rides = await labels('Fold')
  const slot = (i) => first('Slot ' + i)
  await tap(await slot(1))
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
  await tap(await slot(1))
  await tap(await slot(2))
  assert.ok(await button('Keep park').isVisible())
  await tap('Edit book')
  await tap(rides[0])
  await tap(await slot(1))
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
    await tap('Load 3')
    await tap('Near peg')
    await enter('Load ' + count)
    await tap(peg === 2 ? 'Far peg' : 'Near peg')
    assert.equal(await board.locator('.gr-full:not(.gr-mini-plank *)').count(), 2 * count * peg)
    await verify('tower' + count)
    await tap('Save ice tower')
  }
  await tap('Toss to seal 1')
  await enter('Toss to seal 2')
  await verify('jets')
  await tap('Finish')
}
async function corn(r) {
  await tap('Kernels 2')
  await tap('Puffs 2')
  if (!r) {
    await tap('Pop batch')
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
    await verify('tub' + i)
    await tap('Seat tub')
  }
  await tap('Screen tub 2')
  await enter('Screen tub 1')
  await verify('movie')
  await tap('Finish')
}
async function prism(r) {
  await tap(await first('Wake'))
  const targets = [
    [1, 2, 3],
    [4, 6, 5],
    [5, 3, 7],
  ][r]
  const lamps = await labels('Lamp')
  const moths = await labels('Wake')
  let mask = 0
  for (const i of [2, 0, 1]) {
    for (let j = 0; j < 3; j++) if ((mask ^ targets[i]) & (1 << j)) await tap(lamps[j])
    mask = targets[i]
    await verify('mixed' + i)
    await enter(moths[i])
  }
  await tap(await first('Dance '))
  for (let j = 0; j < 3; j++) if (mask & (1 << j)) await tap(lamps[j])
  assert.equal(await first('Finish'), undefined)
  await tap('Dance dark')
  await verify('dance')
  await tap('Finish')
}
async function birds(r) {
  const names = ['Hummingbird', 'Duck', 'Finch']
  const before = await labels('Patch')
  await tap(names[(r + 1) % 3])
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
  await enter(eggs[0])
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
