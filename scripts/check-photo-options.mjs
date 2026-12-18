import assert from 'node:assert/strict'
import { galleryData } from '../src/data/galleryData.js'
import { photoContext } from '../src/data/photoContext.js'
import { photoSettings } from '../src/data/photoSettings.js'
import { photoViewId } from '../src/data/photoView.js'
import { terrainForSummit } from '../src/data/summitTerrains.js'
import { romaniaStory } from '../src/data/romaniaStory.js'
import { wallpaperById, wallpaperHref } from '../src/data/wallpapers.js'
import { getAtlasMaterials } from '../src/data/atlasContent.js'

const shots = new Set(), models = new Set()
let comparisons = 0, mapped = 0, terrainCount = 0
for (const gallery of galleryData.filter(g => g.status === 'published')) {
  for (const [i, photo] of gallery.photos.entries()) {
    const source = photoContext(photo)
    if (gallery.mediaKind === 'video-frames') {
      assert.equal(source, null)
      continue
    }
    const id = photoViewId(photo)
    const map = new URL(source.map, 'https://www.cinekzielu.pl')
    const place = map.searchParams.get('atlas')
    assert.equal(map.searchParams.get('warstwy'), 'zdjecia')
    assert(getAtlasMaterials(place).galleries.some(g => g.id === gallery.id))
    assert.equal(source.trip.split('#')[0], '/wyprawy/' + gallery.id)
    mapped++
    if (gallery.id === 'rumunia-2024') {
      const stop = romaniaStory.find(item => item.rows.flat().includes(i+1))
      assert.equal(place, stop.id)
      assert(source.trip.endsWith(stop.href))
    }
    if (photoSettings(photo)?.comparison) comparisons++
    assert.equal(wallpaperHref({ ...photo }), source.wallpaper?.href ?? null)
    if (source.wallpaper) {
      const { device, theme, href } = source.wallpaper
      assert.equal(theme[device].photo.full, photo.full)
      assert.equal(href, '/fotografia?tapeta=' + id + '#tapety')
      assert.equal(wallpaperById(id).device, device)
      assert(!shots.has(id))
      shots.add(id)
    }
    if (source.terrain) {
      const { summitId, year } = source.terrain
      const model = terrainForSummit(summitId, year)
      assert(model?.viewer && source.terrain.label.endsWith(' w 3D'))
      if (summitId === 'matterhorn') {
        assert(['alpy-2026-01','alpy-2026-15'].includes(id))
        assert.equal(year, 'all')
        assert.equal(place, 'dufourspitze')
        assert(!model.visits.length)
      } else if (summitId === 'rysy') {
        assert.equal(gallery.id, 'wysoka-ganek-rysy-2026')
      } else assert.equal(place, summitId)
      models.add(summitId)
      terrainCount++
    }
  }
}
assert.equal(shots.size, 10)
assert.equal(comparisons, 5)
assert.equal(wallpaperById('__proto__'), null)
assert.equal(wallpaperHref({full:'/example/alpy-2026-25.webp'}), null)
assert.equal(wallpaperById('alpy-2026-25').device, 'komputer')
assert.equal(wallpaperById('alpy-2026-24').device, 'telefon')
assert.deepEqual([...models].sort(), ['dufourspitze','grossglockner','matterhorn','rysy','triglav'])
console.log(mapped, 'gallery and trip photos with map links,', terrainCount, 'with related models,', comparisons, 'comparisons,', shots.size, 'wallpapers')
