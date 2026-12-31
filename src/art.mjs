// Small pen and wash illustrations. Symbols share ink, trees, waves and rocks,
// but the vignettes are composed individually for each location.
const ink = '#283c30',
  white = '#fffdf1',
  pine = '#338556',
  moss = '#779944',
  dark = '#175640',
  sky = '#87b8cd',
  blue = '#34a5b5',
  sea = '#23799b',
  clay = '#d97139',
  rust = '#a84624',
  sand = '#efb455',
  sun = '#ffbc32',
  stone = '#9a9e9c',
  slate = '#627988',
  light = '#dce2d9'
const path = (d, fill = 'none', w = 1.8, stroke = ink) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const line = (d, w = 1.25, c = ink) => path(d, 'none', w, c)
const wash = (d, c) => path(d, c, 0, 'none')
const circle = (x, y, r, c, w = 1.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ink}" stroke-width="${w}"/>`
const place = (drawing, x = 0, y = 0, s = 1, sy = s) =>
  `<g transform="translate(${x} ${y}) scale(${s} ${sy})">${drawing}</g>`
const rays = (x, y, r = 8) =>
  circle(x, y, r, sun, 1.35) +
  Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4,
      at = (t) => [Math.round(x + t * Math.cos(a)), Math.round(y + t * Math.sin(a))]
    return line('M' + at(r + 3) + 'L' + at(r + 5 + (i % 2)), 1.4)
  }).join('')
const birds = (x, y, s = 1) =>
  place(line('M0 2q4-1 6 3 1-4 6-5M13 7q3-1 5 2 1-3 4-4', 1.8), x, y, s)
const ground = line('M5 47q22-2 48 0m3 0h4M18 50l13-.5m5 1 6-.2', 1.7)
const water =
  path('M3 42q12-6 29-4t29 4l-8 4 2 2-19 2-21-1 2-3Z', blue, 1.4) +
  line('M10 44h12m7 2 15-1m4-2h7m-40 9 10-1m10 2h12', 1.45, sea) +
  line('M18 47h9m11-5h7', 1.7, white)
const grass =
  path('M4 46q14-8 26-6t29 6q-27 3-55 0Z', moss, 1.6) +
  line('M14 45l-3-4m4 4v-5m2 4 3-3m28 4 2-4m1 4 4-2M21 50h19')
function fir(x, y, s = 1, c = pine) {
  const tree =
    path('M-2 0l1-19h3L2 0Z', '#925532', 1.6) +
    path(
      'M0-46L-6-33l3-1-6 10 4-1-6 10 5-1-7 10 9-2 3 1 4-2 9 2-6-10 4 1-6-10 4 1-5-9 3 1Z',
      c,
      1.9,
    ) +
    wash('M0-42l1 13-3 1 3 2-1 8-5 2 5 1-1 6 5-2 5 2-6-10 3 1-4-10 3 1Z', dark) +
    line('M0-7v-23m-6 11 5-4m-4 11 6-4 5 3m-9-15 3-2 3 2', 1.3)
  return place(tree, x, y, s)
}
const snowcap =
  path('M3 44 17 24l3 2L31 5l6 7 3 8 3-2 18 26Z', light) +
  wash('M31 7 26 28l6-4-2 7 4 1-3 11h27L43 20l-2 5-5-5Z', slate) +
  path('M19 27 31 5l6 8 5 12-9-6-3 3-2-4Z', white, 1.3) +
  line('M9 40l9-12-2 7 4-3m4 6 4-11m10 1 6 10-1-5 6 6m-12 1-2-6M45 24l9 14')
const peak = (x, y, s = 1) => place(snowcap, x, y, s)
const mountain = peak(2, 1, 0.96) + fir(12, 48, 0.56) + fir(51, 47, 0.42, moss) + ground
const ridge =
  path('M3 43 16 15l5 4 6-9 2 1 5-8 6 20 5-8 4 4 1 6 11 18Z', stone) +
  wash('M34 6 30 27l4-3-1 12 6-8 4 9 2-19-4 8Z', slate) +
  line('M10 38l7-18 2 8 5-8m-5 14 8-18-1 13 6-18m8 14 3 9m3-12 7 16m-24-3-2 5') +
  path('M22 20l5-10 2 1 5-8 4 13-5-4-5 5-1-3Z', white, 1.3)
const hills = (c = pine) =>
  path('M2 43Q9 25 17 28q17-25 28-6 10-2 17 21Z', c) +
  path('M4 44q12-5 20-12t16-8q-5 2-8 9 12-8 24 0l5 11Z', moss, 1.3) +
  line('M9 37q6-7 13-7m1-3 4-4m16 12q5-4 10-2')
const dome =
  path('M4 44Q11 36 13 28T25 9Q36 3 43 9l-2 5 1 7 2 6-1 2 4 6 12 9Z', stone) +
  wash('M12 40q4-18 17-29l7-2-6 7-2 11 5-3-2 12-7 6Z', light) +
  path('M41 10 34 15l-3 15 2 6-4 7 20-2-7-13Z', slate, 1.3) +
  line('M11 39q6-5 8-15m1-3 6-7m-6 19 6-13m10-2-1 12m4-9 1 10m-3 2 3 5')
