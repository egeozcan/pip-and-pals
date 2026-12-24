import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5187/'
const width = Number(process.env.WIDTH || 320)
const height = Number(process.env.HEIGHT || 800)
const rounds = Number(process.env.ROUNDS || 1)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', hasTouch: true })
const errors = []
page.on('pageerror', err => errors.push(err))
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
page.setDefaultTimeout(5000)

const board = page.locator('.em-stage')
const button = name => page.getByRole('button', { name, exact: true })
const tap = name => button(name).tap()
const enter = name => button(name).press('Enter')
const labels = (selector='button') => board.locator(selector).evaluateAll(nodes => nodes.map(n => n.ariaLabel))
const matching = async prefix => (await labels()).filter(n => n.startsWith(prefix))
const decode = () => page.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
async function shot(name) {
  if (!process.env.EMBER_SHOTS) return
  await mkdir('output/ember', { recursive: true })
  await page.locator('.em-scene').screenshot({ path: 'output/ember/' + name + '-' + width + '.png' })
}
async function verify(name) {
  await page.waitForFunction(() => !document.querySelector('.em-stage button:active'))
  await decode()
  const problems = await board.evaluate(el => {
    const rect = el.getBoundingClientRect()
    return [...el.querySelectorAll('button:enabled')].filter(button => {
      const box = button.getBoundingClientRect()
      return box.width < 44 || box.height < 44 || box.top < rect.top - 1 || box.bottom > rect.bottom + 1
        || box.left < rect.left - 1 || box.right > rect.right + 1
        || !button.contains(document.elementFromPoint(box.x + box.width/2, box.y + box.height/2))
    }).map(b => b.ariaLabel)
  })
  assert.deepEqual(problems, [], 'Cropped, tiny or obscured button in ' + name)
  await shot(name)
}

async function shells(r) {
  for (let step=0; step<3+r; step++) {
    const target = (await labels('.em-request'))[0].slice(5)
    const offers = await matching('Join ')
    const good = offers.filter(n => n.includes(target))
    assert.equal(good.length, 2)
    if (step === 0) {
      await tap(offers.find(n => !n.includes(target)))
      assert.deepEqual(await matching('Join '), offers)
      await enter(good[1])
      await tap('Undo shell')
      assert.deepEqual(await matching('Join '), offers)
    }
    const choice = good[step%2]
    const box = await button(choice).boundingBox()
    await button(choice).tap({ position: { x: box.width * (choice.endsWith(target) ? .24 : .76), y: box.height*.5 } })
    if (step === 1) await verify('necklace')
  }
}

async function pillows() {
  const initial = await matching('Bed ')
  const pair = async () => {
    const beds = await matching('Bed ')
    const first = beds.find(b => b.endsWith('awake'))
    const family = first.split(' ')[2]
    return [first, beds.find(b => b.endsWith('for '+family+' awake'))]
  }
  const [a,b] = await pair()
  await tap(a)
  await tap(a)
  assert.equal(await button(a).getAttribute('aria-pressed'),'false')
  await tap(a)
  await enter(b)
  await tap((await matching('Bed ')).find(b => b.endsWith('asleep')))
  await tap('Undo swap')
  assert.deepEqual(await matching('Bed '),initial)
  for (let i=0; i<initial.length; i++) {
    if ((await matching('Light ')).length) break
    const [first, second] = await pair()
    await tap(first)
    await tap(second)
  }
  await verify('ready-for-bed')
  await enter((await matching('Light '))[1])
}

