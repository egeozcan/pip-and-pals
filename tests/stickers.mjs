import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'

const browser = await chromium.launch()
const base = process.env.BASE_URL ?? 'http://127.0.0.1:5187/'
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
const errors = []
page.on('pageerror', err => errors.push(err.message))
page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
page.setDefaultTimeout(5000)
const button = name => page.getByRole('button', { name, exact: true })
const book = page.getByRole('dialog', { name: 'My sticker book' })
const counter = page.locator('.star-count')
const stickers = book.locator('[data-sticker]')
const card = id => book.locator(`[data-sticker="${id}"]`)
const active = selector => page.evaluate(s => document.activeElement.matches(s), selector)

try {
  await page.goto(base)
  await counter.waitFor()
  const games = await page.locator('[data-game]').evaluateAll(nodes => nodes.map(n => n.dataset.game))
  await counter.tap()
  await book.waitFor()
  assert.equal(await book.locator('[data-earned=true]').count(), 0)
  await page.keyboard.press('ArrowLeft')
  assert.equal(await book.locator('small').innerText(), '10 / 10')
  await page.keyboard.press('ArrowRight')
  assert.equal(await book.locator('small').innerText(), '1 / 10')
  await card('kite-club').focus()
  await page.keyboard.press('ArrowRight')
  assert.ok(await active('[data-sticker=shell-chain]'))
  await page.keyboard.press('ArrowLeft')
  assert.ok(await active('[data-sticker=kite-club]'))

  // All games have a distinct, readable sticker with a reachable play button.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [width, height] of [[320, 480], [440, 320], [390, 844], [1280, 720]]) {
    await page.setViewportSize({ width, height })
    const seen = []
    for (let i = 0; i < 10; i++) {
      assert.equal(await stickers.count(), 6)
      const ids = await stickers.evaluateAll(nodes => nodes.map(n => n.dataset.sticker))
      seen.push(...ids)
      const issues = await book.evaluate(async dialog => {
        await document.fonts.ready
        await Promise.all([...dialog.querySelectorAll('img')].map(img => img.decode()))
        return [...dialog.querySelectorAll('button')].filter(button => {
          const rect = button.getBoundingClientRect()
          return rect.width < 43 || rect.height < 43 || rect.left < 0 || rect.top < 0 ||
            rect.right > innerWidth || rect.bottom > innerHeight ||
            !button.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
        }).map(button => button.ariaLabel)
      })
      assert.deepEqual(issues, [], 'Sticker page ' + (i + 1) + ' at width ' + width)
      await button('Next page').tap()
    }
    assert.deepEqual(seen.sort(), games.toSorted())
  }
  await button('Previous page').tap()
  await page.keyboard.press('Escape')
  await book.waitFor({ state: 'hidden' })
  assert.ok(await active('.star-count'))
  console.log('Passed sticker artwork, page navigation and control placement at four screen sizes')

  // Simulate older saved data in a different order from the card catalog.
  await page.evaluate(() => localStorage.setItem('pip.stars', 'fox-puzzle,train-tracks'))
  await page.reload()
  await button('Create').tap()
  await counter.tap()
  assert.equal(await card('train-tracks').locator('[data-earned=true]').count(), 1)
  await card('puppy-bus').tap()
  for (let i = 1; i <= 3; i++) await button('Puppy with ticket ' + i).tap()
  await button('Next round').waitFor()
  await page.locator('.reward img').evaluate(img => img.decode())
  await button('Home').tap()
  await book.waitFor()
  assert.ok(await active('[data-sticker=puppy-bus]'))
  assert.equal(await card('puppy-bus').locator('[data-earned=true]').count(), 1)
  await button('Close sticker book').tap()
  assert.ok(await active('.star-count'))
  assert.equal(await button('Create').getAttribute('aria-pressed'), 'true')
  assert.equal(await page.locator('.star-count strong').innerText(), '3')
  await page.reload()
  await counter.tap()
  await card('puppy-bus').tap()
  await button('Home').waitFor()
  await page.goBack()
  await book.waitFor()
  assert.ok(await active('[data-sticker=puppy-bus]'))
  await page.touchscreen.tap(6, 6)
  await book.waitFor({ state: 'hidden' })
  assert.deepEqual(errors, [])
  console.log('Passed legacy progress, sticker collection, replay, filter and focus restoration')
} finally {
  await browser.close()
}
