import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import sharp from 'sharp'
import { parks } from './parks.mjs'

function photoFiles(id) {
  const folder = join('photos', id)
  if (!existsSync(folder)) return []
  return readdirSync(folder, { withFileTypes: true })
    .filter(f => f.isFile() && /^[^.].*\.(jpe?g|png|webp|avif|heic|heif)$/i.test(f.name))
    .map(f => join(folder, f.name))
    .sort((a,b) => a.localeCompare(b, 'en', {numeric:true}))
}

// Only scan file metadata when the local preview is opened or reloaded.
export function galleryVersion() {
  return JSON.stringify(parks.flatMap(p => photoFiles(p.id)).map(file => {
    const {size, mtimeMs} = statSync(file)
    return [file, size, mtimeMs]
  }))
}

// macOS can decode iPhone HEIC even when the bundled libvips lacks HEVC.
function decode(file, bytes) {
  if (process.platform !== 'darwin' || !/\.hei[cf]$/i.test(file)) return bytes
  const work = mkdtempSync(join(tmpdir(), 'park-heic-'))
  try {
    const output = join(work, 'decoded.png')
    execFileSync('/usr/bin/sips', ['-s','format','png',resolve(file),'--out',output], {stdio:'pipe'})
    return readFileSync(output)
  } finally {
    rmSync(work, {recursive:true,force:true})
  }
}

// Keep source images intact. Publish only resized, metadata-free WebP copies
// with opaque filenames. Reuse unchanged copies on subsequent builds.
export async function preparePhotos(id, output) {
  const dir = join(output,'photos',id)
  const files = photoFiles(id)
  if (files.length) mkdirSync(dir, {recursive:true})
  const keep = new Set()
  const photos = []
  for (const file of files) {
    const bytes = readFileSync(file)
    const key = createHash('sha256').update(bytes).digest('hex').slice(0,24)
    const full = key+'.webp', thumb = key+'-thumb.webp'
    if (keep.has(full)) continue
    try {
      if (!existsSync(join(dir,full)) || !existsSync(join(dir,thumb))) {
        const image = sharp(decode(file,bytes)).rotate()
        for (const [name, max, quality] of [[full,2048,86],[thumb,720,79]]) {
          await image.clone().resize(max, max, {fit:'inside',withoutEnlargement:true})
            .webp({quality}).toFile(join(dir,name))
        }
      }
      photos.push('./photos/'+id+'/'+full)
      keep.add(full)
      keep.add(thumb)
    } catch {
      console.warn('Could not read '+file+'. Try exporting a JPEG copy.')
    }
  }
  if (existsSync(dir)) {
    for (const item of readdirSync(dir,{withFileTypes:true})) {
      if (item.isFile() && !keep.has(item.name)) rmSync(join(dir,item.name))
    }
  }
  return photos
}
