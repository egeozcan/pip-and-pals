import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'

const browser = await chromium.launch()
const base = process.env.BASE_URL ?? 'http://127.0.0.1:5187/'
const errors = []
const width = Number(process.env.WIDTH || 320)
const rounds = Number(process.env.ROUNDS || 1)
const gameIDs = [
  'penguin-parade', 'cozy-camp', 'space-builder', 'panda-party',
  'puppy-bus', 'whale-wishes', 'tall-tails', 'bee-hop', 'magic-mix', 'ocean-glow',
]

async function run(width) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce', hasTouch: true })
  page.on('pageerror', err => errors.push(err))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', r => { if (!r.ok() && r.status() >= 400) errors.push(r.url()) })
  page.setDefaultTimeout(4500)
  const board = page.locator('.bl-board')
  const button = name => page.getByRole('button', { name, exact: true })
  const tap = name => button(name).tap()
  const labels = async selector => board.locator(selector).evaluateAll(els => els.map(el => el.ariaLabel))
  const ready = () => board.locator('[aria-disabled="true"]').first().waitFor({ state: 'detached' })
  const imageLabel = () => board.getByRole('img').first().getAttribute('aria-label')

  async function solve(id, round) {
    switch (id) {
      case 'penguin-parade':
      case 'cozy-camp':
      case 'whale-wishes':
      case 'tall-tails':
        for (let step = 0; step < 3; step++) {
          await ready()
          const choices = await labels('button')
          let right
          if (id === 'penguin-parade') {
            right = choices.find(title => choices.filter(other => title.split(' with ')[1] === other.split(' with ')[1]).length === 1)
          } else if (id === 'cozy-camp') {
            right = (await imageLabel()).replace('Looking for', 'Tent with')
          } else if (id === 'whale-wishes') {
            right = (await imageLabel()).replace('Whale wants', 'Bubble with')
          } else {
            const values = choices.map(title => Number(title.match(/\d+/)[0]))
            right = choices[values.indexOf(Math.max(...values))]
            const bottoms = await board.locator('button').evaluateAll(nodes => nodes.map(n => Math.round(n.getBoundingClientRect().bottom)))
            assert.equal(new Set(bottoms).size, 1, 'Height comparison needs a shared baseline')
          }
          assert.ok(right && choices.includes(right), `no solution for ${id}`)
          if (step === 0) {
            const miss = choices.find(choice => choice !== right)
            await tap(miss)
            await tap(miss)
          }
          await tap(right)
        }
        break
      case 'space-builder':
        await tap('Choose red wings')
        await tap('Choose panda')
        await tap('Choose gold antenna')
        await tap('Edit wings')
        await tap('Choose mint wings')
        await tap('Launch')
        break
      case 'panda-party':
        await tap('Wear party hat')
        await tap('Wear sunglasses')
        await tap('Wear ribbon')
        await tap('Edit hat')
        await tap('Wear top-hat')
        await tap('Pose for photo rabbit')
        break
      case 'puppy-bus':
        for (let count = round === 0 ? 3 : 5; count <= 5; count++) {
          if (round === 0 && count > 3) await tap('Next round')
          await tap('Puppy with ticket ' + count)
          for (let i = 1; i <= count; i++) await tap('Puppy with ticket ' + i)
        }
        break
      case 'bee-hop':
        await tap('Hive')
        for (let row = 1; row <= 4; row++) {
          await page.getByRole('button', { name: new RegExp('in row ' + row) }).nth(row % 3).tap()
        }
        await tap('Hive')
        break
      case 'magic-mix':
        for (const pair of [['strawberry', 'blueberries'], ['lemon', 'blueberries'], ['strawberry', 'strawberry']]) {
          await tap(pair[0])
          await tap(pair[1])
          if (pair[0] !== pair[1]) await tap('Mix again')
        }
        break
      case 'ocean-glow':
        await button('Light up spot 1').press('Enter')
        await tap('Light up spot 2')
        await tap('Light up spot 3')
        break
    }
  }

  for (const id of gameIDs) {
    await page.goto(base + '#/' + id)
    await page.locator('h1', { hasText: id.replace('-', ' ') }).waitFor()
    await board.waitFor()
    for (let round = 0; round < rounds; round++) {
      const clipped = await board.evaluate(el => {
        const rect = el.getBoundingClientRect()
        return [...el.querySelectorAll('button:enabled')].filter(button => {
          const box = button.getBoundingClientRect()
          return box.width < 47 || box.height < 47 || box.top < rect.top - 1 || box.bottom > rect.bottom + 1
            || box.left < rect.left - 1 || box.right > rect.right + 1
        }).map(button => button.ariaLabel)
      })
      assert.deepEqual(clipped, [], 'Cropped or tiny controls for ' + id)
      await solve(id, round)
      await button('Next round').waitFor()
      assert.ok(await page.evaluate(() => [...document.images].every(img => img.naturalWidth)), id)
      await tap('Next round')
      await button('Restart').waitFor()
      assert.ok(await board.locator('button:enabled').count())
      if (id === 'magic-mix') assert.equal(await board.locator('.bl-hidden').count(), 3)
      console.log(`Passed ${id} at ${width}px, pass ${round + 1}`)
    }
  }
  await page.close()
}
try {
  await run(width)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
