import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { photoGalleries } from '../src/data/galleryData.js'
import { wallpaperFormats, wallpaperSets } from '../src/data/wallpapers.js'
import { wallpaperCrop } from '../src/exportWallpaper.js'

const photos = new Set(photoGalleries.flatMap(gallery => gallery.photos.map(photo => photo.full)))
assert.equal(wallpaperSets.length, 5)
assert.equal(new Set(wallpaperSets.map(item => item.title)).size, wallpaperSets.length)
assert.deepEqual([wallpaperFormats.komputer.width, wallpaperFormats.komputer.height], [1920, 1080])
assert.deepEqual([wallpaperFormats.telefon.width, wallpaperFormats.telefon.height], [1080, 1920])
const shots = new Set()
for (const set of wallpaperSets) {
  for (const [device, format] of Object.entries(wallpaperFormats)) {
    const { photo, position } = set[device]
    assert(photos.has(photo.full) && !shots.has(photo.full))
    assert(set.gallery.photos.includes(photo))
    assert(!set.gallery.mediaKind || set.gallery.mediaKind === 'photos')
    assert(photo.width > 0 && photo.height > 0)
    assert.equal(photo.height > photo.width, device === 'telefon')
    assert(position >= 0 && position <= 100)
    assert(photo.mobileSrc && photo.src)
    assert(existsSync('public' + photo.mobileSrc) && existsSync('public' + photo.src))
    shots.add(photo.full)
    const data = readFileSync('public' + photo.full)
    assert.equal(data.toString('ascii', 8, 12), 'WEBP')
    const kind = data.toString('ascii', 12, 16)
    assert(['VP8X', 'VP8 '].includes(kind))
    const [width, height] = kind === 'VP8X'
      ? [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1]
      : [data.readUInt16LE(26), data.readUInt16LE(28)]
    const c = wallpaperCrop({ width, height }, format, position)
    assert(c.width >= format.width && c.height >= format.height, 'Upscaling ' + photo.full)
    assert(c.x >= 0 && c.y >= 0 && c.x + c.width <= width && c.y + c.height <= height)
    assert(Math.abs(c.width / c.height - format.width / format.height) < 1e-6)
  }
}
assert.equal(shots.size, 10)
assert.equal(wallpaperSets[2].komputer.label, 'Alpy Julijskie')
assert.match(wallpaperSets[2].komputer.photo.full, /alpy-2026-02\.webp$/)
assert.equal(wallpaperSets[2].telefon.label, 'Zugspitze')
assert.match(wallpaperSets[2].telefon.photo.full, /alpy-2026-48\.webp$/)
console.log(shots.size, 'wallpapers from published photos, mobile previews and 16:9 / 9:16 crops without upscaling')
