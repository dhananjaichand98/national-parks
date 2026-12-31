import { existsSync, readFileSync } from 'node:fs'

export function sharedLink(value) {
  if (typeof value !== 'string' || value.length > 2048) throw Error('Invalid album link')
  if (!value.trim()) return ''
  const link = new URL(value.trim())
  if (link.protocol !== 'https:' || link.username || link.password || link.port)
    throw Error('Invalid Google Photos URL')
  if ((link.hostname === 'photos.app.goo.gl' && /^\/[\w-]+\/?$/.test(link.pathname)) ||
      (link.hostname === 'photos.google.com' && /^\/share\/[\w-]+\/?$/.test(link.pathname)))
    return link.href
  throw Error('Use a Google Photos sharing link')
}

export function readAlbums() {
  const links = existsSync('albums.json') ? JSON.parse(readFileSync('albums.json','utf8')) : {}
  return Object.fromEntries(Object.entries(links).map(([id, value]) => [id, sharedLink(value)]))
}
