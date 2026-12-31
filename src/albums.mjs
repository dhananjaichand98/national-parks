import { existsSync, readFileSync } from 'node:fs'

export function visitMonth(value) {
  if (value === '') return ''
  if (typeof value !== 'string' || !/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value))
    throw Error('Choose a month and year or leave the visit blank.')
  return value
}

export function readVisits() {
  const dates = existsSync('visits.json') ? JSON.parse(readFileSync('visits.json', 'utf8')) : {}
  return Object.fromEntries(Object.entries(dates).map(([id, month]) => [id, visitMonth(month)]))
}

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
