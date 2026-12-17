import assert from 'node:assert/strict'
import { access } from 'node:fs/promises'
import { romaniaStory, romaniaAtlasHref } from '../src/data/romaniaStory.js'
import { romaniaGallery } from '../src/data/romaniaGallery.js'
import { atlasTerrainProfile } from '../src/data/atlasTerrain.js'
import { galleryHref } from '../src/data/galleryNavigation.js'

const terrain = atlasTerrainProfile('romania')
assert.equal(romaniaStory.length, 9)
assert.deepEqual(new Set(romaniaStory.map(stop => stop.id)), new Set(terrain.locations.map(place => place.id)))
assert.deepEqual(romaniaStory.map(stop => stop.day), [6, 6, 7, 8, 9, 10, 10, 11, 12])
assert.equal(romaniaAtlasHref(), '/mapa?atlas=romania&warstwy=rowery')
assert.equal(galleryHref(romaniaGallery), '/wyprawy/rumunia-2024#zdjecia')
await access(new URL('../public/assets/photos/romania-pakowanie.webp', import.meta.url))

// All phone photos must remain in capture order. The packing photograph is separate.
const perDayCounts = [4, 2, 8, 2, 5, 5, 4]
const expectedDays = perDayCounts.flatMap((count, i) => Array(count).fill(i + 6))
const orderedPhotos = []
for (const stop of romaniaStory) {
  assert.equal(stop.href, '#rumunia-' + stop.id)
  assert.equal(romaniaAtlasHref(stop.id), '/mapa?atlas=' + stop.id + '&warstwy=rowery')
  assert.equal(stop.title, terrain.locationById[stop.id].name)
  assert.equal(stop.date, '2024-07-' + String(stop.day).padStart(2, '0'))
  assert.equal(stop.rows.length === 0, stop.id === 'cluj-napoca')
  if (stop.rows.length) assert(stop.rows.flat().includes(stop.cover))
  for (const n of stop.rows.flat()) {
    assert.equal(stop.day, expectedDays[n - 1])
    orderedPhotos.push(romaniaGallery.photos[n - 1].full)
  }
}
assert.deepEqual(orderedPhotos, romaniaGallery.photos.map(photo => photo.full))
assert.equal(new Set(orderedPhotos).size, 30)
console.log('PASS: Nine Romanian chapter links, correct photo days, 30 distinct chronological trip photos plus separate packing shot.')
