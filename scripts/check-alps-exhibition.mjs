import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { alpsExhibition, alpsExhibitionHref, alpsExhibitionIndex } from '../src/data/alpsExhibition.js'
import { alpsStory, alpsStoryGallery, alpsStoryHash } from '../src/data/alpsStory.js'
import stages from '../src/data/alpsPhotoStages.json' with { type: 'json' }
import { resolveFilmLink } from '../src/data/videoPlayer.js'
import { photoSharePath } from '../src/data/sharePages.js'
import { WALL_HEIGHT, WALL_WIDTH } from '../src/data/photoWall.js'

const index = href => alpsExhibitionIndex(new URL(href, 'https://www.cinekzielu.pl').searchParams)
assert.equal(index('/fotografia/sciana'), null)
assert.equal(index('/fotografia/sciana?uklad=old'), null)
assert.equal(index('/fotografia/sciana?etap=dufourspitze'), null)
assert.equal(index('/fotografia/sciana?wystawa=alpy&etap=invalid'), 0)
assert.equal(index(alpsExhibitionHref()), 0)
assert.deepEqual(alpsExhibition.map(w => w.id), ['triglav', 'grossglockner', 'dufourspitze', 'grauspitz', 'zugspitze'])
const photos = new Set()

function verifyHang(frames) {
  const scaleY = WALL_HEIGHT / WALL_WIDTH
  for (const [i, frame] of frames.entries()) {
    const { x, y, width, height } = frame
    assert(width > 0 && height > 0 && Math.min(x, 100 - x) > width / 2)
    assert(Math.min(y, 100 - y) * scaleY > height / 2)
    for (const other of frames.slice(0, i)) {
      assert(Math.abs(other.x - x) > (other.width + width) / 2 ||
        Math.abs(other.y - y) * scaleY > (other.height + height) / 2)
    }
  }
}

for (const [i, wall] of alpsExhibition.entries()) {
  const chapter = alpsStory[i]
  const { stage } = wall
  assert.equal(index(alpsExhibitionHref(wall.id)), i)
  assert.equal(stage.altitude, chapter.altitude)
  assert.equal(stage.country, chapter.country)
  assert.equal(stage.trip, '/wyprawy/alpy-2026' + alpsStoryHash(chapter))
  const day = stages.find(item => stage.gallery === '/galerie/alpy-2026?etap=' + item.id)
  assert.equal(day.routeId, chapter.id)
  assert.equal(stage.date, day.date + ' ' + alpsStoryGallery.year)
  assert.equal(stage.episode, chapter.episode)
  if (stage.episode) assert.equal(resolveFilmLink(stage.episode.youtubeUrl)?.film.youtubeId, stage.episode.youtubeId)
  for (const { photo } of wall.pictures) {
    assert(day.photos.includes(alpsStoryGallery.photos.indexOf(photo) + 1))
    assert(!photos.has(photo.full))
    photos.add(photo.full)
    for (const path of [photo.src, photo.mobileSrc, photo.full]) assert(existsSync('public' + path), path)
    assert(photoSharePath(stage.galleryId, photo)?.startsWith('/udostepnij/zdjecie/alpy-2026/'))
  }
  verifyHang(wall.pictures)
  verifyHang(wall.pictures.map(p => p.compact || p))
}
assert.equal(photos.size, 14)
console.log('PASS: five Across the Alps walls, 14 distinct photos and their source galleries, both layouts, stage URLs and published films.')