const mesa = (x, y, s = 1, c = clay) =>
  place(
    path('M0 0l7-8 4-18 4 1 1-6 12 1 3 3 1 10 4 1 2 7 10 9Z', c) +
      wash('M25-29 30-26l1 15 4 1 2 4 6 5H23l4-9-2-4Z', rust) +
      line('M10-14l12 1m-10-6 9 1m-5-8 8 1M6-6l18-1m-4-15-1 6m9-5 1 8M12-4h21'),
    x,
    y,
    s,
  )
const cactus = (x, y, s = 1) =>
  place(
    path(
      'M-4 0l1-16q-11-1-11-9v-7q2-5 5-1l1 9 5 2-1-16q0-7 4-7t4 7v21q6-1 6-6v-5q2-4 5 0v9q0 7-11 9V0Z',
      pine,
      2,
    ) + line('M0-40v33m-11-23v4m23 1v3', 1.2, white),
    x,
    y,
    s,
  )
const dunes = (c = sand) =>
  path('M2 42Q14 34 22 24l6-1 12-9 6 3 7 13 9 13-8 4-45-1Z', c) +
  path('M4 42Q34 19 55 31 41 30 23 45l-10 1Z', white, 1.35) +
  line('M37 29q6-6 3-14m4 6 7 9M7 47h50m-38 4h17m9-1h4m-9-11 12-3m-6 6 9-2')
const lake =
  path('M2 30q5-7 13-6l6-6 6 3 10-5 6 4h8l10 10-3 11-16 5H18L6 42Z', slate) +
  path('M5 32q9-8 26-6t28 5q-2 9-26 10T5 32Z', blue) +
  path('M13 34l7-6 6 5Z', moss, 1.2) +
  line('M11 39l7 4m8-1 2 3m19-4 6-3M16 49h30') +
  line('M27 36h10m5-5h7', 1.4, white)
const palm = (x, y, s = 1) =>
  place(
    path('M-2 0q3-19-6-31Q3-28 2 0Z', sand) +
      path(
        'M-7-30q-13-2-16 9-2-12 9-14l-8-3q8-5 14 2-2-7-8-9 11-1 12 10 7-10 18-4-9 0-14 6 14-2 13 10-6-7-16-7 5 4 3 12-5-9-7-10-3 0-7 10 0-10 5-12Z',
        pine,
      ) +
      line('M-2-6h3m-4-7 3-1m-6-8 3-1'),
    x,
    y,
    s,
  )
const cave = (c = stone) =>
  path('M3 45 7 32 6 26 17 11l9-2 6-5 10 4 8 8 1 7 6 4 4 18Z', c) +
  path('M13 45 14 31 23 20 30 17 40 20 50 31 52 45Z', ink) +
  path('M19 24l5-5 2 12 3-14 6 1 1 6 3-5 5 5 1 10 4-3-7-13-14-5Z', light, 1.3) +
  path('M15 44l5-8 2 8 6-3 9 2 4-6 2 6 8 1-4 3H22Z', light, 1.1) +
  line('M11 25l7-9 4-1m23 1 4 9m3 6 4 9M8 38l2-7') +
  ground
const arch =
  path(
    'M3 46l9-8 2-11-6-7 2-10 8-5 19-1 9 4 5 9-2 8-5 8 3 8 13 5-24-1 3-15 2-10-4-6-8-1-5 4-2 10 2 14 4 5Z',
    clay,
  ) +
  line('M11 17l8 5m-5-10 14-4m-9 19-2 12m20-30 7 4 2 7-4 9M9 43h12m21-8-1 5') +
  ground
const canyon =
  mesa(16, 40, 0.88, sand) +
  path('M2 45V15l16 1 1 10 7 3-2 4 6 5-8 7Zm60 0H34l10-11-2-5 5-3 1-14 14-2Z', clay) +
  line('M3 20h11m-9 4 11 1M4 31l15 1M7 37h16m26-20 11-1M49 22l12-2M46 31l15-3M44 38l14-3') +
  path('M34 33q7 4-1 7t9 7H19l10-5q-3-5 5-9Z', blue, 1.25) +
  ground
const island =
  water +
  path('M4 39l8-11 8-2 6-8 7 3 3 3 10 1 12 14Z', sand) +
  path('M4 39l8-12 6-1 9-10 6 4 5 2 10 2 10 15-8-4-13-5-10 2-8-1Z', moss) +
  line('M14 38l4-5m3 4 3-3m16 2 2-3m5 4-1-2M5 41l19 1m8-1 13-1')
