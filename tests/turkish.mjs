import { strict as assert } from 'node:assert'
import { launchBrowser } from './browser.mjs'

const browser = await launchBrowser()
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
const pictureHints = new Set(['dragon-dance', 'bridge-crew', 'splash-lab', 'moon-wheels', 'safari-snap',
  'magnet-bay', 'season-spin', 'shadow-zoo', 'walnut-wiggle', 'spin-paint', 'glass-glow', 'honey-hive', 'star-seats'])

try {
  await page.goto(base)
  await cards.first().waitFor()
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en')

  // Switch to Turkish and verify persistence across reload.
  await button('Switch language to Turkish').tap()
  await button('İngilizceye geç').waitFor()
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'tr')
  assert.equal(await page.locator('.invitation').innerText(), 'Bir oyun seç!')
  await page.reload()
  await button('İngilizceye geç').waitFor()
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'tr')

  // Verify 80 distinct Turkish titles and Turkish categories.
  const games = await cards.evaluateAll(els => els.map(el => ({
    id: el.dataset.game, title: el.ariaLabel, category: el.dataset.category,
  })))
  assert.equal(games.length, 80)
  assert.equal(new Set(games.map(g => g.title)).size, 80)

  for (const label of ['Bulmaca', 'Tasarla', 'Sayılar', 'Keşfet']) {
    await button(label).tap()
    assert.equal(await cards.count(), 20)
  }
  await button('Tüm oyunlar').tap()
  assert.equal(await cards.count(), 80)

  // Verify every spoken-hint game plays its Turkish audio file and loads cleanly.
  for (const { id, title } of games) {
    plays.length = 0
    await button(title).tap()
    await page.locator('.board > div').waitFor()
    assert.equal(await page.locator('h1').innerText(), title)
    if (pictureHints.has(id)) {
      assert.ok(!plays.some(src => src.includes('/hints/')), id + ' should not play spoken hint')
    } else if (!base.startsWith('file:')) {
      assert.ok(plays.some(src => src.endsWith('/hints/tr/' + id + '.mp3')), id + ' Turkish hint not played')
    }
    await button('Ana sayfa').tap()
    await cards.first().waitFor()
  }
  console.log('Passed all 80 Turkish menu entries and 67 Turkish spoken hints')

  // Switching language inside a room updates text and plays the new language's audio.
  await button('Tilki Yapbozu').tap()
  await page.locator('.spoken-hint').waitFor()
  plays.length = 0
  await button('İngilizceye geç').tap()
  assert.equal(await page.locator('h1').innerText(), 'Fox Puzzle')
  if (!base.startsWith('file:')) {
    assert.ok(plays.some(src => src.endsWith('/hints/fox-puzzle.mp3')), 'English hint not played after switch')
  }
  plays.length = 0
  await button('Switch language to Turkish').tap()
  assert.equal(await page.locator('h1').innerText(), 'Tilki Yapbozu')
  if (!base.startsWith('file:')) {
    assert.ok(plays.some(src => src.endsWith('/hints/tr/fox-puzzle.mp3')), 'Turkish hint not played after switch')
  }
  await button('Ana sayfa').tap()
  await cards.first().waitFor()

  // Verify Turkish stage hint text and sticker book labels.
  await button('Sesi kapat').tap()
  await button('Tavşan Pikniği').tap()
  const feed = page.getByRole('button', { name: /^Feed / })
  await feed.first().tap()
  await feed.first().tap()
  const dance = page.locator('.stage-hint')
  await dance.tap()
  assert.equal(await dance.innerText(), 'Dansa öncülük etmesi için bir tavşan seç!')
  await button('Ana sayfa').tap()
  await cards.first().waitFor()

  await page.locator('.star-count').tap()
  const book = page.getByRole('dialog', { name: 'Çıkartma defterim' })
  await book.waitFor()
  await button('Bu sayfayı süsle').tap()
  await button('Çıkartmalara dön').tap()
  await button('Çıkartma defterini kapat').tap()
  await book.waitFor({ state: 'hidden' })

  // Verify menu and room buttons stay inside narrow phone & landscape viewports in Turkish.
  for (const [width, height] of [[320, 480], [440, 320]]) {
    await page.setViewportSize({ width, height })
    await page.goto(base)
    await cards.first().waitFor()
    const menuClipped = await page.evaluate(async () => {
      await document.fonts.ready
      return [...document.querySelectorAll('.menu-top button')].filter(el => {
        const r = el.getBoundingClientRect()
        return r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1
      }).map(el => el.ariaLabel)
    })
    assert.deepEqual(menuClipped, [], 'Turkish menu header at ' + width)

    await page.goto(base + '#/bunny-buns')
    await page.getByRole('heading', { name: 'Tavşan Çöreği' }).waitFor()
    const roomClipped = await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return [...document.querySelectorAll('button:enabled')].filter(el => {
        const r = el.getBoundingClientRect()
        return r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1
      }).map(el => el.ariaLabel)
    })
    assert.deepEqual(roomClipped, [], 'Turkish room controls at ' + width)
  }

  assert.deepEqual(errors, [])
  console.log('Passed Turkish language switcher, audio, stage hints, sticker book and layout')
} finally {
  await browser.close()
}
