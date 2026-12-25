import { strict as assert } from 'node:assert'
import { launchBrowser } from './browser.mjs'

const browser = await launchBrowser()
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
  assert.equal(await book.locator('small').innerText(), '14 / 14')
  await page.keyboard.press('ArrowRight')
  assert.equal(await book.locator('small').innerText(), '1 / 14')
  await card('owl-inn').focus()
  await page.keyboard.press('ArrowRight')
  assert.ok(await active('[data-sticker=snack-stack]'))
  await page.keyboard.press('ArrowLeft')
  assert.ok(await active('[data-sticker=owl-inn]'))
  await button('Make a sticker picture').focus()
  await page.keyboard.press('ArrowLeft')
  assert.ok(await active('[data-sticker=cloud-garden]'))
  await page.keyboard.press('ArrowRight')
  assert.ok(await active('.pip-paint'))

  // All games have a distinct, readable sticker with a reachable play button.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [width, height] of [[320, 480], [440, 320], [390, 844], [1280, 720]]) {
    await page.setViewportSize({ width, height })
    const seen = []
    for (let i = 0; i < 14; i++) {
      assert.equal(await stickers.count(), i < 4 ? 5 : 6)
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
      if (width === 320) {
        await button('Decorate this page').tap()
        await button('Place sticker').tap()
        await button('Back to stickers').tap()
        assert.ok(await active('.decorate'))
      }
      await button('Next page').tap()
    }
    assert.deepEqual(seen.sort(), games.toSorted())
  }
  await button('Previous page').tap()
  await page.keyboard.press('Escape')
  await book.waitFor({ state: 'hidden' })
  assert.ok(await active('.star-count'))
  console.log('Passed sticker artwork, page navigation and control placement at four screen sizes')

  // Each page keeps its own picture. Arrow keys move the stamp while editing.
  await page.setViewportSize({ width: 440, height: 320 })
  await counter.tap()
  await button('Make a sticker picture').tap()
  const paper = button('Place sticker')
  const marks = paper.locator(':scope > img')
  assert.equal(await marks.count(), 1)
  await button('Undo sticker').tap()
  assert.ok(await button('Undo sticker').isDisabled())
  await button('Stamp Chef Pip').tap()
  await button('Turn sticker').tap()
  await button('Smaller stickers').tap()
  await paper.focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowUp')
  await book.locator('.scene-preview img').waitFor({ state: 'visible' })
  await page.keyboard.press('Enter')
  assert.equal(await marks.count(), 1)
  const attrs = el => [el.style.left, el.style.top, el.style.rotate, el.style.width]
  assert.deepEqual(await marks.first().evaluate(attrs), ['57%', '43%', '45deg', '18cqmin'])
  await paper.tap()
  await page.keyboard.press('ArrowLeft')
  await book.locator('.scene-preview img').waitFor({ state: 'visible' })
  await button('Undo sticker').tap()
  await button('Bigger stickers').tap()
  const box = await paper.boundingBox()
  await page.mouse.move(box.x + 5, box.y + 5)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width - 6, box.y + box.height - 6, { steps: 5 })
  await page.mouse.up()
  assert.equal(await marks.count(), 2)
  assert.deepEqual(await marks.last().evaluate(attrs), ['85%', '85%', '45deg', '28cqmin'])
  await button('Dance').tap()
  assert.equal(await paper.getAttribute('data-dance'), 'true')
  await page.keyboard.press('Escape')
  await paper.waitFor({ state: 'hidden' })
  assert.ok(await active('.pip-paint'))
  for (let i = 0; i < 4; i++) {
    await button('Decorate this page').tap()
    await page.keyboard.press('Escape')
    await paper.waitFor({ state: 'hidden' })
    assert.ok(await active('.decorate'))
  }
  await button('Next page').tap()
  await button('Decorate this page').tap()
  assert.equal(await marks.count(), 1)
  await page.reload()
  await counter.tap()
  await button('Decorate this page').tap()
  assert.equal(await marks.count(), 2)
  assert.deepEqual(await marks.first().evaluate(attrs), ['57%', '43%', '45deg', '18cqmin'])
  console.log('Passed picture editing, keyboard placement, drag, undo, dance and per-page saves')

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
  await button('Decorate this page').tap()
  assert.equal(await button('Stamp Puppy Bus').getAttribute('aria-pressed'), 'true')
  await button('Back to stickers').tap()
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
  console.log('Passed legacy progress, sticker collection, replay, filter and focus restoration')

  // Even a full collection must leave room for every sticker on its own page.
  await page.setViewportSize({ width: 320, height: 480 })
  await page.evaluate(ids => localStorage.setItem('pip.stars', ids.join(',')), games)
  await page.reload()
  await counter.tap()
  for (let i = 0; i < 14; i++) {
    const titles = await stickers.locator('.sticker-name').allTextContents()
    await button('Decorate this page').tap()
    const tray = book.locator('.scene-tray button')
    const choices = await tray.evaluateAll(nodes => nodes.map(n => n.ariaLabel))
    for (const title of titles) assert.ok(choices.includes('Stamp ' + title), title)
    assert.equal(choices.length, 6)
    const visible = await tray.evaluateAll(nodes => nodes.every(n => {
      const box = n.getBoundingClientRect()
      return box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight &&
        box.width >= 43 && box.height >= 43 &&
        n.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
    }))
    assert.ok(visible, 'Full sticker tray fits at 320px')
    await button('Back to stickers').tap()
    await button('Next page').tap()
  }
  console.log('Passed access to every earned sticker in a full collection')

  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage blocked', 'SecurityError') },
    })
  })
  await page.reload()
  await counter.tap()
  await button('Make a sticker picture').tap()
  await paper.tap()
  await button('Back to stickers').tap()
  await button('Close sticker book').tap()
  await counter.tap()
  await button('Decorate this page').tap()
  assert.equal(await marks.count(), 1)
  assert.deepEqual(errors, [])
  console.log('Passed sticker play when storage is disabled')
} finally {
  await browser.close()
}
