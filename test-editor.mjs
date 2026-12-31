// Use an isolated project copy. These checks never write to the real album collection.
import { strict as assert } from 'node:assert'
import sharp from 'sharp'
import { mkdirSync, readdirSync, cpSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

export async function testEditor(browser) {
  const temp = mkdtempSync(resolve(tmpdir(), 'parks-editor-'))
  const url = 'http://127.0.0.1:17316'
  for (const file of ['dev.mjs', 'build.mjs', 'src'])
    cpSync(file, resolve(temp, file), { recursive: true })
  symlinkSync(resolve('node_modules'), resolve(temp, 'node_modules'), 'dir')
  const server = spawn(process.execPath, ['dev.mjs'], {
    cwd: temp,
    env: { ...process.env, PORT: '17316' },
  })
  try {
    await new Promise((ok, fail) => {
      server.on('exit', () => fail(Error('Test server stopped')))
      server.stdout.on('data', b => { if (b.toString().includes(url)) ok() })
    })
    const page = await browser.newPage({viewport: { width:390, height:844 }})
    page.setDefaultTimeout(5000)
    await page.goto(url+'/#/chiricahua')
    const assertVisits = async (count) => {
      assert.equal(await page.locator('.pin.visited').count(), count)
      assert.equal(await page.locator('#atlas .count strong').textContent(), String(count))
    }
    await assertVisits(0)
    await page.click('#editPark')
    const link = 'https://photos.app.goo.gl/testAlbumExample'
    await page.fill('#shared', 'https://example.org/album')
    await page.click('#saveGallery')
    await page.waitForSelector('#status:not(:empty)')
    await page.fill('#shared', link)
    await page.fill('#visitMonth', '2022-10')
    await page.click('#saveGallery')
    await page.waitForSelector('.albumLink')
    assert.equal(await page.getAttribute('.albumLink', 'href'), link)
    await assertVisits(0)
    assert.match(await page.innerText('#album .count'), /Not yet visited/)
    assert.ok(!(await page.innerText('#park-data')).includes('2022-10'))
    await page.click('#editPark')
    assert.equal(await page.inputValue('#visitMonth'), '2022-10')
    if(process.env.PREVIEW)await page.screenshot({path:'/tmp/park-editor.png'})
    const fixture = { name: 'test.png', mimeType:'image/png', buffer:await page.screenshot() }
    const second = { ...fixture, name:'second.png', buffer:await page.screenshot({clip:{x:0,y:0,width:220,height:180}}) }
    await page.setInputFiles('#picks', [fixture, fixture, second])
    await page.click('#saveGallery')
    await page.waitForSelector('.photos img')
    assert.equal(await page.locator('.photos img').count(), 2)
    assert.match(await page.innerText('#album .count'), /Visited October 2022/)
    assert.match(await page.getAttribute('.pin.visited', 'aria-label'), /Visited October 2022/)
    await page.locator('.photos button').first().click()
    await page.locator('#viewer img').evaluate(img=>img.decode())
    await page.keyboard.press('Escape')
    await page.click('#back')
    await page.waitForSelector('.pin.visited[href="#/chiricahua"]')
    await assertVisits(1)
    await page.click('.pin.visited')
    await page.click('#editPark')
    await page.fill('#visitMonth', '')
    await Promise.all([page.waitForEvent('load'), page.click('#saveGallery')])
    await page.waitForSelector('#album .photos')
    assert.match(await page.innerText('#album .count'), /· Visited$/)
    assert.equal((await page.request.post(url+'/edit/arches',{data:{}})).status(),403)
    // Test manual folder import, EXIF stripping, duplicate detection and removal.
    mkdirSync(resolve(temp,'photos/yosemite'),{recursive:true})
    const input=resolve(temp, 'photos/yosemite/01.jpg')
    await sharp({ create: { width:2400, height:1200, channels:3, background:'#eedd66' } })
      .withMetadata().jpeg().toFile(input)
    await page.goto(url+'/?refresh#/yosemite')
    await page.waitForSelector('.photos img')
    await assertVisits(2)
    const generated=resolve(temp,'dist/photos/yosemite')
    const outputs = readdirSync(generated)
    assert.equal(outputs.length,2)
    for (const file of outputs) {
      const meta=await sharp(resolve(generated,file)).metadata()
      assert.equal(meta.width, file.includes('thumb') ? 720 : 2048)
      assert.equal(meta.exif,undefined)
    }
    assert.ok((await sharp(input).metadata()).exif)
    rmSync(input)
    await page.reload()
    await page.waitForSelector('.postcard')
    assert.equal(readdirSync(generated).length,0)
    await assertVisits(1)
    // Check removal even when an album link is present.
    const dir = resolve(temp,'photos/chiricahua')
    const items = readdirSync(dir)
    assert.equal(items.length,3)
    for (const item of items) rmSync(resolve(dir,item))
    await page.reload()
    await page.waitForSelector('.postcard')
    await assertVisits(0)
    assert.equal(await page.locator('.pin.visited[href="#/chiricahua"]').count(),0)
    await page.close()
    console.log('Album link, file selection, manual drops, resizing, metadata removal and refresh passed.')
  } finally {
    if (server.exitCode === null) {
      const exited = once(server, 'exit')
      server.kill()
      await exited
    }
    rmSync(temp, { recursive:true, force:true })
  }
}
