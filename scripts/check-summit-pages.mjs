import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { summits } from '../src/data/summits.js'
import { summitPages, findSummitPage, summitPageHref, summitPageMapHref, summitPageListHref, readSummitPageYear, getSummitPageContent } from '../src/data/summitPages.js'
import { summitRoutes } from '../src/data/relatedRoutes.js'
import { alpsEpisodes } from '../src/data/alpsEpisodes.js'
import { tripRoutes } from '../src/data/tripRoutes.js'

assert.deepEqual(summitPages.map(page => page.id), ['gerlach', 'baranie-rogi', 'dufourspitze', 'lomnica', 'wysoka', 'rysy', 'triglav', 'grossglockner'])
for (const page of summitPages) {
  assert.equal(page.summit, summits.find(summit => summit.id === page.id))
  assert.equal(summitPageHref(page.id), page.path)
  assert(page.coverLabel)
  assert(existsSync(`public${page.cover.src}`), page.cover.src)
  const content = getSummitPageContent(page.id)
  assert.deepEqual(content.routes, summitRoutes(page.id))
  assert.deepEqual(new Set(content.ascents.map(ascent => ascent.evidence)), new Set(page.summit.ascents.map(ascent => ascent.evidence)))
  for (const year of ['2024', '2025', '2026']) {
    const filtered = getSummitPageContent(page.id, year)
    assert(filtered.ascents.every(ascent => ascent.year === year))
    assert(filtered.trips.every(trip => String(trip.year) === year))
    assert(filtered.routes.every(route => route.sortDate.startsWith(year)))
    for (const film of filtered.films) assert(filtered.ascents.some(ascent => ascent.filmIds.includes(film.youtubeId)))
    assert.equal(new URL(summitPageMapHref(page.id, year), 'https://example.test').searchParams.get('rok'), year)
    assert.equal(new URL(summitPageListHref(page.id, year), 'https://example.test').hash, filtered.ascents.length ? `#szczyt-${page.id}` : '')
  }
}
assert.equal(findSummitPage('not-a-summit'), undefined)
assert.equal(summitPageHref('not-a-summit'), null)
assert.equal(getSummitPageContent('not-a-summit'), null)
assert.equal(readSummitPageYear('?rok=2025'), '2025')
assert.equal(readSummitPageYear('?rok=1999'), 'all')
assert.equal(readSummitPageYear('?rok=unknown'), 'unknown')
assert.equal(readSummitPageYear('?rok=undated'), 'unknown')
assert.equal(summitPageHref('gerlach', 'undated'), '/szczyty/gerlach?rok=unknown')
assert.equal(summitPageHref('gerlach', 'bad'), '/szczyty/gerlach')
assert.equal(summitPageMapHref('gerlach', 'unknown'), '/mapa?atlas=gerlach&rok=undated')
const olderDufour = getSummitPageContent('dufourspitze', '2025')
assert.equal(olderDufour.year, '2025')
assert.deepEqual([olderDufour.ascents.length, olderDufour.trips.length, olderDufour.films.length, olderDufour.routes.length], [0, 0, 0, 0])
const gerlach2024 = getSummitPageContent('gerlach', '2024')
assert.equal(gerlach2024.ascents[0].season, null)
assert.equal(gerlach2024.trips.length, 0)
assert.equal(gerlach2024.films.length, 0)
const dufour = getSummitPageContent('dufourspitze')
assert.equal(dufour.ascents[0].date, '18–28 sierpnia 2026')
assert.equal(dufour.trips[0].href, '/wyprawy/alpy-2026#alpy-dufourspitze')
assert.equal(dufour.films[0].format, 'Zwiastun')
assert(dufour.trips[0].scope.includes('całą wyprawę'))

const lomnica = getSummitPageContent('lomnica', '2025')
assert.deepEqual(lomnica.films.map(film => film.youtubeId), ['zb8zqv8gpZk'])
assert.equal(lomnica.trips[0].href, '/wyprawy/durny-lomnica-2025#kadry')
assert(lomnica.routes.some(route => route.id === 'lomnica-2025'))

const winterWysoka = getSummitPageContent('wysoka', 'unknown')
assert.equal(winterWysoka.ascents.length, 1)
assert.equal(winterWysoka.ascents[0].year, null)
assert.equal(winterWysoka.ascents[0].season, 'zima')
assert.deepEqual(winterWysoka.films.map(film => film.youtubeId), ['jTsfNdsWHxg'])
assert.equal(winterWysoka.routes.length, 0)
assert.equal(winterWysoka.trips.length, 0)
const wysoka2025 = getSummitPageContent('wysoka', '2025')
assert.equal(wysoka2025.films.length, 0)
assert(wysoka2025.routes.some(route => route.id === 'wysoka-2025'))
assert.equal(getSummitPageContent('wysoka', '2026').films.length, 0)

const rysy = getSummitPageContent('rysy')
assert.equal(rysy.summit.altitude, 2499)
assert(rysy.summit.heightNote.includes('granicznego'))
assert.equal(rysy.trips[0].href, '/wyprawy/wysoka-ganek-rysy-2026#zdjecia')
assert(rysy.routes.some(route => route.id === 'ganek-wysoka-rysy'))
assert.equal(rysy.films.length, 0)

for (const [id, height, count, moment, photoCount] of [['triglav', 2864, 6, 1478, 6], ['grossglockner', 3798, 7, 1665, 4]]) {
  const { summit, stage, ascents, films, routes, coverHref } = getSummitPageContent(id, '2026')
  assert.equal(summit.altitude, height)
  assert.equal(ascents[0].date, '18–28 sierpnia 2026')
  assert.equal(ascents[0].tripHref, alpsEpisodes[id].expeditionHref)
  assert.equal(stage.episode, alpsEpisodes[id])
  assert.deepEqual(films.map(film => film.youtubeId), [stage.episode.youtubeId])
  assert.equal(stage.episode.chapters.length, count)
  assert(stage.episode.chapters.some(chapter => chapter.seconds === moment))
  assert.equal(stage.gallery.photos.length, photoCount)
  assert(stage.gallery.photos.every(photo => existsSync(`public${photo.full}`)))
  assert.equal(coverHref, stage.episode.galleryHref)
  assert.equal(stage.routeId, id)
  assert.equal(routes[0].id, id)
  assert(tripRoutes[id].peaks.some(peak => peak.id === id && peak.altitude === height))
}
console.log('Summit pages OK: eight existing peaks, original dates, stage photos, episode chapters and GPX.')
