import { strict as assert } from 'node:assert'
import { launchBrowser } from './browser.mjs'
import { mkdir } from 'node:fs/promises'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5187/'
const width = Number(process.env.WIDTH || 320)
const rounds = Number(process.env.ROUNDS || 1)
const games = [
  'ferry-jam', 'marble-falls', 'fish-trails', 'snow-lace', 'frog-bounce',
  'dragon-dance', 'bridge-crew', 'splash-lab', 'moon-wheels', 'safari-snap',
]
const browser = await launchBrowser()
const page = await browser.newPage({ viewport: { width, height: Number(process.env.HEIGHT || 800) },
  reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce', hasTouch: true })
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
      const minimum = 47 * rect.width / el.offsetWidth
      return box.width < minimum || box.height < minimum || box.top < rect.top - 1 || box.bottom > rect.bottom + 1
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
    if (leg) assert.equal(await board.locator('.du-guide-boat').count(),0)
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
    if (leg === 0) {
      const tug = button('Yellow tug move')
      const dock = board.locator('.du-berth').first()
      if (browser.browserType().name() === 'chromium') {
        // A fast touch slide must not swallow the following sail tap.
        const client = await page.context().newCDPSession(page)
        const a = await tug.boundingBox()
        const b = await dock.boundingBox()
        for (let i=0; i<=8; i++) {
          const x = a.x + a.width / 2
          const y = a.y + a.height / 2 + i * (b.y-a.y) / 8
          await client.send('Input.dispatchTouchEvent', {type:i ? 'touchMove' : 'touchStart', touchPoints:[{x,y}]})
        }
        await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
        await client.detach()
      } else await tug.dragTo(dock)
      await button('Yellow tug return').waitFor()
    } else await tap('Yellow tug move')
    if (await button('Green tug move').count()) await tap('Green tug move')
    assert.ok(await board.locator('.du-parked').count())
    await verify('parked boats')
    if (leg === 0) await tap('Sail ferry')
    else if (leg === 1) await button('Sail ferry').dragTo(board.locator('.du-pier'))
    else await enter('Sail ferry')
  }
}

async function marbles() {
  async function checkToys() {
    const cups = board.locator('.du-cup')
    assert.deepEqual(await cups.evaluateAll(nodes => nodes.map(n => n.querySelectorAll('.du-toy').length)), [1,1,1,1])
    assert.equal(await board.locator('.du-cup[aria-label$="awake"] .du-mask').count(),0)
    assert.equal(await board.locator('.du-mask').count(), 4 - await board.locator('.du-cup[aria-label$="awake"]').count())
  }
  await tap('Drop marble')
  await idle()
  await checkToys()
  await tap('Drop marble')
  for (let turn = 0; turn < 3; turn++) {
    await idle()
    await checkToys()
    if (!turn) {
      assert.equal(await board.locator('.du-burst').count(),0)
      assert.equal(await board.locator('.du-try-cup').count(),1)
      const hit = await board.locator('.du-cup:has(.du-jiggle)').getAttribute('aria-label')
      const choice = hit.endsWith('asleep') ? hit : (await labels('.du-cup')).find(name => name.endsWith('asleep'))
      await tap(choice)
      assert.ok(await button(choice.replace('asleep','target')).isVisible())
    }
    const cups = await labels('.du-cup')
    const target = cups.findIndex(n => n.endsWith('target'))
    assert.ok(target >= 0)
    if (turn > 0) {
      assert.equal(await board.locator('.du-switch.du-ring').count(),0)
      assert.equal(await board.locator('.du-hand').count(),0)
    }
    assert.equal(cups.filter(n => n.endsWith('awake')).length, turn+1)
    const side = target < 2 ? 'left' : 'right'
    const lower = side[0].toUpperCase() + side.slice(1)
    for (const [prefix, direction] of [['Top',side], [lower,target%2 ? 'right' : 'left']]) {
      const sign = (await choices()).find(n => n.startsWith(prefix + ' switch'))
      if (sign.endsWith(direction)) await tap(sign)
    }
    if (turn === 1) await shot('marble-switches')
    await tap('Drop marble')
  }
  await idle()
  await checkToys()
}

async function fish() {
  const water = button('Draw a swimming path')
  await water.tap({ position: { x: 65, y: 80 } })
  assert.equal(await board.locator('.du-pearl').count(),0)
  await tap('Undo fish')
  assert.equal(await board.locator('.du-trails polyline').count(), 0)
  await tap('Choose figure eight fish')
  await water.press('ArrowRight')
  await water.press('Enter')
  const loop = await board.locator('.du-trails polyline').first().getAttribute('points')
  assert.equal(loop.split(' ')[0],loop.split(' ')[24])
  const box = await water.boundingBox()
  await page.mouse.move(box.x + 30, box.y + 45)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width - 35, box.y + box.height - 35, { steps: 14 })
  await page.mouse.up()
  await water.tap({ position: { x: 45, y: 70 } })
  assert.ok(await water.isDisabled())
  assert.equal(await board.locator('.du-trails polyline').count(), 6)
  await tap('Swim together')
  assert.equal(await board.locator('.du-fishbar').count(),0)
}

