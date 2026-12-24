// Play every stage through the public buttons, including side paths and recovery.
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'

const base = process.env.BASE_URL || 'http://127.0.0.1:5187/'
const width = Number(process.env.WIDTH || 375)
const height = Number(process.env.HEIGHT || 820)
const rounds = Number(process.env.ROUNDS || 1)
const browser = await chromium.launch()
const page = await browser.newPage({
  viewport: { width, height }, hasTouch: true,
  reducedMotion: process.env.REDUCE ? 'reduce' : 'no-preference',
})
page.setDefaultTimeout(5000)
const errors = []
page.on('pageerror', err => errors.push(err.message))
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
page.on('response', res => { if (res.status() >= 400) errors.push(res.url()) })
const button = name => page.getByRole('button', { name, exact: typeof name === 'string' })
const target = selector => page.locator(selector)
const stage = target('.ce-stage')
let keys = false
async function hit(node, options) {
  if (keys) await node.press('Enter')
  else await node.tap(options)
}
const choose = name => hit(button(name))
const count = async (selector, n) => assert.equal(await target(selector).count(), n, selector)
const undo = () => choose('Undo')
async function checkCursor() {
  const box = await target('.ce-cursor').boundingBox()
  assert.ok(box && box.width >= 20 && box.height >= 20, 'Visible keyboard cursor')
}

async function inspect(label) {
  const issues = await stage.evaluate(board => {
    const { left, right, top, bottom } = board.getBoundingClientRect()
    const scale = board.getBoundingClientRect().width / board.offsetWidth
    return Array.from(board.querySelectorAll('button:enabled')).flatMap(b => {
      const box = b.getBoundingClientRect()
      if (box.left < left - 1 || box.right > right + 1 || box.top < top - 1 || box.bottom > bottom + 1
        || Math.min(box.width, box.height) < 47 * scale) {
        return [[b.getAttribute('aria-label'), Math.round(box.width), Math.round(box.height), Math.round(box.x), Math.round(box.y)]]
      }
      return []
    })
  })
  assert.deepEqual(issues, [], label + ' has clipped or small targets')
}

async function shot(name) {
  if (process.env.SHOTS) await stage.screenshot({
    path: 'output/playwright/cedar-' + name + '-' + width + '.png', animations: 'disabled',
  })
}

