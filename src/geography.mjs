import { geoAlbers, geoConicEqualArea, geoMercator, geoPath } from 'd3-geo'
import { feature, mesh, merge } from 'topojson-client'
import { readFileSync } from 'node:fs'
const atlas = JSON.parse(readFileSync('node_modules/us-atlas/states-10m.json'))
const states = atlas.objects.states.geometries
const state = (id) =>
  feature(
    atlas,
    states.find((g) => g.id === id),
  )
const union = states.filter((g) => +g.id < 60 && !['02', '15'].includes(g.id))
const mainland = merge(atlas, union)
const borders = mesh(atlas, atlas.objects.states, (a, b) => a !== b && union.includes(a))
const regions = [
  [
    'main',
    mainland,
    geoAlbers(),
    [
      [110, 26],
      [1190, 693],
    ],
  ],
  [
    'Alaska',
    state('02'),
    geoConicEqualArea().rotate([154, 0]).center([-2, 58.5]).parallels([55, 65]),
    [
      [8, 469],
      [320, 683],
    ],
  ],
  [
    'Hawaii',
    state('15'),
    geoMercator(),
    [
      [296, 548],
      [418, 643],
    ],
  ],
  [
    'American Samoa',
    state('60'),
    geoMercator(),
    [
      [435, 619],
      [500, 669],
    ],
  ],
  [
    'U.S. Virgin Islands',
    state('78'),
    geoMercator(),
    [
      [1129, 551],
      [1209, 626],
    ],
  ],
]
// Show only the main island groups so distant uninhabited islets don't
// compress the insets at this scale.
for (const [region, shape, projection, extent] of regions) {
  if (region === 'Hawaii')
    shape.geometry.coordinates = shape.geometry.coordinates.filter((p) => p[0][0][0] > -161)
  if (region === 'American Samoa')
    shape.geometry.coordinates = shape.geometry.coordinates.filter((p) => p[0][0][1] > -14.6)
  projection.fitExtent(extent, shape)
}
export function locate(park) {
  const [, , project] = regions.find((r) => r[0] === park.state) ?? regions[0]
  const [x, y] = project([park.lon, park.lat])
  return { ...park, x, y }
}
export const shapePaths = () =>
  regions.map(([name, shape, projection]) => {
    const path = geoPath(projection).digits(1)
    return { name, land: path(shape), states: name === 'main' ? path(borders) : '' }
  })
