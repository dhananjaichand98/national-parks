import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
} from 'node:fs'
import { preparePhotos } from './src/photos.mjs'
import { readAlbums, readVisits } from './src/albums.mjs'
import { parks } from './src/parks.mjs'
import { shapePaths, locate } from './src/geography.mjs'
import { headerTree, headerSummit, illustration } from './src/art.mjs'

const folder = 'dist'
for (const path of [folder, folder + '/fonts']) mkdirSync(path, { recursive: true })
const save = (file, data) => writeFileSync(folder + '/' + file, data)
const copy = (file, name = file) => copyFileSync(file, folder + '/' + name)
for (const [font, w] of [
  ['caveat', 700],
  ['patrick-hand', 400],
]) {
  const dir = 'node_modules/@fontsource/' + font + '/'
  copy(dir + 'files/' + font + '-latin-' + w + '-normal.woff2', 'fonts/' + font + '.woff2')
  copy(dir + 'LICENSE', 'fonts/' + font + '-license.txt')
}
copy('node_modules/us-atlas/LICENSE', 'atlas-license.txt')
for (const file of ['style.css', 'app.js', 'trail.svg', 'lens.svg']) copy('src/' + file, file)
const albums = readAlbums()
const visits = readVisits()
const dateFormat = new Intl.DateTimeFormat('en-US', {month: 'long', year: 'numeric', timeZone: 'UTC'})
if (new Set(parks.map((p) => p.id)).size !== parks.length)
  throw Error('Check park count or duplicate slugs')
export const data = []
for (const p of parks.map(locate)) {
  const photos = await preparePhotos(p.id, folder)
  const album = albums[p.id] || ''
  // Only successfully processed local pictures count. A shared link is optional.
  const visited = photos.length > 0
  const visitMonth = visited ? visits[p.id] || '' : ''
  const status = visitMonth ? 'Visited ' + dateFormat.format(new Date(visitMonth + '-01T00:00:00Z'))
    : visited ? 'Visited' : 'Not yet visited'
  data.push({ ...p, visited, visitMonth, status, photos, album })
}
const trees = '<g stroke-linecap="round" stroke-linejoin="round">' + headerTree + '</g>'
save('trees.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 56">${trees}</svg>`)
const parts = {
  portfolio: process.env.PARKS_PORTFOLIO === '1'
    ? '<a class="portfolio" href="/">← Portfolio</a>'
    : '',
  symbols:
    `<g id="summit">${headerSummit}</g><g id="trees">${trees}</g>` +
    data.map((p) => `<g id="art-${p.id}">${illustration(p.id)}</g>`).join(''),
  map: shapePaths()
    .map(
      ({ land, states, name }) =>
        `<path class="country" data-region="${name}" d="${land}"/>${states ? `<path class="states" d="${states}"/>` : ''}`,
    )
    .join(''),
  count: data.length,
  total: data.filter((p) => p.visited).length,
  pins: data
    .map(
      (p) =>
        `<a class="pin ${p.visited ? 'visited' : ''}" href="#/${p.id}" aria-label="${p.name}, ${p.state}, ${p.status}" ><svg aria-hidden="true" viewBox="0 0 64 56"><use href="#art-${p.id}"/></svg></a>`,
    )
    .join('\n'),
  data: JSON.stringify(data).replaceAll('<', '\\u003c'),
}
save(
  'index.html',
  readFileSync('src/template.html', 'utf8').replace(/<!--(\w+)-->/g, (_, key) => parts[key]),
)
console.log('Built ' + data.length + ' parks, ' + parts.total + ' visited.')
