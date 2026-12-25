// Play real rounds using the same click and touch targets as a child.
import { strict as assert } from 'node:assert'
import { launchBrowser } from './browser.mjs'

const base = process.env.BASE_URL || 'http://127.0.0.1:5187/'
const browser = await launchBrowser()
const width = Number(process.env.WIDTH || 375)
const rounds = Number(process.env.ROUNDS || 1)
const page = await browser.newPage({ viewport: { width, height: 820 }, hasTouch: true })
page.setDefaultTimeout(4500)
const errors = []
page.on('pageerror', err => errors.push(err.message))
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
page.on('response', res => { if (res.status() >= 400) errors.push(res.url()) })
const button = name => page.getByRole('button', { name, exact: typeof name === 'string' })
const target = selector => page.locator(selector)
const tap = async name => button(name).tap()

const play = {
  async 'fox-puzzle'(round) {
    const n = round ? 6 : 4
    await tap('Pick up piece 2')
    await tap('Picture space 1')
    assert.equal(await target('.ac-fox-gap').count(), n)
    for (let i = 0; i < n; i++) {
      const current = await target('.ac-fox-tray button[aria-pressed=true]').getAttribute('aria-label')
      await tap('Picture space ' + current.split(' ').pop())
    }
    await tap('Choose frog')
    await tap('Decorate space 1')
    await tap('Decorate space 1 with frog')
    assert.ok(await button('Done').isDisabled())
    await tap('Decorate space ' + n)
    await tap('Done')
  },
  async 'peekaboo-pals'(round) {
    const cards = target('.ac-pals-grid button')
    const cast = await cards.evaluateAll(items => items.map(b => b.querySelector('img').getAttribute('src')))
    assert.equal(new Set(cast).size, Math.min(4, round + 2))
    await cards.nth(0).tap()
    await cards.nth(cast.findIndex(animal => animal !== cast[0])).tap()
    await target('.ac-pals-open').first().waitFor({ state: 'detached' })
    for (const [i, animal] of [...new Set(cast)].entries()) {
      await cards.nth(cast.indexOf(animal)).tap()
      await cards.nth(cast.lastIndexOf(animal)).tap()
      if (i === 0) {
        await cards.nth(cast.indexOf(animal)).tap()
        assert.equal(await target('.ac-nibble').count(), 2)
      }
    }
    await button(/^Share /).last().tap()
    await tap('Done')
  },
  async 'train-tracks'(round) {
    const path = [
      ['top left', 'straight'], ['bottom left', 'top right', 'upright'],
      ['top left', 'bottom right', 'bottom left', 'top right'],
    ][Math.min(2, round)].map(rail => round > 2 && round % 2 ? rail.replace(/^(top|bottom)/, v => v === 'top' ? 'bottom' : 'top') : rail)
    await target('.ac-rail-options button:not([aria-label="Lay ' + path[0] + ' track"])').first().tap()
    await tap('Show matching track')
    for (const shape of path) await tap('Lay ' + shape + ' track')
    await button(/^Board /).last().press('Enter')
    await tap('Done')
  },
  async 'butterfly-paint'() {
    const wings = button('Paint wings')
    const rect = await wings.boundingBox()
    const strokes = target('.ac-paint-board path[stroke-linecap=round]')
    await tap(/ star$/)
    await wings.tap({ position: { x: rect.width * .522, y: rect.height * .56 } })
    assert.ok(await button('Done').isDisabled())
    assert.equal(await strokes.count(), 0)
    await wings.tap({ position: { x: rect.width * .72, y: rect.height * .38 } })
    assert.equal(await strokes.count(), 2)
    await tap('Undo')
    assert.equal(await strokes.count(), 0)
    await page.mouse.move(rect.x + rect.width * .71, rect.y + rect.height * .45)
    await page.mouse.down()
    await page.mouse.move(rect.x + rect.width * .25, rect.y + rect.height * .3, { steps: 15 })
    await page.mouse.up()
    assert.equal(await strokes.count(), 2)
    assert.match(await strokes.first().getAttribute('d'), /L/)
    await wings.press('ArrowRight')
    await wings.press('Enter')
    assert.equal(await strokes.count(), 4)
    await tap('Stamp shape')
    await wings.press('Enter')
    assert.equal(await target('.ac-paint-board .lucide-star').count(), 2)
    await tap('Done')
  },
  async 'sundae-shop'(round) {
    await button(/^Scoop /).first().tap()
    await tap('Undo')
    assert.equal(await target('.ac-layer').count(), 0)
    for (let i = 0; i < Math.min(round + 2, 4); i++) await button(/^Scoop /).nth(i % 3).tap()
    await button(/^Top with /).first().tap()
    assert.ok(await target('.ac-souvenir').count())
    await tap('Drizzle berry')
    assert.equal(await target('.ac-drizzle').count(), Math.min(round + 2, 4))
    await tap('Undo')
    assert.equal(await target('.ac-drizzle').count(), 0)
    assert.ok(await target('.ac-souvenir').count())
    await tap('Undo')
    await button(/^Top with /).last().tap()
    await tap('Drizzle cream')
    await tap('Done')
  },
  async 'monster-maker'() {
    assert.ok(await button('Done').isDisabled())
    await tap('Tickle to change fur')
    for (const part of ['eyes', 'mouth', 'hat']) await tap('Change ' + part)
    await tap('Done')
  },
  async 'bunny-picnic'(round) {
    const count = Math.min(4, round + 2)
    await button(/^Feed /).last().tap()
    await button(/^Cheer for /).tap()
    await button(/^Dance with /).tap()
    assert.equal(await button(/^Feed /).count(), count - 1)
    for (let i = 1; i < count; i++) await button(/^Feed /).first().tap()
    await button(/^Dance with /).last().tap()
    assert.equal(await target('.ac-family .ac-dancer[class*=" ac-"]').count(), count)
  },
  async 'firefly-count'(round) {
    const count = Math.min(5, round + 3)
    const group = count === 3 ? 2 : 3
    await tap('Invite ' + group)
    await tap('Invite ' + group)
    assert.equal(await target('.ac-lit').count(), group)
    for (let i = group; i < count; i++) await tap('Invite 1')
    assert.equal(await target('.ac-stars svg').count(), 1 + count - group)
    const controls = await button('Undo').boundingBox()
    await tap('Fly in a high arch')
    assert.ok(Math.abs((await button('Undo').boundingBox()).y - controls.y) < 1)
    await tap('Undo')
    await tap('Invite 1')
    await tap('Fly in a sloping line')
    assert.equal(await target('.ac-flight span').count(), count)
    await tap('Done')
  },
  async 'dino-dig'(round) {
    const columns = round ? 4 : 3
    const box = await target('.ac-sand').boundingBox()
    await page.mouse.move(box.x + 7, box.y + 20)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width - 7, box.y + 20, { steps: 16 })
    await page.mouse.up()
    assert.equal(await target('.ac-swept').count(), columns)
    if (browser.browserType().name() === 'chromium') {
      const session = await page.context().newCDPSession(page)
      for (let row = 1; row < 3; row++) {
        const y = box.y + box.height * (row + .5) / 3
        for (const [j, fraction] of [.08, .5, .92].entries()) {
          await session.send('Input.dispatchTouchEvent', {
            type: j ? 'touchMove' : 'touchStart', touchPoints: [{ x: box.x + box.width * fraction, y }],
          })
        }
        await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      }
      assert.equal(await button('Hatch egg').count(), 1)
      assert.equal(await button(/^Give /).count(), 0)
      if (round === 1) {
        for (const [x, y] of [[.14, .16], [.86, .17], [.14, .84], [.86, .83]]) {
          await page.touchscreen.tap(box.x + box.width * x, box.y + box.height * y)
          assert.equal(await button('Hatch egg').count(), 1)
          assert.equal(await button(/^Give /).count(), 0)
        }
      }
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
      await session.detach()
    } else {
      for (let i = columns; i < columns * 3; i++) await tap('Brush sand ' + (i + 1))
      await button('Hatch egg').press('Enter')
    }
    await button(/^Give /).first().waitFor()
    assert.equal(await button(/^Give /).count(), 4)
    assert.ok(await button(/^Give /).first().evaluate(el => el === document.activeElement))
    await button(/^Give /).nth(round % 4).tap()
  },
  async 'cloud-garden'(round) {
    const count = round ? 3 : 2
    for (let i = 0; i < count; i++) {
      const pot = button(new RegExp('^Plant ' + (i + 1) + ','))
      const first = round ? (round + i + 1) % 2 : 0
      if (i === 0) {
        await tap(first ? 'Rain' : 'Sun')
        await pot.tap()
        assert.equal(await target('.ac-grown').count(), 0)
      }
      for (let j = 0; j < (round > 1 ? 3 : 2); j++) {
        await tap((j + first) % 2 ? 'Sun' : 'Rain')
        await pot.tap()
      }
    }
    await tap('Visit flower 2')
    assert.ok(await button('Visit flower 2').isDisabled())
    await tap('Visit flower 1')
  },
}

