import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { getSeason, seasonYears } from '../src/data/seasons.js'
import { galleryHref } from '../src/data/galleryNavigation.js'
import { sitePages } from '../src/data/siteMetadata.js'

const paths = new Set(sitePages.map(page => page.path))
for (const year of seasonYears) {
  const season = getSeason(year)
  const { frames, hero, heroTrip, galleries, photos, films } = season
  assert.equal(frames.length, 4)
  assert.equal(frames[0].photo, hero)
  assert.equal(frames[0].trip, heroTrip)
  assert.equal(new Set(frames.slice(1).map(({ trip }) => trip.id)).size, 3)
  const shown = [...frames.map(({ photo }) => photo), ...photos]
  assert.equal(new Set(shown.map(photo => photo.full)).size, shown.length)
  for (const { trip, photo } of frames) {
    const { gallery } = trip
    assert.equal(String(trip.year), year)
    assert(galleries.includes(gallery) && gallery.photos.includes(photo))
    assert(!['video-frames', 'trip-photos'].includes(gallery.mediaKind))
    assert(photo.width > photo.height && photo.alt.trim())
    if (trip.id === 'krywan-2025') assert(photo.full.endsWith('/krywan-2025-06.webp'))
    for (const path of [photo.src, photo.full, photo.mobileSrc].filter(Boolean)) {
      assert(existsSync(new URL(`../public${path}`, import.meta.url)), path)
    }
    assert(paths.has(`/wyprawy/${trip.id}`), trip.id)
    assert(paths.has(galleryHref(gallery)), gallery.id)
    for (const film of gallery.films) {
      assert(films.some(item => item.expeditionId === trip.id && item.youtubeId === film.id), film.id)
    }
  }
  console.log(`PASS: ${year} · ${frames.length} photographs with trip, gallery and film links`)
}
