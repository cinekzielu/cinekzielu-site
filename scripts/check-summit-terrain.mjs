import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { summitPages } from '../src/data/summitPages.js'
import { alpsLocationById } from '../src/data/alpsStory.js'
import track from '../src/data/dufourTrack.json' with { type: 'json' }

const dist = new URL('../dist/', import.meta.url)
const file = path => new URL(path, dist)
const text = path => readFile(file(path), 'utf8')
for (const { id } of summitPages) {
  const page = await text('szczyty/' + id + '.html')
  if (id !== 'dufourspitze') {
    assert(!page.includes('id="model-3d"'), id)
    continue
  }
  assert.equal(page.split('id="model-3d"').length, 2)
  assert(page.includes('href="#model-3d"'))
  assert(page.indexOf('id="wejscia"') < page.indexOf('id="model-3d"'))
  assert(page.indexOf('id="model-3d"') < page.indexOf('id="materialy"'))
  assert(page.includes('src="/alpy-3d/D.jpg"') && page.includes('© swisstopo'))
  assert(!page.match(/(?:src|href)="\/alpy-3d\/(?!D\.jpg)/), 'Only a static poster before the dialog opens')
}

const viewer = await text('alpy-3d/index.html')
assert(viewer.includes('© swisstopo') && viewer.includes('SIL OPEN FONT LICENSE'))
assert(!viewer.match(/(?:src|href)="https?:\/\/(?!map\.geo\.admin\.ch)/))
for (const name of ['viewer.js', 'viewer.css', 'CinekZieluAbstract-Regular.woff2', 'Inter-Regular.woff', 'Inter-Bold.woff', 'logo.svg']) {
  assert((await stat(file('alpy-3d/' + name))).size > 0)
}
for (const [peak, width, height] of [['D', 601, 401], ['M', 481, 361]]) {
  assert.equal((await stat(file('alpy-3d/' + peak + '.bin'))).size, width * height * 2)
  for (const layer of ['T', 'H', 'N', 'S']) {
    assert(viewer.includes('data-mode="' + layer + '"'))
    for (const end of ['.webp', '-thumb.webp']) {
      const buf = await readFile(file('alpy-3d/' + peak + layer + end))
      assert.equal(buf.toString('ascii', 8, 12), 'WEBP')
    }
  }
  assert.equal((await readFile(file('alpy-3d/' + peak + '.jpg'))).readUInt16BE(), 0xffd8)
}

// The packed overlay uses local metres and a normalized distance, not time.
// Check its footprint against the summit day's GPX, allowing for grid rotation,
// the 10 m terrain grid and repeated GPS samples near the summit.
const overlay = JSON.parse(await text('alpy-3d/ascent.json'))
assert.equal(overlay[0][3], 0)
assert.equal(overlay.at(-1)[3], 10000)
for (const [i, [x, y, z, position]] of overlay.entries()) {
  assert(x >= 0 && x <= 6000 && y >= 0 && y <= 4000 && z > 2500 && z <= 4634)
  if (i) assert(position >= overlay[i - 1][3])
}
const day = track.points.filter(p => p[3] === 2)
const [lat, lon] = day[0]
const peak = alpsLocationById.dufourspitze
const distance = ([y, x]) => Math.hypot((x - peak.lng) * 77540, (y - peak.lat) * 111150)
const summit = day.reduce((a, b) => distance(a) < distance(b) ? a : b)
const local = day.slice(0, day.indexOf(summit) + 1).map(([y, x]) => [(x - lon) * 77540, (y - lat) * 111150])
const [startX, startY] = overlay[0]
const [endX, endY] = overlay.at(-1)
const [summitX, summitY] = local.at(-1)
const angle = Math.atan2(startY - endY, endX - startX) - Math.atan2(summitY, summitX)
const cos = Math.cos(angle), sin = Math.sin(angle)
const rotated = local.map(([x, y]) => [startX + x*cos - y*sin, startY - x*sin - y*cos])
assert(overlay.every(([x,y]) => rotated.some(([a,b]) => Math.hypot(x-a,y-b) < 12)), 'Overlay follows day two')
console.log('Summit terrain OK: Dufour entry, deferred viewer, both elevation grids, eight layers and GPS overlay.')