async function picnic() {
  const tray = await matching('Tray ')
  assert.ok(await button('Spread blanket').isDisabled())
  const cells = () => matching('Space ')
  const place = async () => tap((await cells()).find(n => n.includes(' place ')))
  const packed = async () => (await cells()).filter(n => n.includes(' lift ')).length
  await tap((await cells()).at(-1))
  assert.equal(await packed(),0)
  await place()
  assert.equal(await packed(),2)
  await tap((await cells()).find(n=>n.includes(' lift ')))
  assert.equal(await packed(),0)
  await tap('Undo packing')
  assert.equal(await packed(),2)
  await tap('Undo packing')
  await tap(tray[2])
  await enter(tray[2])
  await place()
  assert.equal(await packed(),3)
  await tap(tray[0])
  while (await packed() < (await cells()).length-1) await place()
  await tap(tray[1])
  assert.equal((await cells()).filter(n=>n.includes(' place ')).length,0)
  await verify('one-slot')
  await tap(tray[0])
  await place()
  await enter('Spread blanket')
}

async function kite() {
  const sky = button('Draw ribbon')
  assert.ok(await button('Fly kite').isDisabled())
  await sky.tap()
  await tap('Undo ribbon')
  assert.equal(await board.locator('.em-ribbon').count(),0)
  await sky.press('ArrowDown')
  await sky.press('Enter')
  await tap('Ribbon 2')
  const box = await sky.boundingBox()
  await page.mouse.move(box.x+50,box.y+box.height-45)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width-55,box.y+box.height-60,{ steps:16 })
  await page.mouse.up()
  await tap('Ribbon 3')
  await sky.tap({ position:{x:box.width-55,y:box.height-60} })
  assert.equal(await board.locator('.em-ribbon').count(),3)
  await tap('Fly kite')
  await tap('Back to kite')
  assert.equal(await board.locator('.em-ribbon').count(),3)
  await enter('Fly kite')
  const pilots = await matching('Invite ')
  await tap(pilots[0])
  await tap((await matching('On board '))[0])
  await tap('Back to kite')
  await tap(pilots[2])
  await verify('first-pilot')
  await tap(pilots[1])
}

async function sand() {
  assert.ok(await button('Bring wave').isDisabled())
  await tap('Plot 1 empty')
  await tap('Fill bucket 1')
  await tap('Plot 1 empty')
  await tap('Undo castle')
  for (let i=1;i<=3;i++) {
    await tap('Fill bucket '+i)
    await tap('Plot '+i+' empty')
  }
  assert.ok(await button('Bring wave').isDisabled())
  await tap('Build towers')
  await tap('Fill bucket 2')
  await tap('Plot 1 tower 1')
  const crowns = await matching('Decorate ')
  for (const [i,plot] of (await matching('Plot ')).entries()) {
    await tap(crowns[i])
    await enter(plot)
  }
  await verify('three-towers')
  await tap('Bring wave')
}

async function stitch() {
  const loops = await matching('Loop ')
  await tap(loops.find(n=>n.endsWith('waiting')))
  await tap(loops.find(n=>n.endsWith('sewn')))
  assert.deepEqual(await matching('Loop '),loops)
  await tap(loops.find(n=>n.endsWith('open')))
  await tap('Undo stitch')
  for(let i=1;i<loops.length;i++) {
    await tap('Spool '+(1+i%3))
    const open = (await matching('Loop ')).filter(n=>n.endsWith('open'))
    await tap(i%2 ? open[0] : open.at(-1))
  }
  assert.ok(await button('Hug toy').isDisabled())
  assert.equal(await board.locator('.em-seam').count(),loops.length)
  await tap('Add stuffing')
  await tap('Undo stitch')
  await tap('Add stuffing')
  await tap('Add stuffing')
  await verify('stuffed')
  await enter('Hug toy')
}

async function chomp(r) {
  for (let i=0;i<3;i++) {
    await verify('fruit-'+i)
    const total = (await matching('Give gator ')).length+1
    const chomp = async () => tap((await matching('Chomp '))[0])
    await chomp()
    assert.equal(await board.locator('.em-wagon').count(),i)
    await tap('Turtle keeps one')
    const original = Number((await matching('Chomp '))[0].at(-1))
    await tap('Give gator '+(total-1))
    await tap('Give gator '+original)
    const wanted = total>=5 && (r+i)%2===1 ? total-1 : Math.floor(total/2)+1
    await tap('Give gator '+wanted)
    await enter('Chomp '+wanted)
    assert.equal(await board.locator('.em-wagon').count(),i+1)
    assert.ok((await labels('.em-wagon'))[i].startsWith('Car with '+wanted))
  }
}