const bison =
  path(
    'M8 24Q8 16 22 16l10-7 10 1 7 6 7 1-2 5 5 9-4 5-6-1-3 5-3-4-3 1-1 10h-4l-2-13H22l-6 5-1 8h-5l2-12-3-5Z',
    '#8e6546',
  ) +
  path('M25 17l7-9 9 1 6 6 8 3 4 12-4 5-6-1-3 6-5-6-6 1-4-5-5-1Z', '#614733') +
  path('M44 19q7 2 8-6 2 13-8 6Z', white, 1.3) +
  line('M10 20Q4 19 5 34m7-13 9-2m4 7 2-6m6-5-4 8m22 2h1', 2) +
  ground
const lighthouse =
  path('M21 38l4-24h12l4 24Z', white) +
  path('M23 28l1-6h14l1 6Z', clay, 1.2) +
  path('M25 15V8h12v7Z', sun) +
  path('M21 8l10-6 10 6Z', rust) +
  line('M21 16h20m-10-7v4m0 20v5', 2)
const erupt =
  path('M5 45l15-15 5-12 14 1 7 13 14 13Z', slate) +
  path('M14 36 25 18h14l9 17-9-7 2 8-9-12-4 5-1-5Z', clay) +
  line('M29 15Q18 9 20 5m14 10 8-10m-11 7V4m7 10 8-3M15 41l6-5m19 2 4 4', 2) +
  ground
const bridge =
  path('M3 43Q5 21 9 12h46l6 31h-6Q34 5 9 43Z', stone) +
  line('M2 10h60M8 15l6 15m40-15-7 14M18 14l3 7 7-7 4 4 5-4 6 8 3-8M4 37l8-5m41-2 6 8')
const falls =
  path('M5 42 8 17h47l4 26Z', stone) +
  path('M19 17q12 11-2 26h31q-11-7-9-18t-3-8Z', sky) +
  line('M26 20q6 10-1 19m7-17 3 13m-3 2v3', 2, white) +
  line('M11 22v15m3-11 2 5m29-10 2 12 5 6')
const rockSpire = (x, y, s, c) =>
  place(
    path('M-8 0l1-9 4-12-2-4 3-6 5 1 3 6-3 4 3 10L8 0Z', c) +
      line('M-1-18l-2 11m5-8 2 10m-6-19 5-1'),
    x,
    y,
    s,
  )