async function paper() {
  const snip = n => board.getByRole('button',{name: new RegExp('^Snip spot ' + n + ',')}).tap()
  assert.ok(await button('Open snowflake').isDisabled())
  await snip(1)
  const before = (await choices())[0]
  await board.locator('.du-snip-preview').tap()
  assert.notEqual((await choices())[0],before)
  for (const n of [2,3,3,3]) await snip(n)
  assert.equal(await board.locator('.du-unfold .du-hand').count(),0)
  await tap('Open snowflake')
  await verify('opened snowflake')
  const paper = board.locator('#du-full path').first()
  const previous = await paper.getAttribute('d')
  await enter((await choices()).find(n => n.startsWith('Trim ')))
  assert.notEqual(await paper.getAttribute('d'),previous)
  const dye = (await choices()).find(n => n.startsWith('Dye paper'))
  await tap(dye)
  assert.ok(!(await choices()).includes(dye))
  await tap('Fold back')
  await snip(2)
  await shot('paper-folded')
  await tap('Open snowflake')
  await enter('Hang snowflake')
}

async function hops() {
  for (let i=0; i<3; i++) {
    await idle()
    const bait = (await labels('.du-bait'))[0]
    const pad = Number(bait.at(-1))
    assert.match(bait,/^(fly|butterfly|lady beetle|honeybee) on pad/)
    if (i===0) {
      await tap('Jump ' + (pad===1 ? 3 : 1))
      await idle()
      assert.equal((await labels('.du-bait'))[0],bait)
      const alternate = pad === 1 ? 2 : 1
      await tap('Count to pad ' + alternate)
      assert.equal(await board.locator('.du-hand').count(),0)
      assert.equal(await board.locator('.du-preview-step').count(),alternate)
    }
    await tap('Count to pad ' + pad)
    assert.equal(await board.locator('.du-gold').count(),pad)
    await tap('Jump ' + pad)
  }
}

async function pattern() {
  for (let phrase=0; phrase<2; phrase++) {
    await idle()
    const row = () => labels('.du-medal')
    if (phrase) {
      const custom = []
      assert.equal(await board.locator('.du-palette .du-hand').count(),0)
      for (let i=0; i<3; i++) {
        const options = (await choices()).filter(n => n.startsWith('Design with '))
        if (!options.length) break
        const motif = options[2-i]
        custom.push(motif.split(' ').at(-1))
        await tap(motif)
      }
      assert.ok(custom.length >= 2)
      assert.deepEqual((await row()).slice(0,custom.length).map(n => n.split(' ').at(-1)),custom)
      await page.locator('.picture-hint:not(.stage-hint)').tap()
      await page.locator('.picture-hint').tap()
      assert.equal(await page.locator('.picture-hint').getAttribute('aria-pressed'),'false')
      await page.locator('.picture-hint').tap()
    }
    const unit = 6 - (await row()).findIndex(n => n.endsWith('next'))
    for (let i=0; i<unit; i++) {
      const next = 'Add ' + (await row())[6 - 2*unit + i].split(' ').at(-1)
      assert.equal(await page.locator('.du-next-symbol').getAttribute('data-motif'),next.slice(4))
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
    if (i) assert.ok(await board.locator('.du-stock-piece:focus').count())
    const split = !await button('Place plank ' + n).count()
    await tap('Place plank 1')
    if (split) {
      await tap('Place plank 1')
      await tap('Place plank 3')
      assert.equal(await gap(),n-2)
      await tap('Undo plank')
    } else await tap('Place plank ' + n)
    assert.equal(await gap(),n - (split ? 2 : 1))
    await tap('Undo plank')
    await tap('Undo plank')
    assert.equal(await gap(), n)
    if (i===1) {
      await tap('Place plank 1')
      await verify('partly built bridge')
      await shot('bridge-sections')
      for (let j=1; j<n; j++) await tap('Place plank 1')
    } else if (split) {
      await tap('Place plank 2')
      await tap('Place plank 2')
    } else await tap('Place plank ' + n)
    await verify('bridge ready')
    assert.equal(await board.locator('.du-wagon:focus').count(),1)
    assert.equal(await board.locator('.du-build-sum b').count(), i === 1 ? n : split ? 2 : 1)
    await enter('Drive across')
  }
}

async function tank() {
  const sampleChoice = (await choices()).filter(n => n.startsWith('Try ')).at(-1)
  await tap(sampleChoice)
  assert.equal((await labels('.du-lab-item'))[0],sampleChoice.slice(4) + ' ready')
  for (let i=0; i<3; i++) {
    const sample = (await labels('.du-lab-item'))[0].split(' ')[0]
    assert.equal(await board.locator('.du-predict .du-hand').count(),0)
    const floats = ['soccer-ball','red-apple','wood'].includes(sample)
    await tap(floats ? 'Guess sink' : 'Guess float')
    await button('Test again').waitFor()
    await board.locator('.du-result').waitFor()
    assert.ok((await board.locator('.du-observation').textContent()).endsWith(floats ? 'floats.' : 'sinks.'))
    await verify('prediction results')
    assert.equal((await labels('.du-lab-item'))[0], sample + (floats ? ' floats' : ' sinks'))
    await tap('Test again')
    await tap(floats ? 'Guess float' : 'Guess sink')
    await board.locator('.du-result.lucide-check').waitFor()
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
  if (home === 12 && map[3].includes('crater')) {
    const drive = async key => board.locator('.du-moon-tile[aria-label*=rover]').press('Arrow' + key)
    await drive('Up')
    await drive('Up')
    await drive('Left')
    assert.equal(await board.locator('.du-bump').count(),0)
    assert.match((await tiles())[4],/rover/)
    await drive('Up')
    assert.equal(await board.locator('.du-bump').count(),1)
    for (let i=0; i<4; i++) await drive('Right')
    assert.match((await tiles())[7],/rover/)
    assert.equal(await board.locator('.du-bump').count(),0)
    await tap('Restart')
  }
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
      await board.locator('.du-map polyline').waitFor({state: 'attached'})
      assert.equal(await board.locator('.du-moon-tile[aria-pressed=true]').count(),1)
    }
    for (let i=1; i<route.length; i++) {
      const destination = (await tiles())[route[i]]
      assert.match(destination, /reachable/)
      if (i === 1) {
        const direction = { 1:'Right', '-1':'Left', 4:'Down', '-4':'Up' }[route[i]-route[i-1]]
        await button(destination).press('Arrow' + direction)
        if (route[i] !== home || collection < 3) assert.equal(await board.locator('.du-moon-tile:focus[aria-label*=rover]').count(),1)
      } else await tap(destination)
    }
  }
}