async function lift(r) {
  const level = async () => Number((await labels('.em-elevator'))[0].at(-1))
  const floors = (await labels('.em-room')).length
  const start = await level()
  await tap(start===1?'Down 1':'Up 1')
  await tap('Open doors')
  assert.equal(await level(),start)
  for(let i=0;i<3;i++) {
    if(i>0) {
      await verify('balcony')
      const queue=await matching('Board ')
      assert.equal(queue.length,3-i)
      await tap(queue.at(-1))
    }
    const target = Number((await labels('.em-wanted'))[0].at(-1))
    if (r===2 && i===0) {
      await tap('Up 2')
      assert.equal(await level(),start+2)
      await tap('Down 2')
    }
    while(await level()!==target) {
      const key = await level()<target ? 'ArrowUp':'ArrowDown'
      await button('Open doors').press(key)
      assert.ok(await level()>=1 && await level()<=floors)
    }
    await enter('Open doors')
  }
}

async function magnet() {
  const samples = await matching('Test ')
  const idle=()=>board.locator('[aria-disabled="true"]').first().waitFor({state:'detached'})
  for(const i of [1,3,2,0]) {
    const name=samples[i]
    await tap(name)
    await idle()
    const result=name+(/iron|steel/.test(name)?' sticks':' stays')
    assert.ok(await button(result).isVisible())
    const before = await labels('.em-blueprint')
    await tap('Try again')
    await idle()
    assert.deepEqual(await labels('.em-blueprint'),before)
    await verify('result-'+i)
  }
  await enter('Assemble toy')
  await verify('assembled')
  await tap('Fly left')
}

async function seasons() {
  await tap('Turn to winter')
  await tap('Turn to summer')
  await tap('Shake summer tree')
  await tap('Turn to spring')
  assert.equal(await board.locator('.em-charm').count(),0)
  for (const name of ['winter','summer','spring','autumn']) {
    await tap('Turn to '+name)
    await enter('Shake '+name+' tree')
    if(name==='summer') {
      const toppers=await matching('Top with ')
      await tap(toppers[0])
      await tap(toppers[1])
      await tap('Shake summer tree')
      assert.equal(await button(toppers[1]).getAttribute('aria-pressed'),'true')
    }
    await verify(name)
  }
  await tap('Turn to winter')
  assert.equal(await board.locator('.em-charm').count(),4)
  await enter('Make wreath')
}

const games = { 'shell-chain': shells, 'pillow-pairs': pillows, 'picnic-pack': picnic,
  'kite-club': kite, 'sand-palace': sand, 'stitch-pals': stitch, 'chomp-pond': chomp,
  'happy-lift': lift, 'magnet-bay': magnet, 'season-spin': seasons }
try {
  for (const [id,solve] of Object.entries(games)) {
    await page.goto(base+'#/'+id)
    await board.waitFor()
    await tap('Restart')
    for(let i=0;i<rounds;i++) {
      await verify(id)
      const initial=await labels()
      if (await page.locator('.picture-hint').count()) {
        await page.locator('.picture-hint').tap()
        await board.locator('.em-hand').first().waitFor()
      }
      await solve(i%3)
      await button('Next round').waitFor()
      await decode()
      await shot(id+'-won')
      console.log('Passed '+id+' at '+width+'px, round '+(i+1))
      if(i===rounds-1) {
        await tap('Play again')
        assert.deepEqual(await labels(),initial,'Replay changed initial challenge')
      } else await tap('Next round')
    }
  }
  assert.deepEqual(errors,[])
} catch (error) {
  console.error(page.url(),await labels())
  await shot('error')
  throw error
} finally {
  await browser.close()
}
