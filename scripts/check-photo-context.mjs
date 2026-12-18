import assert from 'node:assert/strict'
import { photoGalleries } from '../src/data/galleryData.js'
import { getAtlasMaterials } from '../src/data/atlasContent.js'
import { photoContext } from '../src/data/photoContext.js'

const photos = new Set()
for (const gallery of photoGalleries) {
  for (const photo of gallery.photos) {
    const context = photoContext(photo)
    assert.equal(context.trip.split('#')[0], '/wyprawy/' + gallery.id)
    const params = new URL(context.map, 'https://www.cinekzielu.pl').searchParams
    assert.equal(params.get('warstwy'), 'zdjecia')
    assert(getAtlasMaterials(params.get('atlas')).galleries.some(g => g.id === gallery.id), context.label)
    photos.add(photo.full)
  }
}
assert.equal(photoContext({full: 'unknown'}), null)
console.log(photos.size, 'linked photographs')