try {
  for (const [id, solve] of Object.entries(play)) {
    if (process.env.GAME && !id.includes(process.env.GAME)) continue
    await page.goto(base + '#/' + id)
    await page.locator('h1', { hasText: id.replaceAll('-', ' ') }).waitFor()
    await target('.ac-stage').waitFor()
    for (let round = 0; round < rounds; round++) {
      if (round) await tap('Next round')
      const cropped = await target('.ac-stage').evaluate(board => {
        const { left, right, top, bottom } = board.getBoundingClientRect()
        return Array.from(board.querySelectorAll('button')).filter(b => {
          const box = b.getBoundingClientRect()
          return box.left < left - 1 || box.right > right + 1 || box.top < top - 1 || box.bottom > bottom + 1
            || box.width < 47 || box.height < 47
        }).map(b => b.getAttribute('aria-label'))
      })
      assert.deepEqual(cropped, [], 'Cropped or tiny controls for ' + id)
      await solve(round)
      await button('Next round').waitFor()
      assert.deepEqual(errors, [], id + ' logged errors')
      assert.ok(await target('.ac-stage img').evaluateAll(imgs => imgs.every(img => img.naturalWidth)), id)
      console.log('Passed', id, width + 'px, round', round + 1)
    }
  }
} finally {
  await browser.close()
}
