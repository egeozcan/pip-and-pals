import { strict as assert } from 'node:assert'
import { launchBrowser } from './browser.mjs'

const browser = await launchBrowser()
const base = process.env.BASE_URL ?? 'http://127.0.0.1:5187/'
const errors = []
const width = Number(process.env.WIDTH || 320)
const rounds = Number(process.env.ROUNDS || 1)
const gameIDs = [
  'penguin-parade', 'cozy-camp', 'space-builder', 'panda-party',
  'puppy-bus', 'whale-wishes', 'tall-tails', 'bee-hop', 'magic-mix', 'ocean-glow',
]

async function run(width) {
  const page = await browser.newPage({ viewport: { width, height: Number(process.env.HEIGHT || 800) }, reducedMotion: process.env.MOTION === '1' ? 'no-preference' : 'reduce', hasTouch: true })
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
            if (step === 0) {
              const card = await board.locator('.bl-example').boundingBox()
              const hat = await board.locator('.bl-floes .bl-hat').nth(1).boundingBox()
              assert.ok(hat.y > card.y + card.height, 'Leave the comparison clue visible')
            }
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
        if (id === 'penguin-parade') {
          await board.getByRole('button', { name: /^Lead with/ }).last().tap()
          await board.locator('.bl-parade-flag').waitFor()
          await board.getByRole('button', { name: /^Lead with/ }).first().tap()
          await tap('Start parade')
        } else if (id === 'cozy-camp') {
          for (let i=0; i<3; i++) await board.locator('.bl-tents button:enabled').last().tap()
          assert.equal(await board.locator('.bl-dream').count(), 3)
        } else if (id === 'whale-wishes') {
          const spray = board.getByRole('button', { name: /^Spray/ }).last()
          const stars = Number((await spray.getAttribute('aria-label')).split(' ')[1])
          await spray.tap()
          assert.equal(await board.locator('.bl-star-spray img').count(), stars)
        } else {
          for (let i=0; i<3; i++) await board.locator('.bl-towers button:enabled').last().tap()
          assert.equal(await board.locator('.bl-block').count(), 15)
        }
        break
      case 'space-builder':
        await tap('Choose red wings')
        await tap('Choose panda')
        await tap('Choose gold antenna')
        await tap('Edit wings')
        await tap('Choose mint wings')
        await tap('Launch')
        await tap('Visit ringed-planet')
        assert.ok(await button('Visit ringed-planet').isDisabled())
        await tap('Visit full-moon-face')
        break
      case 'panda-party':
        await tap('Wear party hat')
        await tap('Wear goggles')
        await tap('Wear ribbon')
        await tap('Edit hat')
        await tap('Wear top-hat')
        await tap('Pose for photo rabbit')
        await board.getByRole('button', { name: /^Change party guest/ }).tap()
        await tap('Edit hat')
        await tap(round % 2 ? 'Wear party hat' : 'Wear crown')
        await tap(round % 2 ? 'Pose for photo float' : 'Pose for photo jump')
        await tap('Take photo')
        assert.ok(await board.locator('.bl-model').evaluate(el => {
          const face = el.querySelector('.bl-panda').getBoundingClientRect()
          const frame = el.parentElement.getBoundingClientRect()
          return face.left > frame.left && face.top > frame.top && face.bottom < frame.bottom && face.right < frame.right
        }))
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
        await board.getByRole('button', { name: /in row 1/ }).first().tap()
        await board.getByRole('button', { name: /in row 1/ }).last().tap()
        assert.equal(await board.locator('.bl-bouquet img').count(), 1)
        const landing = board.getByRole('button', { name: /^Undo/ }).first()
        await landing.tap()
        assert.equal(await board.locator('.bl-bouquet img').count(), 1)
        await page.waitForTimeout(510)
        await board.locator('.bl-flower-undo').tap()
        assert.equal(await board.locator('.bl-bouquet img').count(), 0)
        for (let row = 1; row <= 4; row++) {
          await page.getByRole('button', { name: new RegExp('in row ' + row) }).nth(row % 3).tap()
        }
        await board.getByRole('button', { name: /^Visit .*in row 1/ }).tap()
        assert.equal(await board.locator('.bl-bouquet img').count(), 4)
        assert.equal(await board.getByRole('button', { name: /^Undo/ }).count(), 1)
        await board.locator('.bl-flower-undo').waitFor()
        await tap('Hive')
        const pot = await board.locator('.bl-honey').boundingBox()
        const garland = await board.locator('.bl-garland').boundingBox()
        assert.ok(pot.y + pot.height < garland.y, 'Honey and garland need separate space')
        break
      case 'magic-mix':
        await tap('lemon')
        await tap('Remove fruit')
        for (const pair of [['strawberry', 'blueberries'], ['lemon', 'blueberries'], ['strawberry', 'strawberry']]) {
          await tap(pair[0])
          await tap(pair[1])
          const shelf = await board.locator('.bl-shelf').boundingBox()
          const tray = await board.locator('.bl-tray').boundingBox()
          const cards = await board.locator('.bl-book > div').evaluateAll(nodes =>
            nodes.map(el => [el.getBoundingClientRect().top, el.getBoundingClientRect().bottom]))
          assert.ok(cards[0][0] >= shelf.y + shelf.height && cards[2][1] < tray.y)
          if (pair[0] !== pair[1]) await tap('Mix again')
        }
        await tap('Feature frog')
        break
      case 'ocean-glow':
        await button('Light up spot 1').press('Enter')
        await tap('Light up spot 2')
        await tap('Light up spot 3')
        assert.equal(await button('Swim away').count(), 0)
        const leaders = board.getByRole('button', { name: /^Lead with/ })
        for (const friend of await leaders.all()) {
          await friend.press('Enter')
          assert.ok((await board.locator('.bl-reef-crown').boundingBox()).y >= (await board.boundingBox()).y)
        }
        await tap('Swim away')
        break
    }
  }

  for (const id of gameIDs) {
    if (process.env.GAME && !id.includes(process.env.GAME)) continue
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
