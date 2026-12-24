import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5187/'
const width = Number(process.env.WIDTH || 320)
const rounds = Number(process.env.ROUNDS || 1)
const games = [
  'ferry-jam', 'marble-falls', 'fish-trails', 'snow-lace', 'frog-bounce',
  'dragon-dance', 'bridge-crew', 'splash-lab', 'moon-wheels', 'safari-snap',
]
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce', hasTouch: true })
const errors = []
page.on('pageerror', err => errors.push(err))
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
page.setDefaultTimeout(5000)

const board = page.locator('.du-stage')
const button = name => page.getByRole('button', { name, exact: true })
const tap = name => button(name).tap()
const enter = name => button(name).press('Enter')
const choices = () => board.locator('button').evaluateAll(nodes => nodes.map(n => n.ariaLabel))
const labels = selector => board.locator(selector).evaluateAll(nodes => nodes.map(n => n.ariaLabel))
const idle = () => board.locator('[aria-disabled="true"]').first().waitFor({ state: 'detached' })

async function verify(id) {
  await page.waitForFunction(() => !document.querySelector('.du-stage button:active'))
  const clipped = await board.evaluate(el => {
    const rect = el.getBoundingClientRect()
    return [...el.querySelectorAll('button:enabled')].filter(button => {
      const box = button.getBoundingClientRect()
      return box.width < 47 || box.height < 47 || box.top < rect.top - 1 || box.bottom > rect.bottom + 1
        || box.left < rect.left - 1 || box.right > rect.right + 1
        || !button.contains(document.elementFromPoint(box.x + box.width/2, box.y + box.height/2))
    }).map(b => b.ariaLabel)
  })
  assert.deepEqual(clipped, [], 'Cropped, tiny or obscured button in ' + id)
  await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
}

async function shot(id) {
  if (!process.env.DUNE_SHOTS) return
  await mkdir('output/playwright', { recursive: true })
  await page.locator('.du-scene').screenshot({ path: 'output/playwright/dune-' + width + '-' + id + '.png' })
}

async function ferries() {
  for (let leg = 0; leg < 3; leg++) {
    await idle()
    await tap('Sail ferry')
    if (await button('Skiff move').count()) {
      await tap('Yellow tug blocked')
      await tap('Skiff move')
      await tap('Yellow tug move')
      await tap('Skiff blocked')
      await tap('Yellow tug return')
      await tap('Skiff return')
      await tap('Skiff move')
    }
    await tap('Yellow tug move')
    if (await button('Green tug move').count()) await tap('Green tug move')
    await verify('parked boats')
    await enter('Sail ferry')
  }
}

async function marbles() {
  await tap('Drop marble')
  for (let turn = 0; turn < 3; turn++) {
    await idle()
    const cups = await labels('.du-cup')
    const target = cups.findIndex(n => n.endsWith('target'))
    assert.ok(target >= 0)
    assert.equal(cups.filter(n => n.endsWith('awake')).length, turn+1)
    const side = target < 2 ? 'left' : 'right'
    const lower = side[0].toUpperCase() + side.slice(1)
    for (const [prefix, direction] of [['Top',side], [lower,target%2 ? 'right' : 'left']]) {
      const sign = (await choices()).find(n => n.startsWith(prefix + ' switch'))
      if (!sign.endsWith(direction)) await tap(sign)
    }
    if (turn === 1) await shot('marble-switches')
    await tap('Drop marble')
  }
}

async function fish() {
  const water = button('Draw a swimming path')
  await water.tap({ position: { x: 65, y: 80 } })
  await tap('Undo fish')
  assert.equal(await board.locator('.du-trails polyline').count(), 0)
  await water.press('ArrowRight')
  await water.press('Enter')
  const box = await water.boundingBox()
  await page.mouse.move(box.x + 30, box.y + 45)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width - 35, box.y + box.height - 35, { steps: 14 })
  await page.mouse.up()
  await water.tap({ position: { x: 45, y: 70 } })
  assert.ok(await water.isDisabled())
  assert.equal(await board.locator('.du-trails polyline').count(), 6)
  await tap('Swim together')
}

async function paper() {
  assert.ok(await button('Open snowflake').isDisabled())
  for (const n of [1,1,2,3,3,3]) await tap('Snip spot ' + n)
  await tap('Open snowflake')
  await verify('opened snowflake')
  await tap('Fold back')
  await tap('Snip spot 2')
  await shot('paper-folded')
  await tap('Open snowflake')
  await enter('Hang snowflake')
}

async function hops() {
  for (let i=0; i<3; i++) {
    await idle()
    const pad = Number((await labels('.du-bait'))[0].at(-1))
    if (i===0) {
      await tap('Jump ' + (pad===1 ? 3 : 1))
      await idle()
      assert.equal((await labels('.du-bait'))[0], 'Fly on pad ' + pad)
    }
    await tap('Jump ' + pad)
  }
}

async function pattern() {
  for (let phrase=0; phrase<2; phrase++) {
    await idle()
    const row = () => labels('.du-medal')
    const unit = 6 - (await row()).findIndex(n => n.endsWith('next'))
    for (let i=0; i<unit; i++) {
      const next = 'Add ' + (await row())[6 - 2*unit + i].split(' ').at(-1)
      if (i===0) await tap((await choices()).find(n => n !== next))
      await enter(next)
    }
  }
}

