import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { atlasPhotoPlaces } from '../src/data/atlasPhotos.js'
import { filterAtlasLayers } from '../src/data/atlasLayers.js'
import { galleryData } from '../src/data/galleryData.js'
import { isVideoCollection } from '../src/data/galleryNavigation.js'
import { packing, romaniaStory } from '../src/data/romaniaStory.js'
import { baraniePhotoStory } from '../src/data/storyPhotoGroups.js'
import stages from '../src/data/alpsPhotoStages.json' with { type: 'json' }

const published = galleryData.filter(g => g.status === 'published' && !isVideoCollection(g))
const originals = id => published.find(g => g.id === id).photos
const permitted = new Set([...published, ...baraniePhotoStory, packing].flatMap(g => g.photos.map(photo => photo.full)))
const sources = new Set()
const world = atlasPhotoPlaces('world', 'all')
for (const year of ['all', '2024', '2025', '2026', 'undated']) {
  const layer = filterAtlasLayers(['zdjecia'], year)
  for (const scope of ['world', 'tatry', 'alpy', 'romania', 'gorce', 'sicily', 'hungary', 'switzerland']) {
    const pins = atlasPhotoPlaces(scope, year)
    assert.deepEqual([...pins.keys()], layer.inArea(scope), scope + ' / ' + year)
    for (const [id, { photos, start }] of pins) {
      assert(photos[start]?.alt, 'Cover for ' + id)
      assert.equal(photos.length, new Set(photos.map(p => p.full)).size, 'Repeated photo in ' + id)
      for (const photo of photos) {
        assert(permitted.has(photo.full), 'Unapproved asset ' + photo.full)
        assert.match(photo.sourceHref, /^\/(wyprawy|galerie)\//)
        assert(photo.sourceLabel && photo.alt && photo.width && photo.height)
        for (const src of [photo.mobileSrc || photo.src, photo.src, photo.full]) {
          assert.match(src, /^\/assets\/photos\//)
          sources.add(src)
        }
      }
    }
  }
}
for (const src of sources) assert(existsSync('public' + src), 'Missing asset ' + src)
assert(world.has('gerlach') && !world.has('toubkal') && !world.has('matterhorn'))
assert(!atlasPhotoPlaces('tatry', '2025').has('baranie-rogi'), 'Winter video stills are not photographs')
assert(atlasPhotoPlaces('tatry', '2025').get('swinica').photos.every(photo => photo.sourceHref === '/galerie/swinica-2025'))
const files = id => world.get(id).photos.map(photo => photo.full)
assert.deepEqual(files('gerlach'), originals('gerlach-zima-2026').map(photo => photo.full))
assert(!atlasPhotoPlaces('tatry', '2025').has('gerlach'))
assert.deepEqual(files('krywan'), originals('krywan-2025').map(photo => photo.full))
for (const [id, day] of [['baranie-rogi', 0], ['lodowa-kopa', 1], ['lodowy-szczyt', 1]]) {
  assert.deepEqual(files(id), baraniePhotoStory[day].photos.map(photo => photo.full))
}
for (const id of new Set(stages.map(stage => stage.routeId).filter(Boolean))) {
  const entries = stages.filter(stage => stage.routeId === id)
  assert.deepEqual(files(id), entries.flatMap(stage => stage.photos.map(n => originals('alpy-2026')[n - 1].full)))
  assert(world.get(id).photos.every(photo => entries.some(stage => photo.sourceHref === '/galerie/alpy-2026?etap=' + stage.id)))
}
for (const stop of romaniaStory) {
  const { photos, start } = world.get(stop.id)
  assert(photos.every(p => p.sourceLabel.includes('dokumentacyjne') && p.sourceHref.endsWith(stop.href)))
  assert.deepEqual(files(stop.id), stop.cover ? stop.rows.flat().map(n => originals('rumunia-2024')[n - 1].full) : [packing.photos[0].full])
  assert.equal(photos[start].full, stop.cover ? originals('rumunia-2024')[stop.cover - 1].full : packing.photos[0].full)
}
console.log('PASS:', world.size, 'atlas photo places,', sources.size, 'local assets, year filters, stages, documentary photos and no video stills.')
