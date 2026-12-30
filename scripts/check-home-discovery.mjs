import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { comparisonPreview, homeUpdateArchive, homeUpdates } from '../src/data/homeUpdates.js'
import { searchSite } from '../src/data/siteSearch.js'
import { searchPhotos, searchModels, shortcuts } from '../src/data/discoverySearch.js'
import { photoGalleries } from '../src/data/galleryData.js'
import { galleryHref } from '../src/data/galleryNavigation.js'
import { linkedPhotoIndex, photoViewId } from '../src/data/photoView.js'
import { photoEdits, editHref } from '../src/data/photoSettings.js'
import { wallpaperHref } from '../src/data/wallpapers.js'
import { terrainForSummit } from '../src/data/summitTerrains.js'

const galleries = new Map(photoGalleries.map(g => [galleryHref(g), g]))
assert.equal(searchPhotos.length, photoGalleries.flatMap(g => g.photos).length)
assert.equal(new Set(searchPhotos.map(p => p.href)).size, searchPhotos.length)
for (const item of searchPhotos) {
  const { pathname, search } = new URL(item.href, 'https://www.cinekzielu.pl')
  const gallery = galleries.get(pathname)
  assert(gallery, pathname)
  const photo = gallery.photos[linkedPhotoIndex(gallery.photos, search)]
  assert(photo && photo.alt === item.title && item.title, item.id)
  const id = photoViewId(photo)
  assert.equal(item.id, 'photo:' + id)
  assert(existsSync('public' + item.image), item.image)
  const expected = [photoEdits.some(edit => edit.id === id) && editHref(id), wallpaperHref(photo)]
  assert.deepEqual(item.actions.map(action => action.href), expected.filter(Boolean))
}
for (const [q, id] of Object.entries({
  tapety:'feature:wallpapers', 'wystawa fotografii':'feature:exhibition', portfolio:'feature:portfolio',
  'przed i po':'feature:before', obrobka:'feature:before', 'gory w liczbach':'feature:stats',
  'Dufourspitze 3D':'model:dufourspitze', '3 D Großglockner':'model:grossglockner',
})) assert.equal(searchSite(q)[0]?.id, id, q)
assert.deepEqual(searchSite('koziorozec'), searchSite('Koziorożec'))
assert(searchSite('koziorozec').some(item => item.kind === 'photo'))
assert.equal(searchSite('przed i po').length, photoEdits.length + 1)
for (const m of searchModels) {
  assert(searchSite(m.title).some(item => item.viewer === m.viewer))
  for (const { year } of terrainForSummit(m.summitId).visits) {
    const result = searchSite(m.title + ' ' + year).find(row => row.id === m.id)
    assert.equal(result?.viewer, terrainForSummit(m.summitId, year).viewer)
    assert(result.href.endsWith('?rok=' + year + '#model-3d'))
  }
}
assert.equal(searchSite('Gerlach 3D 2026').find(item => item.kind === 'model')?.viewer, '/alpy-3d/index.html#gerlach-zima-2026')
assert.equal(homeUpdates.length, 3)
assert.deepEqual(homeUpdates, homeUpdateArchive.slice(0, 3))
const gerlach = homeUpdates[0]
assert.equal(gerlach.href, '/wyprawy/gerlach-zima-2026')
assert.equal(gerlach.publishedAt, '2026-12-29')
assert.equal(gerlach.description, 'Trzeci raz na Gerlachu, drugi raz zimą.')
assert.equal(gerlach.photo.src, galleries.get('/galerie/gerlach-zima-2026').coverImage)
assert(!shortcuts.some(item => item.id === 'studio'))
assert(!homeUpdates.some(item => item.id === 'photo-studio'))
assert(homeUpdates.some(item => item.id === 'alps-exhibition' && item.href === shortcuts.find(s => s.id === 'exhibition').href))
assert(photoEdits.some(edit => edit.id === comparisonPreview.photoId))
assert.equal(editHref(comparisonPreview.photoId), comparisonPreview.href)
for (const [i, update] of homeUpdates.entries()) {
  assert.equal(new Date(update.publishedAt).toISOString().slice(0, 10), update.publishedAt)
  if (i) assert(update.publishedAt <= homeUpdates[i - 1].publishedAt)
  assert(existsSync('public' + (update.photo?.src || update.thumbnail)), update.id)
}
console.log('Home preview, search and direct links verified:', searchPhotos.length, 'photos,', searchModels.length, 'models,', shortcuts.length, 'shortcuts')
