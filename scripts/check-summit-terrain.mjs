import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { summitPages } from '../src/data/summitPages.js'
import { alpsLocationById } from '../src/data/alpsStory.js'
import track from '../src/data/dufourTrack.json' with { type: 'json' }

import { terrainForSummit, terrainForRoute } from '../src/data/summitTerrains.js'
import { terrain } from '../public/alpy-3d/terrain.js'
import { tatryLocationById } from '../src/data/tatryAtlas.js'

const dist = new URL('../dist/', import.meta.url)
const file = path => new URL(path, dist)
const text = path => readFile(file(path), 'utf8')
for (const { id } of summitPages) {
  const page = await text('szczyty/' + id + '.html')
  if (!['dufourspitze', 'triglav', 'grossglockner', 'gerlach', 'rysy'].includes(id)) {
    assert(!page.includes('id="model-3d"'), id)
    continue
  }
  assert.equal(page.split('id="model-3d"').length, 2)
  assert(page.includes('href="#model-3d"'))
  assert(page.indexOf('id="wejscia"') < page.indexOf('id="model-3d"'))
  assert(page.indexOf('id="model-3d"') < page.indexOf('id="materialy"'))
  const model = terrainForSummit(id)
  assert(page.includes(model.credit))
  assert.deepEqual([...page.matchAll(/(?:src|href)="(\/alpy-3d\/[^"]+)"/g)].map(m => m[1]), [model.poster])
  assert((await stat(file(model.poster.slice(1)))).size > 10000)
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

// Independent route matching, including all three Gerlach recordings and the Rysy traverse.
const ranges = {
  triglav: [0,771], grossglockner: [0,888], 'gerlach-2024': [0,942],
  'gerlach-zima-2026': [0,1224], 'gerlach-zima-2025': [0,1113], 'ganek-wysoka-rysy': [1846,2366],
}
assert.deepEqual(Object.keys(terrain).sort(), ['gerlach','grossglockner','rysy','triglav'])
assert(!terrainForSummit('matterhorn', '2026'))
assert(terrainForSummit('matterhorn').viewer.endsWith('#matterhorn'))
assert.equal(terrainForSummit('gerlach', '2026').viewer, terrainForRoute('gerlach-zima-2026').viewer)
assert.equal(terrainForSummit('gerlach').viewer, '/alpy-3d/index.html#gerlach-zima-2026')
assert.equal(new Set(['2024', '2025', '2026'].map(year => terrainForSummit('gerlach', year).poster)).size, 3)
assert(!terrainForSummit('wysoka'))
assert(!terrainForRoute('zugspitze'))
assert(!terrainForRoute('dufourspitze','1') && !terrainForRoute('dufourspitze','3'))
assert.equal(terrainForRoute('dufourspitze','2').viewer,terrainForSummit('dufourspitze').viewer)
assert.equal(terrainForSummit('gerlach','2024').viewer,terrainForRoute('gerlach-2024').viewer)
assert.equal(terrainForSummit('gerlach','2025').viewer,terrainForRoute('gerlach-zima-2025').viewer)
assert.notEqual(terrainForSummit('gerlach','2025').poster,terrainForSummit('gerlach','2024').poster)
for (const [id,p] of Object.entries(terrain)) {
  const peak = tatryLocationById[id] || alpsLocationById[id]
  const grid = await readFile(file('alpy-3d/'+id+'.bin'))
  assert.equal(grid.length,p.nx*p.ny*2)
  assert.equal(p.w,20*(p.nx-1))
  assert.equal(p.h,20*(p.ny-1))
  for (const layer of ['T','H','N','S']) for (const end of ['.webp','-thumb.webp']) {
    const bytes=await readFile(file('alpy-3d/'+id+layer+end))
    assert.equal(bytes.toString('ascii', 8, 12),'WEBP')
  }
  for (const route of p.tracks) {
    const [start,end]=ranges[route]
    const path=JSON.parse(await text('alpy-3d/'+route+'.json'))
    const samples=JSON.parse(await readFile(new URL('../src/data/tracks/'+route+'.json',import.meta.url),'utf8')).points.slice(start,end+1)
    assert.equal(path.length,samples.length)
    assert.equal(path[0][3],0)
    assert.equal(path.at(-1)[3],10000)
    assert.equal(new Set(samples.map(q=>q[3])).size,1)
    assert(terrainForRoute(route).viewer.endsWith('#'+(id==='gerlach'?route:id)))
    const [sx,sy]=p.pins[0]
    for(const [index,[x,y,z,progress]] of path.entries()) {
      assert(x>0 && x<p.w && y>0 && y<p.h && z>p.base && z<p.alt+50)
      if(index)assert(progress>=path[index-1][3])
      const [lat,lon]=samples[index]
      const dx=(lon-peak.lng)*111500*Math.cos(peak.lat*Math.PI/180)
      const dy=(peak.lat-lat)*111200
      assert(Math.hypot(dx+sx-x,dy+sy-y)<15,route+' sample '+index)
    }
    assert(Math.hypot(path.at(-1)[0]-sx,path.at(-1)[1]-sy)<12)
  }
}
console.log('Summit terrain OK: six models, 24 layers, five summit pages, seven GPS overlays, year/day scoping.')
