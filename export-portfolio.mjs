// Optional local handoff. Only distribute the files referenced by this build.
// Do not copy the authoring server, local JPEGs or project configuration.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const destination = process.argv[2]
if (!destination) throw Error('Provide a portfolio checkout, e.g. npm run export:portfolio -- ~/src/portfolio-website')
const root = resolve(destination)
const target = join(root, 'public/national-parks')
if (!existsSync(join(root, 'app/photography/page.js'))) throw Error('Could not find the portfolio Photography page.')
const previous = join(target, 'index.html')
if (existsSync(previous) && !readFileSync(previous, 'utf8').includes('id="park-data"'))
  throw Error('Another page already uses /national-parks/.')

process.env.PARKS_PORTFOLIO = '1'
const { data } = await import('./build.mjs')
if (existsSync(previous) && !data.some(park => park.visited) &&
    readFileSync(previous, 'utf8').includes('"visited":true') && !process.argv.includes('--allow-empty'))
  throw Error('This export would clear all published galleries. Restore your photos or pass --allow-empty.')
const files = new Set(['index.html', 'app.js', 'style.css', 'lens.svg', 'trail.svg', 'trees.svg', 'atlas-license.txt'])
for (const font of ['caveat', 'patrick-hand']) {
  files.add('fonts/'+font+'.woff2')
  files.add('fonts/'+font+'-license.txt')
}
for (const park of data) {
  for (const src of park.photos) {
    files.add(src.slice(2))
    files.add(src.slice(2).replace(/\.webp$/, '-thumb.webp'))
  }
}
for (const relative of files) {
  const to = join(target, relative)
  mkdirSync(dirname(to), {recursive:true})
  copyFileSync(join('dist', relative), to)
}
// Drop only obsolete generated WebP derivatives so removed photos don't linger.
for (const park of data) {
  const relative = 'photos/'+park.id
  const folder = join(target, relative)
  if (!existsSync(folder)) continue
  for (const name of readdirSync(folder)) {
    if (/^[a-f0-9]{24}(-thumb)?\.webp$/.test(name) && !files.has(relative+'/'+name))
      rmSync(join(folder, name))
  }
}
console.log('Local portfolio export ready at '+target+'. No commit or upload performed.')
