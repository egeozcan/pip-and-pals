import { strict as assert } from 'node:assert'
import { launchBrowser } from './browser.mjs'

const browser = await launchBrowser()
const base = process.env.BASE_URL ?? 'http://127.0.0.1:5187/'
const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, hasTouch: true })
const errors = []
page.on('pageerror', err => errors.push(err.message))
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
page.on('request', r => {
  const { origin, protocol } = new URL(r.url())
  if (protocol !== 'data:' && origin !== new URL(base).origin) errors.push('External request ' + origin)
})
page.setDefaultTimeout(5000)
const button = name => page.getByRole('button', { name, exact: true })

try {
  await page.goto(base)
  await page.locator('[data-game]').first().waitFor()
  await page.locator('.fx-layer').waitFor()

  // 1. Tapping Pip in the brand bounces the mascot and logo letters, and the main heading stays clearly visible above scenery.
  const headingOnTop = await page.locator('.invitation').evaluate(el => {
    const r = el.getBoundingClientRect()
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
    return el.contains(hit)
  })
  assert.ok(headingOnTop, 'Main heading must not be covered by scenery')
  await page.locator('.brand').tap()
  await page.locator('.brand.brand-joy').waitFor()

  // 2. Tapping the living Sun and Bee visitors works cleanly on desktop.
  await page.locator('.scenery .sun').click()
  await page.locator('.scenery .sun.visitor-boing').waitFor()
  await page.locator('.scenery .bee').click()
  await page.locator('.scenery .bee.visitor-boing').waitFor()

  // 3. Tapping empty board scenery inside a game answers cleanly with no errors,
  // and winning shows the storybook scalloped badge + cheering Pip overlay.
  await button('Puppy Bus').tap()
  await page.locator('.board').waitFor()
  const boardBox = await page.locator('.board').boundingBox()
  await page.mouse.click(boardBox.x + 14, boardBox.y + 14)

  for (let i = 1; i <= 3; i++) await button('Puppy with ticket ' + i).tap()
  await button('Next round').waitFor()
  await page.locator('.win-overlay .win-badge').waitFor()
  await page.locator('.win-overlay .win-pip').waitFor()
  await page.locator('.win-overlay').click()
  await page.locator('.win-overlay.win-overlay-pop').waitFor()

  // Verify celebration controls remain visible and unclipped on phone & small landscape screens.
  for (const [width, height] of [[390, 844], [320, 480], [440, 320]]) {
    await page.setViewportSize({ width, height })
    const clipped = await page.evaluate(async () => {
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
      return [...document.querySelectorAll('button:enabled')].filter(el => {
        const r = el.getBoundingClientRect()
        return r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1
      }).map(el => el.ariaLabel)
    })
    assert.deepEqual(clipped, [], 'Celebration buttons clipped at ' + width + 'x' + height)
  }

  // Return home and verify star earned + Grown-ups dialog two-step reset guard.
  await page.setViewportSize({ width: 1024, height: 768 })
  await button('Home').tap()
  await page.locator('[data-game]').first().waitFor()
  assert.equal(await page.locator('.star-count strong').innerText(), '1')

  await button('For grown-ups').tap()
  const dialog = page.getByRole('dialog', { name: 'For grown-ups' })
  await dialog.waitFor()
  await button('Take off all stars').tap()
  await button('Really take them all off? Tap again').waitFor()
  // Rapid second tap (< 1s) must NOT clear stars.
  await button('Really take them all off? Tap again').tap()
  await dialog.waitFor()
  assert.equal(await page.locator('.star-count strong').innerText(), '1')
  // Wait > 1s, then confirm reset.
  await page.waitForTimeout(1080)
  await button('Really take them all off? Tap again').tap()
  await dialog.waitFor({ state: 'hidden' })
  assert.equal(await page.locator('.star-count strong').innerText(), '0')

  // Verify Turkish Grown-ups dialog works too.
  await button('Switch language to Turkish').tap()
  await button('Ebeveynler için').tap()
  await page.getByRole('dialog', { name: 'Ebeveynler için' }).waitFor()
  await button('Kapat').tap()

  assert.deepEqual(errors, [])
  console.log('Passed UX polish checks: Pip mascot, living scenery, FX layer, win celebration and Grown-ups guard')
} finally {
  await browser.close()
}
