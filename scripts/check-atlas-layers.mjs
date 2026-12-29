import assert from 'node:assert/strict'
import { getAtlasMaterials, readAtlasYear } from '../src/data/atlasContent.js'
import { atlasLayerIndex, filterAtlasLayers, layerRegions, layerTracks } from '../src/data/atlasLayers.js'
import { layerKeys, readAtlasLayers, setAtlasLayers } from '../src/data/atlasLayerState.js'
import { atlasViewHref, readTerrainView } from '../src/data/atlasViewState.js'
import { atlasShareHref, resolvePageView } from '../src/data/sharePages.js'
import { romaniaPlaces } from '../src/data/romaniaPlaces.js'
import { summits } from '../src/data/summits.js'
import catalog from '../src/data/routeCatalog.json' with { type: 'json' }

const ids = items => new Set(items.map(item => item.id))
const origin = 'https://www.cinekzielu.pl'
assert.deepEqual(layerKeys, ['szczyty', 'rowery', 'trasy', 'zdjecia', 'plany', '3d'])
assert.equal(filterAtlasLayers([]), null)
assert.deepEqual(readAtlasLayers('?warstwy=bad,,__proto__'), [])
assert.deepEqual(readAtlasLayers('?warstwy=3d%2Crowery,3d,unknown,szczyty'), ['szczyty', 'rowery', '3d'])
const params = new URLSearchParams('atlas=romania&rok=2024')
setAtlasLayers(params, ['zdjecia', 'not-a-layer', 'rowery', 'zdjecia'])
assert.equal(params.get('warstwy'), 'rowery,zdjecia')
setAtlasLayers(params, [])
assert.equal(params.toString(), 'atlas=romania&rok=2024')

// Copying a view should retain the camera and filters, never override the shared place.
const search = '?atlas=triglav&obszar=alpy&rok=2026&warstwy=3d,trasy,bad&kadr=46.123456,13.444444,13.125&podklad=natural&miejsca=wszystkie&unrelated=1'
const camera = readTerrainView(search)
const href = atlasViewHref(search, camera)
assert.equal(href, atlasViewHref(search))
const shared = new URL(atlasShareHref(href), origin)
assert.equal(shared.pathname, '/udostepnij/mapa/triglav')
assert.equal(shared.searchParams.get('warstwy'), 'trasy,3d')
assert(!shared.searchParams.has('unrelated'))
assert(!shared.searchParams.has('atlas'))
shared.searchParams.set('atlas', 'matterhorn')
const restored = resolvePageView(shared.pathname, shared.search)
assert.equal(restored.pathname, '/mapa')
assert.deepEqual(readTerrainView(restored.search), camera)
assert.deepEqual(readAtlasLayers(restored.search), ['trasy', '3d'])
const restoredParams = new URLSearchParams(restored.search)
for (const key of ['atlas', 'obszar', 'rok', 'miejsca', 'podklad', 'kadr']) {
  assert.equal(restoredParams.get(key), new URLSearchParams(search).get(key), key)
}

const all = key => filterAtlasLayers([key])
const models = ['rysy', 'gerlach', 'dufourspitze', 'matterhorn', 'grossglockner', 'triglav']
assert.deepEqual(all('3d').matches, new Set(models))
assert.deepEqual(all('plany').matches, new Set(['matterhorn']))
for (const scope of ['world', 'europe', 'italy', 'switzerland', 'alpy']) assert(all('plany').includes(scope))
for (const key of ['trasy', 'szczyty', 'zdjecia', 'rowery']) assert(!all(key).includes('matterhorn'))
assert.deepEqual(all('rowery').matches, ids(romaniaPlaces))
assert.deepEqual(layerRegions(all('rowery'), 'world').map(r => [r.id, r.count]), [['romania', 9]])
assert.deepEqual(layerTracks('romania', 'all'), [])
assert(!all('trasy').includes('romania'))
for (const { id } of romaniaPlaces) {
  assert(all('rowery').includes(id))
  assert(all('zdjecia').includes(id))
  assert.deepEqual(layerTracks(id, '2024'), [])
  const url = new URL(atlasShareHref(atlasViewHref('?atlas=' + id + '&rok=2024&warstwy=rowery')), origin)
  assert.equal(url.pathname, '/udostepnij/mapa/' + id)
  const view = resolvePageView(url.pathname, url.search)
  assert.deepEqual(readAtlasLayers(view.search), ['rowery'])
  assert.equal(readAtlasYear(view.search), '2024')
}
assert(!all('rowery').includes('rysy'))
assert.equal(all('zdjecia').matches.size, 41)
assert(all('zdjecia').includes('hungaroring'))
assert(!all('zdjecia').includes('toubkal'), 'Film frames do not qualify as photographs')
assert(all('zdjecia').includes('gerlach'))
assert(!filterAtlasLayers(['zdjecia'], '2025').matches.has('gerlach'))
assert.deepEqual(filterAtlasLayers(['3d'], '2024').matches, new Set(['gerlach']))
assert.deepEqual(filterAtlasLayers(['3d'], '2026').matches, new Set(['gerlach', 'rysy', 'dufourspitze', 'grossglockner', 'triglav']))
assert.deepEqual(filterAtlasLayers(['szczyty'], 'undated').matches, new Set(['szatan', 'wysoka']))

// Route-linked pins are not route totals. A recording may visit multiple places,
// and the catalogue also contains walks without a dedicated summit marker.
const regions = ['tatry', 'alpy', 'gorce', 'morocco-atlas']
assert.equal(catalog.length, 43)
assert.equal(all('trasy').matches.size, 45)
for (const year of ['all', '2024', '2025', '2026', 'undated']) {
  const tracks = regions.flatMap(scope => layerTracks(scope, year))
  assert.equal(tracks.length, ids(tracks).size, 'No duplicate recordings across distinct areas')
  assert.deepEqual(ids(tracks), ids(catalog.filter(row => year === 'all' || row.sortDate.startsWith(year))))
  const climbed = summits.filter(s => s.ascents.some(a => year === 'all' || (a.year || 'undated') === year))
  assert.deepEqual(filterAtlasLayers(['szczyty'], year).matches, ids(climbed))
  if (year !== 'all') assert.equal(filterAtlasLayers(['plany'], year).matches.size, 0)
  if (year !== 'all' && year !== '2024') assert.equal(filterAtlasLayers(['rowery'], year).matches.size, 0)
  for (const [id, keys] of atlasLayerIndex(year)) {
    const { galleries } = getAtlasMaterials(id, year)
    assert.equal(keys.includes('zdjecia'), galleries.some(g => g.mediaKind !== 'video-frames' && g.photos.length > 0), id)
  }
  const singles = layerKeys.map(key => filterAtlasLayers([key], year))
  for (let mask = 1; mask < 2 ** layerKeys.length; mask++) {
    const active = layerKeys.filter((_, i) => mask & (1 << i))
    const combined = filterAtlasLayers(active, year)
    const union = new Set(singles.flatMap((f, i) => mask & (1 << i) ? [...f.matches] : []))
    assert.deepEqual(combined.matches, union, 'Multiple layers use OR, without duplicates')
    assert.deepEqual(new Set(combined.inArea('world')), union)
    const total = layerRegions(combined, 'world').reduce((n, r) => n + r.count, 0)
    assert.equal(total, union.size, 'Border summits must not be counted twice')
  }
}
console.log('PASS: 6 layers, 315 year/layer combinations, 43 GPX recordings, 9 cycling places without GPX, share and camera round trips.')
