// Loopback-only authoring server. No editing code or write endpoints ship in dist.
import {createServer} from 'node:http'
import {readFile, mkdir, writeFile, rename} from 'node:fs/promises'
import {realpathSync} from 'node:fs'
import {extname, resolve, sep} from 'node:path'
import {randomUUID} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {galleryVersion} from './src/photos.mjs'
import {parks} from './src/parks.mjs'
import {readAlbums, readVisits, sharedLink, visitMonth} from './src/albums.mjs'

let lastGallery
function build() {
  execFileSync(process.execPath, ['build.mjs'], {stdio:'inherit'})
  lastGallery = galleryVersion()
}
const port = Number(process.env.PORT || 5173)
const types = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css', '.svg':'image/svg+xml', '.woff2':'font/woff2',
  '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.avif':'image/avif',
  '.png':'image/png', '.txt':'text/plain'
}
let writing=false
async function saveSettings(name, settings) {
  const tmp=name+'.'+randomUUID()+'.tmp'
  await writeFile(tmp, JSON.stringify(settings,null,2)+'\n',{flag:'wx'})
  await rename(tmp,name+'.json')
}
async function save(req,id) {
  const chunks=[]
  let size=0
  for await (const chunk of req) {
    size+=chunk.length
    if(size>32*1024*1024)throw Error('Choose fewer photos for this batch.')
    chunks.push(chunk)
  }
  const {link,photos,visitMonth:month}=JSON.parse(Buffer.concat(chunks).toString())
  const visits=readVisits()
  if(month!==undefined) {
    if(visitMonth(month)) visits[id]=month
    else delete visits[id]
  }
  const url=sharedLink(link)
  const images=photos.map(data=>{
    const bytes=Buffer.from(data,'base64')
    if(bytes.length<20 || bytes.readUInt16BE(0)!==0xffd8 || bytes.readUInt16BE(bytes.length-2)!==0xffd9)
      throw Error('Invalid photo.')
    return bytes
  })
  const links=readAlbums()
  if (url) links[id]=url
  else delete links[id]
  if(images.length) {
    const dir='photos/'+id
    await mkdir(dir,{recursive:true})
    if(realpathSync(dir)!==resolve(dir)) throw Error('Use a local photo folder.')
    const batch=Date.now()+'-'+randomUUID()
    for (const [i, image] of images.entries()) {
      await writeFile(dir+'/'+batch+'-'+String(i).padStart(3,'0')+'.jpg',image,{flag:'wx'})
    }
  }
  await saveSettings('albums',links)
  if(month!==undefined) await saveSettings('visits',visits)
  build()
}
const app=createServer(async (req,res)=>{
  const host=req.headers.host
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('X-Frame-Options','DENY')
  const fail=(code,msg='')=>{res.writeHead(code);res.end(msg)}
  if(!['127.0.0.1:'+port,'localhost:'+port].includes(host)) return fail(403)
  try{
    const path=decodeURIComponent(new URL(req.url,'http://'+host).pathname)
    if(req.method==='POST') {
      if(req.headers.origin!=='http://'+host || req.headers['content-type']!=='application/json' ||
         req.headers['x-park-editor']!=='1') return fail(403)
      const park=parks.find(p=>path==='/edit/'+p.id)
      if(!park) return fail(404)
      if(writing)return fail(409,'A save is in progress. Please try again.')
      writing=true
      try {
        await save(req,park.id)
        res.writeHead(204)
        res.end()
      } catch(e) {
        console.error('Failed to save gallery for '+park.id)
        fail(400,e.message.startsWith('Choose fewer')?e.message:'Check your photos and Google Photos sharing link.')
      } finally {writing=false}
      return
    }
    if(!['GET','HEAD'].includes(req.method))return fail(405)
    const editor=path==='/editor.js'
    const file=editor?'src/editor.js':resolve('dist',path==='/'?'index.html':'.'+path)
    if(!editor&&!realpathSync(file).startsWith(resolve('dist')+sep))return fail(404)
    const type=types[extname(file).toLowerCase()]
    if(!type)return fail(404)
    if(file===resolve('dist/index.html') && !writing && galleryVersion()!==lastGallery) build()
    let body=await readFile(file)
    // Let the local editor remember a month even before a park has publishable photos.
    if(editor)body='const localVisitMonths = '+JSON.stringify(readVisits())+';\n'+body
    if(file===resolve('dist/index.html'))body=body.toString().replace('<script defer src="./app.js">',
      '<script defer src="./editor.js"></script><script defer src="./app.js">')
    res.writeHead(200,{'Content-Type':type})
    res.end(req.method==='HEAD'?undefined:body)
  }catch{fail(404)}
})
build()
app.listen(port,'127.0.0.1',()=>console.log('Local map and photo editor at http://127.0.0.1:'+port))