async function bridges() {
  for (let i=0; i<3; i++) {
    await idle()
    const gap = async () => Number((await labels('.du-span'))[0].at(-1))
    const n = await gap()
    await tap('Place plank 1')
    await tap('Place plank ' + n)
    assert.equal(await gap(), n-1)
    await tap('Undo plank')
    await tap('Undo plank')
    assert.equal(await gap(), n)
    if (i===1) {
      await tap('Place plank 1')
      await verify('partly built bridge')
      await shot('bridge-sections')
      for (let j=1; j<n; j++) await tap('Place plank 1')
    } else await tap('Place plank ' + n)
  }
}

async function tank() {
  for (let i=0; i<3; i++) {
    const sample = (await labels('.du-lab-item'))[0].split(' ')[0]
    const floats = ['soccer-ball','red-apple','wood'].includes(sample)
    await tap(floats ? 'Guess sink' : 'Guess float')
    await button('Test again').waitFor()
    await verify('prediction results')
    assert.equal((await labels('.du-lab-item'))[0], sample + (floats ? ' floats' : ' sinks'))
    await tap('Test again')
    await tap(floats ? 'Guess float' : 'Guess sink')
    await tap(i === 2 ? 'Start fountain' : 'Next object')
  }
}

// Avoid all still-uncollected crystals except the chosen one. This tests that
// the child can choose an order, independently of the in-game route helper.
function routeBetween(map, from, goal, blocked) {
  const queue = [[from]]
  const seen = new Set([from])
  while (queue.length) {
    const path = queue.shift()
    const current = path.at(-1)
    if (current === goal) return path
    for (const d of [-4,4,-1,1]) {
      const next = current + d
      if (!map[next] || seen.has(next) || Math.abs(next%4-current%4)>1 || map[next].includes('crater')) continue
      if (blocked.includes(next)) continue
      queue.push([...path,next])
      seen.add(next)
    }
  }
  assert.fail('No route from tile ' + (from+1) + ' to ' + (goal+1))
}

async function moon() {
  const tiles = () => labels('.du-moon-tile')
  const map = await tiles()
  const home = map.findIndex(n => n.includes('rover'))
  await tap(map.find(n => n.includes('crater')))
  assert.deepEqual(await tiles(),map)
  const [a,b,c] = map.flatMap((name,i) => name.includes('crystal') ? [i] : [])
  const orders = [[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]]
  for (const order of orders) {
    const trip = [home,...order,home]
    for (let i=0; i<4; i++) routeBetween(map, trip[i], trip[i+1], order.slice(i+1))
  }
  const itinerary = [...orders[5], home]
  for (const [collection,goal] of itinerary.entries()) {
    const before = await tiles()
    const from = before.findIndex(n => n.includes('rover'))
    const route = routeBetween(before, from, goal, itinerary.slice(collection+1, 3))
    if (route.length>2 && collection<3) {
      await tap(before[goal])
      assert.deepEqual(await tiles(),before)
    }
    for (let i=1; i<route.length; i++) {
      const destination = (await tiles())[route[i]]
      assert.match(destination, /reachable/)
      if (i === 1) {
        const direction = { 1:'Right', '-1':'Left', 4:'Down', '-4':'Up' }[route[i]-route[i-1]]
        await button(destination).press('Arrow' + direction)
      } else await tap(destination)
    }
  }
}

async function photo() {
  const animals = await choices()
  for (let i=0; i<3; i++) {
    if (i>0) await tap(animals[0])
    await tap(animals[i])
    await verify('viewfinder')
    await tap('Take picture')
    const level = Number((await labels('.du-lens-meter'))[0].at(-1))
    for (let j=0; j<Math.abs(3-level); j++) await tap(level<3 ? 'Zoom in' : 'Zoom out')
    await verify('photo props')
    await tap((await choices()).filter(n => n.startsWith('Pose with'))[1])
    if (i===0) await shot('lens')
    await enter('Take picture')
  }
}

try {
  const solves = [ferries, marbles, fish, paper, hops, pattern, bridges, tank, moon, photo]
  for (const [index,id] of games.entries()) {
    await page.goto(base + '#/' + id)
    await page.locator('.du-' + id).waitFor()
    await tap('Restart')
    for (let round=0; round<rounds; round++) {
      await verify(id)
      if (index >= 5) {
        await page.locator('.picture-hint').tap()
        await board.locator('.du-hand').first().waitFor()
      }
      const initial = await choices()
      await solves[index]()
      await button('Next round').waitFor()
      await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
      await shot(id + '-won')
      console.log('Passed ' + id + ' at ' + width + 'px, round ' + (round+1))
      if (round === rounds - 1) {
        await tap('Play again')
        assert.deepEqual(await choices(),initial, 'replay changed the initial challenge')
      } else await tap('Next round')
    }
  }
  assert.deepEqual(errors, [])
} catch (error) {
  console.error(page.url(), await choices())
  await shot('error')
  throw error
} finally {
  await browser.close()
}