const play = {
  async 'ribbon-rescue'(level) {
    const order = [[2,3,1], [3,4,1,2], [4,5,3,2,1]][level]
    const pull = async n => {
      const node = button('Pull ribbon ' + n)
      const box = await node.boundingBox()
      // The visible end is outside all crossings, for either orientation.
      const distance = Math.min(box.width, box.height) / 2
      await hit(node, { position: { x: distance, y: distance } })
    }
    await pull(1)
    await count('.ce-bow-row span', 0)
    await count('.ce-wiggle', 1)
    for (const [i, n] of order.entries()) {
      await pull(n)
      await count('.ce-bow-row span', i + 1)
    }
    await count('.ce-loose .ce-neck-bow', 1)
  },

  async 'lock-lagoon'(level) {
    const destination = (level + Number(keys)) % 2
    await hit(button(/^Sail to /).nth(destination))
    await inspect('lighthouse')
    for (const i of [3,1,2]) {
      const ring = button(new RegExp('^Turn ring ' + i + ','))
      let turns = 0
      while (await ring.isEnabled()) {
        assert.ok(++turns <= level + 1)
        await hit(ring)
        if (await target('.ce-locked').count() === 3) break
      }
    }
    await count('.ce-locked', 3)
    await count('.ce-sail-' + destination + ' .ce-guest', 1)
  },

  async 'story-eggs'(level) {
    await choose('hatched baby')
    await choose('Show the next picture')
    await count('.ce-page-next', 1)
    await choose('whole egg')
    if (level) await choose('cracking egg')
    await choose('peeking baby')
    await choose('hatched baby')
    await inspect('story endings')
    await hit(button(/^End with /).nth(Number(keys)))
    await count('.ce-final-prop', 1)
  },

  async 'puppet-show'(level) {
    await hit(button(/^Choose /).nth(Number(keys)))
    const props = button(/^Perform /)
    await inspect('performance')
    assert.ok(await button('Play show').isDisabled())
    await hit(props.first())
    await undo()
    await count('.ce-script img', 0)
    for (const i of [0,1,2,level]) await hit(props.nth(i))
    await count('.ce-script img', 3)
    const replacement = await props.nth(level).locator('img').getAttribute('src')
    assert.equal(await target('.ce-script img').last().getAttribute('src'), replacement)
    await choose('Play show')
    await count('.ce-performance', 3)
  },

  async 'clay-cafe'() {
    const clay = button('Stamp the pot')
    const box = await clay.boundingBox()
    await hit(clay, { position: { x: box.width * .03, y: box.height * .22 } })
    assert.ok(await button('Done').isDisabled())
    await undo()
    await count('.ce-impression', 0)
    await choose('Shape neck')
    assert.ok(await button('Done').isDisabled())
    for (let i = 0; i < 3; i++) {
      await hit(button(/^Pick /).nth(i))
      await clay.press('ArrowDown')
      await clay.press('ArrowRight')
      await checkCursor()
      await clay.press('Enter')
      await choose('Shape belly')
    }
    await count('.ce-checklist .ce-tick', 2)
    if (keys) await choose('Shape neck')
    await choose('Done')
    await count('.ce-impression', 3)
    await count('.ce-plant > span', keys ? 3 : 1)
  },

  async 'sparkle-sky'() {
    const sky = button('Launch in the sky')
    for (let i = 0; i < 3; i++) {
      await hit(button(/^Pick /).nth(i))
      await hit(sky)
    }
    await count('.ce-window > span', 3)
    await undo()
    await count('.ce-window > span', 2)
    assert.ok(await button('Done').isDisabled())
    await sky.press('ArrowUp')
    await checkCursor()
    for (const key of ['ArrowRight', 'Enter', 'ArrowRight', 'ArrowRight', 'Space']) await sky.press(key)
    await count('.ce-spark', 4)
    await choose('Done')
    await count('.ce-town-lit', 1)
  },

  async 'twin-treats'(level) {
    const total = 4 + 2 * level
    const bank = target('.ce-basket > span')
    const left = button(/^Left bowl/)
    const right = button(/^Right bowl/)
    const side = level === 2 ? right : left
    assert.equal(await bank.count(), total - Number(level > 0))
    while (await bank.count()) await hit(side)
    await count('.ce-twin-' + (level === 2 ? 1 : 0) + ' .ce-place img', total)
    await inspect('balance')
    for (let i = 0; i < total / 2; i++) await hit(i % 2 ? right : left)
    for (const i of [0,1]) await count('.ce-twin-' + i + ' .ce-place img', total / 2)
    await count('.ce-hat-fruit', 2)
  },

  async 'star-bowling'(level) {
    const paths = level ? 3 : 2
    // Exercise every possible aim on both frames, including frame two's three-pin cluster.
    const rolls = keys ? 1 : paths
    for (let lane = 0; lane < rolls; lane++) {
      if (lane) await choose('Restart')
      for (let frame = 0; frame < 2; frame++) {
        const clusters = target('.ce-cluster')
        const sizes = await clusters.evaluateAll(nodes => nodes.map(n => n.children.length))
        const total = sizes.reduce((a,b) => a + b)
        assert.equal(total, level + frame + 3)
        await choose('Roll ball ' + (lane + 1))
        const standing = total - sizes[lane]
        await count('.ce-pin:not(.ce-down)', standing)
        await inspect('bowling counts')
        for (const size of sizes) assert.equal(await button((total - size) + ' standing').count(), 1)
        await choose(sizes.map(n => total - n).find(n => n !== standing) + ' standing')
        await count('.ce-ghost-pins svg', standing)
        if (!frame || lane === rolls - 1) await choose(standing + ' standing')
      }
    }
    await count('.ce-trophy', 1)
  },

  async 'paws-clinic'(level) {
    await choose('Brush')
    await choose('Check mud')
    await count('.ce-condition[aria-pressed=true]', 1)
    await choose('Sponge')
    await inspect('soap bubbles')
    for (const mark of ['heart','daisy','star']) await choose('Pop ' + mark + ' bubble')
    await count('.ce-medal', 1)
    if (level) {
      await choose('Check leaf')
      await choose('Tweezers')
      await count('.ce-jar', 1)
    }
    await choose('Brush')
    await choose('Check tangles')
    await count('.ce-curl', 1)
    await choose(keys ? 'Give yarn' : 'Give blanket')
    await count(keys ? '.ce-yarn' : '.ce-snuggle', 1)
    await count('.ce-medal', 1)
  },

  async 'wind-riders'(level) {
    const route = [[0,2,1,0], [1,0,1,2], [2,2,1,0,2]][level]
    for (const i of route) await hit(button(/^Fan for /).nth(i))
    await count('.ce-pennon', 4)
    await count('.ce-passengers span', level === 1 ? 0 : 3)
  },
}

try {
  for (const [id, solve] of Object.entries(play)) {
    if (process.env.GAME && !id.includes(process.env.GAME)) continue
    await page.goto(base + '#/' + id)
    await target('.ce-' + id).waitFor()
    for (let round = 0; round < rounds; round++) {
      keys = false
      if (round) await choose('Next round')
      await inspect(id)
      await shot(id + '-' + round)
      await solve(round % 3)
      await button('Next round').waitFor()
      assert.deepEqual(errors, [], id + ' logged errors')
      assert.ok(await stage.locator('img').evaluateAll(imgs => imgs.every(img => img.naturalWidth)), id)
      await shot(id + '-' + round + '-won')
      console.log('Passed', id, width + 'px, round', round + 1)
    }
    keys = true
    await choose('Play again')
    await inspect(id + ' replay')
    await solve((rounds - 1) % 3)
    await button('Next round').waitFor()
    assert.deepEqual(errors, [], id + ' replay errors')
    console.log('Passed', id, 'keyboard replay')
  }
} finally {
  await browser.close()
}
