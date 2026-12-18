import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { photoViewId } from '../src/data/photoView.js'
import { photoGalleries } from '../src/data/galleryData.js'
import { portfolioPhotos } from '../src/data/portfolioData.js'
import { photoEdits, photoSettings } from '../src/data/photoSettings.js'

const photos = photoGalleries.flatMap(gallery => gallery.photos)
const supported = photos.filter(photo => photoSettings(photo))
assert.equal(supported.length, 31)
assert.equal(photoSettings(null), null)
assert.equal(photoSettings({ full:'/images/unknown.jpg' }), null)
assert.equal(photoSettings({ full:'/images/__proto__.jpg' }), null)
assert.equal(new Set(photoEdits.map(e => e.id)).size, 5)
assert.equal(supported.filter(photo => photoSettings(photo).comparison).length, 5)
for (const photo of supported) {
  const values = photoSettings(photo)
  assert.deepEqual(Object.keys(values).sort(), ['aperture','camera','comparison','focal','iso','lens','shutter'])
  assert(values.focal >= 18 && values.focal <= 50 && values.iso > 0 && values.aperture >= 2.8)
  assert.match(values.shutter, /^1\/\d+$/)
}
for (const { id } of photoEdits) {
  const photo = portfolioPhotos.find(p => photoViewId(p) === id)
  const gallery = photoGalleries.find(g => g.photos.some(p => p.full === photo.full))
  assert(gallery && gallery.mediaKind !== 'video-frames')
  assert.equal(photo.sourceHref, '/galerie/' + gallery.id)
  assert.equal(photoSettings(photo).comparison, '/fotografia?obrobka=' + id + '#obrobka')
  for (const edge of [800, 1600]) {
    const data = readFileSync(new URL('../public/assets/photos/before/' + id + '-' + edge + '.jpg',import.meta.url))
    assert.equal(data.readUInt16BE(),0xffd8)
    assert(data.length < 400000)
    assert(!/Exif\x00|ns\.adobe\.com|Photoshop 3\.0|<xmpmeta/.test(data.toString('latin1')))
    const start = data.indexOf(Buffer.from([0xff,0xc0]))
    assert(start >= 0)
    const w = data.readUInt16BE(start+7), h = data.readUInt16BE(start+5)
    assert.equal(Math.max(w,h),edge)
    assert(Math.abs(w/h - photo.width/photo.height) < .003)
  }
}
console.log('5 published pairs, 10 stripped responsive previews, 31 camera records')
