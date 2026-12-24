import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'

const browser = await chromium.launch()
const base = process.env.BASE_URL ?? 'http://127.0.0.1:5187/'
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
const errors = []
const plays = []
page.on('pageerror', err => errors.push(err.message))
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
page.on('request', r => {
  const { origin, protocol } = new URL(r.url())
  if (protocol !== 'data:' && origin !== new URL(base).origin) errors.push('External request ' + origin)
})
await page.exposeFunction('trackSound', src => plays.push(src))
await page.addInitScript(() => {
  const original = HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play = function() {
    window.trackSound(this.src.slice(0, 130))
    return original.call(this)
  }
})
page.setDefaultTimeout(5000)
const button = name => page.getByRole('button', { name, exact: true })
const cards = page.locator('[data-game]')
const goHome = async () => {
  await button('Home').tap()
  await cards.first().waitFor()
}

try {
  await page.goto(base)
  await cards.first().waitFor()
  const games = await cards.evaluateAll(els => els.map(el => ({
    id: el.dataset.game, title: el.ariaLabel, category: el.dataset.category,
  })))
  assert.equal(new Set(games.map(g => g.id)).size, 20)
  assert.equal(new Set(games.map(g => g.title)).size, 20)
  assert.equal(games.length, 20)
  assert.equal(await page.locator('.star-count strong').innerText(), '0')
  await page.evaluate(() => Promise.all([...document.images].map(img => {
    img.loading = 'eager'
    return img.decode()
  })))

  for (const category of ['Puzzles', 'Create', 'Numbers', 'Explore']) {
    await button(category).tap()
    assert.equal(await cards.count(), 5)
    assert.equal(await page.locator(`[data-game][data-category="${category}"]`).count(), 5)
  }
  await button('Surprise me').tap()
  await button('Home').waitFor()
  assert.equal(await page.locator('main').getAttribute('data-category'), 'Explore')
  await goHome()
  assert.equal(await cards.count(), 5)
  await button('All games').tap()
  assert.equal(await cards.count(), 20)

  for (const { id, title } of games) {
    await button(title).tap()
    await page.locator('.board > div').waitFor()
    assert.equal(new URL(page.url()).hash, '#/' + id)
    assert.equal(await page.locator('h1').innerText(), title)
    await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
    if (!base.startsWith('file:')) {
      assert.ok(plays.some(src => src.endsWith('/hints/' + id + '.mp3')), id + ' hint not played')
    }
    await button('Restart').tap()
    await goHome()
    assert.equal(await page.evaluate(() => document.activeElement.dataset.game), id)
  }
  console.log('Passed all 20 menu entries, filters, Surprise me, restarts and return focus')

  await button('Turn sound off').tap()
  await page.reload()
  await button('Turn sound on').waitFor()
  const count = plays.length
  await button('Puppy Bus').tap()
  for (let i = 1; i <= 3; i++) await button('Puppy with ticket ' + i).tap()
  await button('Next round').waitFor()
  assert.equal(plays.length, count)
  await button('Play again').tap()
  await button('Puppy with ticket 3').waitFor()
  await button('Turn sound on').tap()
  await page.locator('.spoken-hint').tap()
  for (let i = 1; i <= 3; i++) await button('Puppy with ticket ' + i).tap()
  await button('Next round').tap()
  await button('Puppy with ticket 4').waitFor()
  await page.goBack()
  await button('All games').waitFor()
  assert.equal(await page.locator('.star-count strong').innerText(), '1')
  await page.reload()
  await page.locator('[data-game=puppy-bus] .earned').waitFor()
  assert.equal(await page.locator('.earned').count(), 1)
  await page.goForward()
  await button('Home').waitFor()
  await goHome()
  console.log('Passed sound, replay, browser navigation and saved stars')

  // In landscape, gestures are captured by the painting and search surfaces.
  // All controls must fit without having to drag through one of those surfaces.
  for (const [width, height] of [[480, 320], [844, 390], [1024, 665]]) {
    await page.setViewportSize({ width, height })
    for (const { id, title } of games) {
      await page.goto(base + '#/' + id)
      await page.getByRole('heading', { name: title }).waitFor()
      const hidden = await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        return [...document.querySelectorAll('button:enabled')].filter(el => {
          const r = el.getBoundingClientRect()
          return r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1
        }).map(el => el.ariaLabel)
      })
      assert.deepEqual(hidden, [], id + ' at ' + width)
    }
  }
  console.log('Passed landscape control visibility at three sizes')

  // Keep the first two animals in the deck, including the chipmunk whose
  // image was once left out of the production manifest.
  await page.addInitScript(() => { Math.random = () => .99 })
  await page.goto(base + '#/peekaboo-pals')
  await page.reload()
  const chipmunks = button('Peek at chipmunk')
  await chipmunks.first().waitFor()
  assert.equal(await chipmunks.count(), 2)
  await chipmunks.evaluateAll(cards => Promise.all(cards.map(card => card.querySelector('img').decode())))
  console.log('Passed chipmunk card regression check')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
