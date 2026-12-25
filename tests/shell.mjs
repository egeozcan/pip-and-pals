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
  assert.equal(new Set(games.map(g => g.id)).size, 80)
  assert.equal(new Set(games.map(g => g.title)).size, 80)
  assert.equal(games.length, 80)
  assert.equal(await page.locator('.star-count strong').innerText(), '0')
  await page.evaluate(() => Promise.all([...document.images].map(img => {
    img.loading = 'eager'
    return img.decode()
  })))

  for (const category of ['Puzzles', 'Create', 'Numbers', 'Explore']) {
    await button(category).tap()
    assert.equal(await cards.count(), 20)
    assert.equal(await page.locator(`[data-game][data-category="${category}"]`).count(), 20)
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.locator('.choices[data-pinned=true]').waitFor()
  assert.ok((await button('Surprise me').boundingBox()).y < 20)
  await button('Surprise me').tap()
  await button('Home').waitFor()
  assert.equal(await page.locator('main').getAttribute('data-category'), 'Explore')
  await goHome()
  assert.equal(await page.evaluate(() => document.activeElement.ariaLabel), 'Surprise me')
  assert.equal(await cards.count(), 20)
  await button('All games').tap()
  assert.equal(await cards.count(), 80)
  assert.equal(await page.evaluate(() => window.scrollY), 0)

  for (const { id, title } of games) {
    await button(title).tap()
    await page.locator('.board > div').waitFor()
    assert.equal(new URL(page.url()).hash, '#/' + id)
    assert.equal(await page.locator('h1').innerText(), title)
    await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
    if (pictureHints.has(id)) {
      const clue = page.locator('.picture-hint')
      await clue.tap()
      await page.locator('.clue-example > *').first().waitFor()
      await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
      assert.ok(!plays.some(src => src.endsWith('/hints/' + id + '.mp3')))
      await clue.tap()
      assert.equal(await clue.getAttribute('aria-pressed'), 'false')
    } else if (!base.startsWith('file:')) {
      assert.ok(plays.some(src => src.endsWith('/hints/' + id + '.mp3')), id + ' hint not played')
    }
    await button('Restart').tap()
    await goHome()
    assert.equal(await page.evaluate(() => document.activeElement.dataset.game), id)
  }
  console.log('Passed all 80 menu entries, hints, filters, Surprise me, restarts and return focus')

  await button('Turn sound off').tap()
  await page.reload()
  await button('Turn sound on').waitFor()
  const count = plays.length
  await button('Bunny Picnic').tap()
  const feed = page.getByRole('button', { name: /^Feed / })
  await feed.first().tap()
  await feed.first().tap()
  const dance = page.locator('.stage-hint')
  assert.equal(await dance.getAttribute('aria-pressed'), 'true')
  await dance.tap()
  assert.equal(await dance.innerText(), 'Pick a bunny to lead the dance!')
  await dance.tap()
  await dance.locator('.stage-result').waitFor()
  await button('Restart').tap()
  await feed.first().waitFor()
  assert.equal(await dance.count(), 0)
  await goHome()
  console.log('Passed picture and text hints between stages and on restart')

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

  // A returning player keeps earlier stars even if there are new games or
  // an old ID in storage. Surprise should find the one unplayed game.
  await page.evaluate(ids => {
    localStorage.setItem('pip.stars', [...ids, 'retired-game'].join(','))
  }, games.slice(1).map(g => g.id))
  await page.reload()
  await page.locator('.star-count strong').waitFor()
  assert.equal(await page.locator('.star-count strong').innerText(), '79')
  await button('Surprise me').tap()
  await page.getByRole('heading', { name: games[0].title }).waitFor()
  await goHome()
  console.log('Passed saved game compatibility and unfinished game discovery')

  // Painting surfaces capture gestures. A child must not have to find a
  // free strip of the page to scroll to the finish button.
  const sizes = [[320, 480], [320, 568], [440, 320], [480, 320], [844, 390], [1024, 665]]
  for (const [width, height] of sizes) {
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
  console.log('Passed control visibility at six phone and tablet sizes')

  for (const [width, height] of [[320, 480], [440, 320], [459, 320]]) {
    await page.setViewportSize({ width, height })
    await page.goto(base + '#/fish-trails')
    await button('Restart').tap()
    const draw = button('Draw a swimming path')
    const finish = button('Swim together')
    const box = await draw.boundingBox()
    for (const offset of [.25, .5, .75]) {
      const x = box.x + box.width * offset
      await page.mouse.move(x, box.y + box.height * .8)
      await page.mouse.down()
      await page.mouse.move(x, box.y + box.height * .2, { steps: 6 })
      await page.mouse.up()
    }
    assert.ok(await draw.isDisabled(), 'Three swimming paths at ' + width)
    const target = await finish.boundingBox()
    assert.ok(target.y >= 0 && target.y + target.height <= height, 'Reachable finish at ' + width)
    assert.equal(await page.evaluate(() => window.scrollY), 0)
    await page.touchscreen.tap(target.x + target.width / 2, target.y + target.height / 2)
    await button('Next round').waitFor()
    await goHome()
  }
  console.log('Passed Fish Trails drawing and completion without scrolling')

  // Chromium can treat a fast finger stroke as a fling and silently consume
  // the next tap. A mouse drag or touchscreen.tap() alone won't exercise it.
  if (browser.browserType().name() === 'chromium') {
    const session = await page.context().newCDPSession(page)
    await page.setViewportSize({ width: 440, height: 320 })
    for (const [id, draw, undo] of [
      ['kite-club', 'Draw ribbon', 'Undo ribbon'],
      ['spin-paint', 'Paint a streak', 'Undo pour'],
      ['worm-world', 'Dig a tunnel', 'Undo tunnel'],
    ]) {
      await page.goto(base + '#/' + id)
      await button('Restart').tap()
      const box = await button(draw).boundingBox()
      const point = y => ({ x: box.x + box.width / 2, y: box.y + box.height * y })
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(.8)] })
      for (const y of [.65, .5, .35, .2]) {
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(y)] })
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await button(undo).tap()
      assert.ok(await button(undo).isDisabled(), id + ' should undo the stroke on the first tap')
    }
    await session.detach()
    console.log('Passed first tap after fast touch drawings')
  }

  // Switching from touch to arrow keys should reveal the drawing position
  // immediately, even when the browser still thinks the child uses a pointer.
  for (const id of ['fish-trails', 'clay-cafe', 'sparkle-sky', 'butterfly-paint',
    'kite-club', 'spin-paint', 'worm-world', 'stamp-post', 'comet-cars']) {
    await page.goto(base + '#/' + id)
    await page.getByRole('heading', { name: games.find(game => game.id === id).title }).waitFor()
    await button('Restart').tap()
    if (id === 'comet-cars') {
      // The paver stays visible at the next section for both input methods.
      const paver = page.locator('.hb-next-paver')
      await paver.waitFor({ state: 'visible' })
      const before = await paver.boundingBox()
      await button('Build road').press('Enter')
      assert.ok(await button('Lift road').isEnabled())
      assert.notDeepEqual(await paver.boundingBox(), before)
      continue
    }
    const cursor = page.locator('.aim-cursor').first()
    await page.locator('button:has(.aim-cursor)').press('ArrowRight')
    await cursor.waitFor({ state: 'visible' })
  }
  console.log('Passed drawing cursor visibility after switching input methods')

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