const clothesline = line('M3 48l24 1m8-1 22-1M19 52l17-1', 1.5)
const steam = line('M25 23c-10-7 9-9 0-18m8 16c-7-9 9-9 2-18m6 20c-6-6 8-7 3-14', 2)
const icons = {
  'acadia': island + lighthouse + fir(15, 38, 0.45) + birds(44, 6, 0.72),
  'american-samoa':
    // Samoan flying fox
    path('M32 24Q22 12 3 8l3 10-2 12q12-5 16 5 6-3 12 12 7-14 14-12 3-9 14-6l-2-12 3-10Q45 11 32 24Z', '#715444') +
    line('M6 13q13 7 14 21m-9-19 18 12M56 13Q46 18 45 34m9-19L35 27',1.5, sand) +
    path('M25 21l-1-9 6 5h5l5-6-1 12-2 12-5 7-5-7Z',clay) +
    line('M28 22h1m6 0h1m-6 4 2 2 2-2',2),
  'arches': arch,
  'badlands':
    // Striped sedimentary ridges
    path('M2 43l8-10 5-14 4 3 9-15 6 8 3 11 7-10 6 13 11 14Z',sand) +
    wash('M11 32l5-11 4 5 8-17-4 17 6-4-5 10 8 9H5Z',white) +
    path('M7 36l10-4 12 2 9-5 16 3 4 7-15-3-12 5-15-4-12 4Z',clay,1.3) +
    line('M16 26l6 2 9-3 6 1m-11-9 5-2m9 10 6-2') + ground,
  'big-bend':
    // A bend in the Rio Grande
    mesa(5,30,.75) +
    path('M5 45q1-17 18-17l31 2-5 6H34q-8 0-2 4l18 8H11Z',moss) +
    path('M3 28q36-9 51 0t-17 9q-13 0-3 4l19 7H30Q5 38 25 33t14-5q-14-3-36 3Z', blue,1.5) +
    cactus(51,31,.58) + line('M11 40h6m21-8 8-1m-21 9 7 4',1.5,white),
  'biscayne':
    // Reef angelfish
    path('M11 29 5 15l16 6Q29 9 44 6l-3 8q10 2 17 13-6 12-17 13l4 8Q26 44 20 34L6 41Z',sun) +
    path('M21 21l7-7-2 23-6-3Zm14-9 6-1-3 30-6-1Z',sea,1.3) +
    circle(47,24,2.2,ink) + line('M51 30h5M10 23l4 6-4 5m17-6 6-3-2 7',1.4) +
    circle(54,12,2.6,sky,1.25) + circle(59,5,1.5,white,1.2),
  'black-canyon-of-the-gunnison':
    // The Painted Wall
    path('M3 45V8l11-4 8 4 2 16 5 6 2 14 6-17 4-13 11-3 9 6v28Z',slate) +
    line('M5 15l8 10 1-5 9 15-2-10-9-13m32 12 3-6 3 5 9-5M7 25l12 16',2.4,white) +
    line('M8 10l9 6m-3 18 2 6m31-15-6 14m11-14-2 9m8-8-4 15') +
    path('M32 35q-6 6 1 8l-11 5h23l-9-6Z',blue,1.35),
  'bryce-canyon': [0.7, 1.28, 0.9, 1.35, 0.95]
      .map((s, i) => rockSpire(10 + 11 * i, 46, s, i % 2 ? clay : sand))
      .join('') + ground,
  'canyonlands':
    // Mesa Arch in profile, spanning the canyon
    path('M4 44 9 22Q18 9 44 10l11 4 6 30-12-2-4-18Q26 17 16 28l-2 13Z',clay) +
    line('M11 23q13-13 37-8l4 3m-39 7 4-4m32 1 4 13') +
    path('M19 40l6-5 2-8h6l1 5h5l2 7Z',rust,1.4) +
    line('M6 45h52m-44 4 32 1m-21-8 12-1'),
  'capitol-reef':
    // Gifford barn and orchard at Fruita
    path('M6 42V24L20 9l14 3 9 14v16Z',rust) +
    path('M3 26l6-14 10-6 17 3 9 15-13 2-5-10-8-5-7 5-5 11Z',slate) +
    path('M12 43V28h13v15ZM16 18h6v5h-6Z',white,1.5) +
    line('M14 30l9 11m0-11-9 11m18-13v13m5-13v10') +
    path('M48 45V27h4v18Z',clay) +
    path('M42 34q-10-7-2-13-1-11 9-9 10-3 10 9 7 9-3 13Z',moss) +
    line('M46 21h1m6 6h1m-11 1h1',3,rust) + ground,
  'carlsbad-caverns':
    // The Big Room, with hanging limestone draperies
    path('M4 9Q31 1 59 10l-6 13-3 19-6-26-6 6-4 11-3-17-7 11-5-12-4 24-5-18Z',sand) +
    line('M9 12l6 3m9-5 1 8m10-8 1 9m5-9 4 3m4 1 2 10') +
    path('M4 46l5-5 9 1 6-11 6 9 7-3 5 6 12-2 6 6Z',clay) + clothesline,
  'channel-islands':
    // Anacapa Island's sea arch
    water +
    path('M3 40 9 29l8-4 4-10 11 3 6 6 9 2 9 8 4 7-12-1q-2-12-11-11-9 1-9 12Z',sand) +
    path('M8 30l8-12 7-5 11 4 6 6 9 3-13-1-6-4-10 2Z',moss,1.45) +
    line('M10 36l8-5m0 7 6-10m28 7 2 4M7 42h24m15 1h10') + birds(36,6,1.03),
  'chiricahua': path('M4 46l6-10 2-11 9-1 2 11 5 4 5-20 11 1 2 16 7 3 7 7Z', sand) +
    path('M6 21l4-6 12 1 4 4-4 6-11 1Zm20-10 4-7 16 2 6 6-5 7-16 2Z', clay) +
    line('M11 21l10 1m11-8 11 1m-5 10-2 13 5-4m-26-5-1 7m-4 6 12-1') +
    fir(54, 46, .4) + ground,
  'congaree':
    // Bald cypress, hanging moss and knees
    water +
    path('M18 44Q28 35 26 21L13 12l15 4 4-13 4 15 16-7-16 13q-4 12 8 20l-12-4Z','#995939') +
    path('M4 17Q4 7 16 9q4-8 14-4 13-5 17 3 13 0 13 9l-15 1-10 4-12-6Z',moss) +
    line('M8 17v11m4-11v6m7-5v12m27-11v8m7-9v13m3-13v6m-25 3-1 10') +
    path('M8 43l3-9 4 9Zm40 1 3-10 4 10Z',rust,1.35),
  'crater-lake':
    place(lake,-1,-6,1.04,1.19) + fir(10,46,.67) + fir(54,43,.37,moss),
  'cuyahoga-valley': fir(19, 25, 0.47) + fir(45, 21, 0.35) + falls + water,
  'death-valley':
    // Mesquite Flat, wind-scoured dune faces
    path('M3 41Q20 31 28 14l9-7 8 13 16 21Z',sand) +
    path('M3 41Q20 31 28 14l9-7q-2 16-16 27l14 4Z','#ffdd8d',1.4) +
    path('M2 42q22-4 38-17 10 0 22 16l-21 4-12-1Z',clay) +
    path('M2 42q22-4 38-17l-9 12-10 6Z',sand,1.35) +
    line('M7 17q3 3 10 0t2-4M14 23h8m18 12 8-2m-12 7 17-3M12 48l29 1m6-1h5',1.4),
  'denali':
    // A broad, double-crested snow massif
    path('M2 44l7-13 5-4 2-7 7-1 5-9 6-4 7 7 4-1 4 8 4 2 1 9 7 12Z',white) +
    path('M34 7l-6 22 5-4-3 17 11-13 1 5 8-3 10 12H30l-5-9-11 10-10-1 11-14 6-1 4-8Z',sky,1.4) +
    line('M36 14l5 5 1-3 6 10m-19-8-8 8m-3 6-6 7m23 0 5-5m9 1 5 5') + ground,
  'dry-tortugas': water +
    path('M6 39V20h10v3h9v-3h11v3h10v-3h11v19Z', clay) +
    line('M9 27h45M14 31v4m8-4v4m9-4v5m9-5v4m9-4v4', 2) +
    birds(18, 6),
  'everglades': water +
    path('M3 35Q17 20 28 29q5-11 11-1l4-2 3 5 14-1-2 10H26l-6-4-5 1Z', moss) +
    line('M34 35h24m-7 0 1 3m-8-3 1 3M34 27h1M8 34 6 19m4 14 4-21m-2 19 5-10', 1.7),
  'gates-of-the-arctic':
    // Arctic night above two opposing ridges
    path('M4 36V11q16 9 28-1T59 8v29Z',slate) +
    path('M5 25Q15 9 27 19T59 11v9Q45 35 29 26T5 34Z',pine,1.3) +
    line('M12 21l-1 6m9-10-1 8m7-5v5m13-3-2 6m15-11-2 6m-16-9h1m10-5h1',1.65,white) +
    path('M2 44l13-16 8 3 9 11 14-17 7 4 9 15Z',light) + ground,
  'gateway-arch': path('M7 46Q12 3 32 3T57 46h-7Q48 8 32 8T14 46Z', stone) + fir(8, 46, 0.38) + ground,
  'glacier':
    // Mountain goat facing left
    path('M20 16Q18 6 24 3l-1 12M25 15Q26 4 33 3l-5 13',slate) +
    path('M15 19l-6-7 11 2 5 1 10-3-3 6q17-4 22 2l5-3-3 8 2 9-3 11h-5l-2-12-15 1-2 10h-5l-1-14-6 6-2-9-9 2-3-4Z',white) +
    line('M16 20h1M6 25l2 2m16-7-3 5m8-4-3 6m8-5-3 7m12-10 6 4m-2 5-7 2',1.8) +
    path('M4 47l12-7 12 5 16-5 16 7Z',stone,1.45),
  'glacier-bay':
    // Calving ice front
    path('M5 42 3 13l12 5 6-11 5 11 8-8 6 18 3-17 6 3 10-8-2 37Z',sky) +
    path('M4 13l11 4 6-11 5 11 8-8 5 11-10 3-5 7-4-12-6 9-5-9-4 6Zm39-2 6 3 10-8-2 13-6-1-7 8Z',white,1.2) +
    line('M11 25l3 13m9-9v8m8-10-3 12m20-14-4 12m10-14-1 12') + water,
  'grand-canyon': canyon,
  'grand-teton': ridge + fir(9, 44, 0.44) + ground,
  'great-basin':
    // Twisted bristlecone pine
    path('M15 46Q40 36 20 30L7 25l-2-8 5 5 11 2-5-10 12 11Q45 15 30 4l10 3 3 8 11-6-4 9-15 12q6 6 13 0l10-1-10 8-11 1 6 9-14-5Z', sand) +
    line('M24 44q15-9 3-17l11-9 1-7m-6 20q4 6 13 4M13 25l11 1') +
    path('M8 19q-6-5 1-9l7 1q7 1 7 9Zm29-9Q37 4 46 4t10 6Zm5 20q0-9 9-8t10 7Z',pine) + ground,
  'great-sand-dunes':
    peak(0, 1, 0.82) + place(dunes(), 3, 14, 0.96, 0.75),
  'great-smoky-mountains':
    // Blue ridges with mist caught between them
    hills(slate) +
    path('M4 42q11-16 24-8t31-4l3 14Z',dark) +
    line('M6 27h18m6 2h16M18 35h16m1 5h17',2.6,white) +
    line('M6 23h10m18-11h13m-7 4h16') + ground,
  'guadalupe-mountains':
    // The broad limestone prow of El Capitan
    path('M2 45 12 35l3-18L36 6l10 14 1 10 14 15Z',sand) +
    path('M36 6l1 25 15 14h9L47 30l-1-10Z',clay) +
    line('M16 21l16-7m-17 13 18-7m-18 12 17-6m-20 13 24-8m4-17 3 14m-20 6 5-7') + grass,
  'haleakala':
    // Haleakalā silversword, star-shaped leaves and flower spike
    path('M29 38V9l3-6 4 6-1 29Z',moss) +
    [0,1,2,3,4,5].map(i=>circle(32+(i%2?3:-3),9+i*3,3,clay,1.2)).join('') +
    path('M31 47 9 44l11-3L4 29l20 7-9-16 15 13 2-9 4 10 13-16-6 18 17-8-15 13 12 3Z',light) +
    line('M30 44l-6-6m8 5v-7m2 8 7-6') + ground,
  'hawaii-volcanoes': erupt,
  'hot-springs':
    // Bathhouse Row
    path('M6 45V24h12l4-8h20l4 8h12v21Z',sand) +
    path('M21 19q1-12 11-12t11 12ZM5 24h54v4H5Z',pine) +
    path('M22 45V24l10-5 10 5v21Z',white) +
    line('M27 44V27m10 17V27m-5 17V31M12 33v6m5-6v6m30-6v6m5-6v6M32 6V3',2) + ground,
  'indiana-dunes':
    water +
    path('M3 40q10-21 29-12t29 12Q38 45 3 40Z',sand) +
    line('M16 35 6 13m11 20Q11 9 19 7l-1 28q5-21 12-20m-7 21 8-10m4 7 9 4m-13 1 6 1',1.9) +
    birds(34,11,.94),
  'isle-royale':
    // Howling wolf
    path('M6 6l13 4q8 0 13 8l6-8 1 11 6-5-1 15 9 13-9-1 1 5H16l4-7-4-1 6-11-6-9-8-4Z',stone) +
    path('M6 11l12 5 8 10-3 8 10-7-2 9 7 7-18 4 4-8-5 1 5-12-7-9-9-3Z',white,1.4) +
    line('M7 8l3 1m10 6 3 2m9 5 1 2m6 3 1 6m-2 4 3 3',2) + ground,
  'joshua-tree': grass +
    path('M27 46l2-16-10-7-5-10 5-1 4 8 6 2-1-14h6l2 18 8-2 3-7 4 2-3 10-12 4 2 13Z', '#ae6230') +
    [
      [17, 13],
      [31, 9],
      [50, 18],
      [19, 21],
    ]
      .map(([x, y]) =>
        place(path('M0 4-9-2l5-1-2-6 5 4 2-6 2 7 6-3-3 6h4Z', moss, 1.45), x, y, 0.9),
      )
      .join('') +
    line('M32 34v8m-2-13 3 2'),
  'katmai':
    // A grizzly fishing at Brooks Falls
    water +
    circle(18,14,6,'#754b30') + circle(45,14,6,'#754b30') +
    path('M12 31Q13 11 31 10t20 21l5 12-14-1-10 4-10-4-14 1Z','#925d3d') +
    path('M22 33q2-8 10-8t10 8l-5 6H26Z',sand,1.4) +
    line('M23 22h1m15 0h1m-10 8h5l-3 2Z',3) +
    path('M10 37q15-6 35 0l10-4-2 10-8-4q-24 9-35-2Z','#ed8866',1.6) +
    line('M17 37h1m8-2-2 5m11-3 4 2',1.4),
  'kenai-fjords':
    // Breaching orca
    water +
    path('M6 42Q11 28 24 21L20 5q11 1 14 13Q51 15 59 26q5 6-11 9l-14 2-3 9-4-7-11 5Z',ink) +
    wash('M14 42q10-12 17-11l7 2 18-4-7 4-16 2-10 5ZM40 24q6-5 10 0-6 5-10 0Z',white) +
    line('M11 31l-6-3m10-1-4-6m33 18 12-1',1.5,sea),
  'kings-canyon':
    // The Kings River between steep valley walls
    path('M3 44V12l9-6 7 6 5 18 8 6 8-11 2-10 9-5 10 4v31Z',slate) +
    path('M4 33l18 2 11 4 13-10 14-3v19H4Z',moss,1.4) +
    line('M8 15l1 10m4-12 4 14m30-9-4 9m10-12-3 8',1.6,white) +
    path('M34 32q-15 4-5 7t-11 8h20q8-4-4-7t0-8Z',blue,1.2) +
    fir(52,46,.61,dark) + fir(12,46,.48) + clothesline,
  'kobuk-valley':
    // Caribou crossing the dunes
    path('M7 40q15-8 28-1t24 6H3Z',sand,1.4) +
    path('M12 27 6 32l1-8 14-5 16 2 6-8 8 2 7 8-5 4-6-4-5 8 6 10-4 2-10-11H21l-8 13-4-2 8-15Z','#a86a43') +
    line('M45 14 33 9 32 3m7 8-1-7m11 10 3-5-6-6m6 6 5-5M30 32l-1 10m-7-10 3 9',2) +
    circle(50,18,1,ink) + ground,
  'lake-clark':
    // Floatplane on the lake
    water +
    path('M6 24l5-15h4l5 12 12-1 8-7h8l5 9 5 1v7l-19 3-26-6Z',clay) +
    path('M17 11l20-3 17 2-1 4-34 1Zm20 10 5-7h5l3 7Z',white,1.5) +
    line('M59 15v21m-31-5-3 7m19-6 4 6M17 38h37l-4 3H22Z',1.9),
  'lassen-volcanic':
    // Bumpass Hell, boiling blue water and sulfur banks
    path('M4 40l4-10 8-3 8 2 10-5 15 4 9 6 2 9-22 5-25-1Z',sand) +
    path('M9 38q3-7 19-5l13-4 13 8q-9 8-36 6Z',blue) +
    line('M19 38h12m7-3 7 1',2,white) + place(steam,-4,1,1.08) +
    circle(10,21,3,sky,1.35) + circle(50,22,1.8,sky,1.2) + clothesline,
  'mammoth-cave': cave(),
  'mesa-verde':
    // Cliff Palace alcove and round tower
    path('M3 42V17l12-8 25-4 20 8v13l-12-7-25 3-14 20Z',clay) +
    path('M8 42Q8 19 35 16l19 4 5 23Z',rust) +
    path('M8 45V33h8V23h11v10h10V22h11v11h9v12Z',sand) +
    path('M27 44V24q5-4 11 0v20Z',white) +
    line('M6 17l12-4 15-3m4 1 14 3M19 27v3m4 8v3m9-12v4m0 6v3m11-15v3m6 8v3',2) + ground,
  'mount-rainier':
    // Rainier's glaciated summit over an alpine meadow
    path('M4 41l8-9 6-11 4-1 4-10 13-1 9 16 9 7 4 10Z',sky) +
    path('M12 32l6-11 4-1 4-10 13-1 9 16-11-6 4 11-10-9-6 11 2-13Z',white,1.45) +
    path('M3 43q16-12 31-4t26-2v9H3Z',moss) +
    fir(12,46,.49) + line('M43 43l2-6m6 6v-7m5 7 2-5') +
    circle(45,36,2.4,clay,1.15) + circle(51,34,2.4,sun,1.15) + ground,
  'new-river-gorge': water + bridge + fir(54, 46, 0.54),
  'north-cascades':
    // Diablo Lake winding between North Cascades slopes
    path('M3 29l11-12 5 5L29 6l7 13 8-8 14 18Z',light) +
    line('M22 23l6-10-1 8 4-2m9 5 5-8 4 9') +
    path('M3 28q11-5 19-1t23-1l15 2-2 17H4Z',blue) +
    path('M2 22q11 3 14 10l18 7-31 6Zm59 0-29 9 29 6Z',dark) +
    line('M39 39h9m-24 4h14m-15-14h5',1.8,white) + ground,
  'ocmulgee-mounds': birds(41, 8, .84) +
    path('M2 44Q8 31 20 23l19-1q13 3 23 22Z', moss) +
    path('M2 44q6-10 18-10t20 10Z', pine) +
    path('M15 44v-7h8v7Z', ink) +
    path('M31 23h5l16 21H41Z', sand) +
    line('M33 27h6m-4 4h7m-5 4h8m-6 4h9M11 29l6-3') + ground,
  'olympic':
    // Pacific sea stacks
    water +
    path('M4 40 9 26l6-2 5 8 3 9Zm22 1 6-10 3-14 10-3 5 18 9 8Z',stone) +
    line('M12 29l-2 8m31-16-4 13m7-8 3 10m-16 5h16') +
    fir(40,21,.43,dark) + fir(46,23,.29) + birds(6,9,.88),
  'petrified-forest': path('M15 23l31-7 10 8 1 11-34 11Z', clay) +
    circle(18, 35, 12, sand) +
    circle(18, 35, 7, clay) +
    circle(18, 35, 3, sand) +
    line('M30 29l20-5M34 39l18-5M29 24l11-3') +
    ground,
  'pinnacles':
    // California condor banking above the High Peaks
    path('M8 45l3-13 5-4 6 7 5-11 8-3 6 13 6-8 5 1 5 18Z',clay) +
    line('M17 33l-2 8m16-14-3 12m7-10 2 8m13-5 2 8',1.6,sand) +
    path('M30 13Q21 5 3 5l5 5-4 1 8 3-4 2q12 5 21 1l3 6 5-6q11-1 20-9l-6 1 7-6q-16 2-24 8Z',ink) +
    line('M12 11l12 3m16-2 9-4',2,white) + circle(32,10,2.4,clay) + grass,
  'redwood':
    // Coast redwoods with long bare trunks
    [ [13,44,.77,moss], [48,45,.88,pine], [30,47,1.04,dark] ].map(([x,y,s,c])=>
      place(path('M-5 0l2-9 1-23h4L3-9 6 0Z','#bc6439') +
        path('M0-43l-4 9 2-1-6 8 5-1-6 8 9-2 8 2-4-8 3 1-5-8 3 1Z',c) +
        line('M0-4v-24m-6 6 6-5 4 2m-6-7 2-3m-2 19-3-1',1.15),x,y,s)
    ).join('') + grass,
  'rocky-mountain':
    // Bighorn ram
    path('M17 18q7-12 20-7l9 7 9 15-6 5-6-1-1 9H11l9-16Z','#9f724c') +
    path('M41 18l10-4-4 9Zm6 13 6-2 4 6-6 4-7-4Z',light) +
    path('M39 21C37-2 5 1 7 24c2 20 28 15 25 0-2-9-15-8-13 1q4-5 7 0c0 7-11 7-12-3 0-12 16-12 19 0Z',sand) +
    line('M15 9l3 5m6-8v5m8-3-3 6m-19 1 5 3m-6 7 5-1m-1 7 4-3m24-3h1m8 8h2m-18 2 4 4',1.75) + ground,
  'saguaro': cactus(26, 46, 0.97) + cactus(48, 45, 0.4) + ground,
  'sequoia': grass +
    path('M21 47l5-12 1-23 10-2 1 23 6 14-10-2-3-4-3 5Z', '#c56432') +
    path('M30 2q-8-2-11 8-7 3-5 9-6 10 8 8l6-4 5 1 5-4q14 6 11-5l-6-5Q41 2 30 2Z', pine) +
    line(
      'M30 39l1-16-8-8m10 21 1-16 7-7m-12 16-6-3m12 6 7-5m-22-9-5 1m12-9 3-3m7 8 1-5M26 44l2-8',
      1.7,
    ) +
    clothesline,
  'shenandoah':
    // Skyline Drive
    path('M2 43Q17 16 31 21q13-20 29 15v10H2Z',pine) +
    path('M3 45Q17 26 37 32l11-3 13 16Z',moss) +
    path('M39 22q-19 8-6 11t-12 14h22q16-12-1-16t-3-9Z',slate,1.45) +
    line('M32 44l6-3m3-3-2-2m-6-5-1-1',1.6,white) + fir(12,45,.75) + ground,
  'theodore-roosevelt': bison,
  'virgin-islands': island + palm(38, 39, 0.8) + birds(5, 7, 0.72),
  'voyageurs':
    // Red canoe and crossed paddles
    water +
    path('M4 26q25 11 56-1l-9 15H14Z',clay) +
    line('M7 30q25 10 49-1m-37 6 5 4m17-5-4 5',1.35,white) +
    line('M12 7l39 38M53 7 15 44',2.2) +
    path('M10 3 21 10l-4 5L6 8Zm42 0 6 4-9 10-5-5Z',sand,1.4),
  'white-sands':
    // Soap tree yucca in gypsum
    path('M3 39q11-10 24-5t22-4l12 10-11 7-39-1Z',white) +
    path('M13 39q20-8 46-2L29 47Z',light,1.2) +
    path('M19 39 5 21l14 9L12 9l11 16 2-21 4 21 12-14-8 19 13-4-17 14Z',moss) +
    line('M24 39l-2-9m6 4 5-8m7 16 12-3') + clothesline,
  'wind-cave':
    // Prairie dog at a burrow
    path('M3 45q6-11 31-9t27 10Z',sand) +
    path('M17 42q-2-9 4-18-3-3-1-10t14-7l7 6 9 4-1 6-12 2q8 8 4 18Z','#b87b44') +
    path('M27 24q4 2 11-1l-1 5q5 6 3 14H29Z',white,1.25) +
    line('M23 30q11 9 16 2m-12-3 7 5M25 14q-3-3 1-4m9 5h1m11 4h2m-8 3h4',2) + ground,
  'wrangell-st-elias':
    // Kennecott mill on the mountainside
    path('M3 45 26 23 36 7l12 6 12 31Z',stone) +
    path('M4 45V33h10V23h11V12h11V5h13v39Z',rust) +
    path('M4 33h10l9 12H12Zm10-10h11l8 11H23Zm11-11h11l9 11H33Z',white,1.25) +
    line('M37 9h6m-6 4h6m-4 15h6m-5 5h4m-16 6h4m8 0h5',1.8,white) + ground,
  'yellowstone':
    // Old Faithful, with a narrow jet widening into spray
    water +
    path('M7 43l12-7 8-2 4-4 6 4 10 1 11 8Z',sand) +
    path('M27 37q4-12-6-21l6 2-5-11 8 8 2-12 4 12 7-7-4 12 8-3q-12 10-10 20Z',white) +
    line('M32 21v12m-13-19-5-2m31 12 5-3m-27 4-5-3m28-9 3-3',1.7,sea) +
    fir(11,43,.46),
  'yosemite': dome + fir(11, 46, 0.59) + fir(50, 46, 0.46) + grass,
  'zion':
    // Angels Landing and the switchbacks
    path('M4 44 8 36l6-5 2-13 4-1 1-9 10-4 9 4 2 8 4 2 3 14 10 12Z',clay) +
    path('M30 5l4 16-3 8 3 13 18-1-8-12-3-12-5-7Z',rust,1.25) +
    line('M23 13l5-2-4 10 3 7-7 2m-3 4 10-1-9 4 9 1-15 5',1.65,sand) +
    fir(51,46,.51,dark) + grass,
}
export const illustration = (id) => {
  if (!icons[id]) throw Error('Missing drawing for ' + id)
  return `<g stroke-linecap="round" stroke-linejoin="round">${icons[id]}</g>`
}
export const headerTree =
  fir(20, 48, 0.7, dark) + fir(36, 48, 1, pine) + fir(50, 48, 0.56, moss) + ground
export const headerSummit = '<g stroke-linecap="round" stroke-linejoin="round">'+rays(46, 17) + mountain+'</g>'