async function photo() {
  const animals = (await choices()).filter(n => n.startsWith('Photograph '))
  for (let i=0; i<3; i++) {
    if (i>0) {
      await tap('Preview ' + animals[0].slice(11) + ' photo')
      await tap('Keep photo')
    }
    await tap(animals[i])
    await verify('viewfinder')
    await tap('Take picture')
    const level = Number((await labels('.du-lens-meter'))[0].at(-1))
    for (let j=0; j<Math.abs(3-level); j++) await tap(level<3 ? 'Zoom in' : 'Zoom out')
    await verify('photo props')
    await tap((await choices()).filter(n => n.startsWith('Pose with'))[1])
    const move = button('Move prop in picture')
    await move.tap({position:{ x: 10, y: 30 }})
    await move.press('ArrowRight')
    assert.equal(await board.locator('.du-view .du-accessory').evaluate(el => el.style.left),'28%')
    if (i===0) await shot('lens')
    await enter('Take picture')
    assert.ok(await board.locator('.du-album .du-portrait').last().evaluate(el => el.offsetWidth > 30 && el.offsetHeight > 30))
    assert.equal(await board.locator('.du-album .du-accessory').last().evaluate(el => el.style.left),'28%')
  }
  await verify('album')
  await enter((await choices()).filter(n => n.startsWith('View print of '))[1])
  await tap('Retake photo')
  await enter('Move prop in picture')
  await enter('Take picture')
  assert.equal(await board.locator('.du-album .du-accessory').count(),3)
  assert.equal(await board.locator('.du-album .du-accessory').nth(1).evaluate(el => el.style.left),'58%')
  await tap('Finish album')
  assert.ok(await board.locator('.du-album .du-portrait').evaluateAll(all => all.every(el => el.offsetWidth > 60 && el.offsetHeight > 60)))
}

try {
  const solves = [ferries, marbles, fish, paper, hops, pattern, bridges, tank, moon, photo]
  for (const [index,id] of games.entries()) {
    if (process.env.GAME && !id.includes(process.env.GAME)) continue
    await page.goto(base + '#/' + id)
    await page.locator('.du-' + id).waitFor()
    await tap('Restart')
    for (let round=0; round<rounds; round++) {
      await verify(id)
      if (index >= 5) {
        await page.locator('.picture-hint').tap()
        await page.locator('.clue-example > *').first().waitFor()
        if (id !== 'splash-lab') await board.locator('.du-hand').first().waitFor()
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
