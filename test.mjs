import { mkdirSync } from 'node:fs'
import { parks } from './src/parks.mjs'
import { illustration } from './src/art.mjs'
import { testEditor } from './test-editor.mjs'
import { strict as assert } from 'node:assert'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import './build.mjs'

assert.equal(new Set(parks.map(p=>illustration(p.id))).size, 65)
const url = pathToFileURL(process.cwd() + '/dist/index.html').href
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const errors = []
async function screen(width, height, touch = false) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
  })
  page.setDefaultTimeout(4000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('requestfailed', (r) => errors.push(r.url()))
  const photoRequests=[]
  page.on('request', req => {
    if(req.url().includes('/photos/')) photoRequests.push(req.url())
  })
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  const pins = page.locator('.pin')
  assert.equal(await pins.count(), 65)
  const stats = await page.evaluate(() =>
    JSON.parse(document.querySelector('#park-data').textContent),
  )
  assert.deepEqual(photoRequests, [], 'Loading the map should not request any photos')
  assert.ok(stats.every(p=>p.visited === (p.photos.length > 0)))
  assert.equal(await page.locator('.pin.visited').count(), stats.filter((p) => p.photos.length).length)
  const covered = await pins.evaluateAll((nodes) =>
    nodes
      .filter((a) => {
        const r = a.getBoundingClientRect()
        return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('a') !== a
      })
      .map((a) => a.hash),
  )
  assert.deepEqual(covered, [], width + 'px: obstructed pins ' + covered)
  const collisions=await page.evaluate(() => {
    const overlap=[]
    for(const z of [1,1.1,1.25,1.5,2,2.75,3.5,4.5,maxZoom()]) {
      move(z,0,0,false)
      const boxes=pins.map(pin=>pin.getBoundingClientRect())
      boxes.forEach((a,i)=>{
        for(let j=0;j<i;j++) {
          const b=boxes[j]
          if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>.25 &&
             Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.25)
            overlap.push([z,parks[i].id,parks[j].id])
        }
      })
    }
    resetMap(false)
    return overlap
  })
  assert.deepEqual(collisions,[])
  return page
}
try {
  if (process.env.PREVIEW) mkdirSync('previews', {recursive:true})
  const page = await screen(1440, 900)
  if (process.env.PREVIEW) await page.screenshot({path:'previews/map-preview.jpg', quality: 90})
  const slider = page.locator('#zoom')
  const bounds = await slider.boundingBox()
  await page.mouse.move(bounds.x + bounds.width/2, bounds.y + bounds.height - 8)
  await page.mouse.down()
  await page.mouse.move(bounds.x + bounds.width/2, bounds.y + 28, {steps: 6})
  await page.mouse.up()
  assert.ok(Number(await slider.inputValue()) > 300)
  await page.keyboard.press('Home')
  assert.equal(await slider.inputValue(), '100')
  const redwood = page.locator('.pin[href="#/redwood"]')
  await redwood.hover()
  await page.waitForTimeout(340)
  assert.match(await page.locator('#tooltip').innerText(), /Redwood/)
  assert.ok(
    (await redwood.locator('svg').boundingBox()).width > (await redwood.boundingBox()).width * 1.5,
  )
  if (process.env.PREVIEW) await page.screenshot({ path: 'previews/hover-preview.png' })
  await redwood.click()
  assert.equal(await page.locator('#editPark').count(), 0)
  assert.match(await page.locator('#album h1').innerText(), /Redwood National Park/)
  if (process.env.PREVIEW) await page.screenshot({ path: 'previews/album-preview.png' })
  await page.locator('#back').click()
  await page.locator('#atlas').waitFor({ state: 'visible' })
  await page.locator('#indexButton').click()
  await page.locator('#search').fill('Haleakala')
  assert.equal(await page.locator('#results a').count(), 1)
  await page.keyboard.press('Enter')
  await page.locator('#album').waitFor({ state: 'visible' })
  assert.match(await page.title(), /Haleakalā/)
  await page.goBack()
  await page.locator('#plus').click()
  await page.waitForTimeout(410)
  assert.ok(await page.locator('#reset').isEnabled())
  await page.mouse.move(700, 320)
  await page.mouse.down()
  await page.mouse.move(970, 330, { steps: 8 })
  await page.mouse.up()
  if (process.env.PREVIEW) await page.screenshot({ path: 'previews/zoom-preview.png' })
  await page.locator('#reset').click()
  await page.waitForTimeout(410)
  assert.ok(await page.locator('#minus').isDisabled())
  // Exercise photo navigation with two local fixtures only in the test tab.
  await page.evaluate(() => {
    parks.find((p) => p.id === 'redwood').photos = ['./trees.svg', './trees.svg?2']
    location.hash = '#/redwood'
  })
  await page.locator('.photos button').first().click()
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.locator('#viewer figcaption').innerText(), '2 / 2')
  await page.keyboard.press('Escape')
  await page.locator('#viewer').waitFor({ state: 'hidden' })
  for (const [width, height] of [
    [1280, 720],
    [1024, 768],
    [844, 390],
    [768, 1024],
    [375, 667],
    [390, 844],
    [320, 568],
  ]) {
    const small = await screen(width, height, true)
    if (width === 390) {
      const session=await small.context().newCDPSession(small)
      const touch = (type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
      await touch('touchStart',[{x:125,y:410},{x:225,y:410}])
      await touch('touchMove',[{x:65,y:410},{x:295,y:410}])
      await touch('touchEnd',[])
      await small.waitForTimeout(150)
      assert.ok(Number(await small.locator('#zoom').inputValue())>150)
      await small.locator('#reset').tap()
      await small.waitForTimeout(400)
    }
    await small.locator('.pin[href="#/channel-islands"]').tap()
    await small.locator('#album').waitFor({ state: 'visible' })
    assert.match(await small.title(), /Channel Islands/)
    await small.locator('#back').tap()
    await small.locator('#atlas').waitFor({ state: 'visible' })
    await small.locator('#zoom').tap()
    assert.ok(Number(await small.locator('#zoom').inputValue()) > 100)
    await small.close()
  }
  await testEditor(browser)
  assert.deepEqual(errors, [])
  console.log(
    'All pins reachable at 8 sizes. Hover, taps, pinch, slider, browser history, search and photo viewer passed.',
  )
} finally {
  await browser.close()
}
