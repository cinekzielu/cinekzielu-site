import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { summits } from '../src/data/summits.js'
import { summitPages, findSummitPage, summitPageHref, summitPageMapHref, summitPageListHref, readSummitPageYear, getSummitPageContent } from '../src/data/summitPages.js'
import { summitRoutes, summitCompareLink } from '../src/data/relatedRoutes.js'
import { galleryContext } from '../src/data/galleryOpening.js'
import alpsPhotoStages from '../src/data/alpsPhotoStages.json' with { type: 'json' }
import { alpsEpisodes } from '../src/data/alpsEpisodes.js'
import { alpsStory } from '../src/data/alpsStory.js'
import { alpsPhotoStory } from '../src/data/storyPhotoGroups.js'
import { tripRoutes } from '../src/data/tripRoutes.js'
import { sitePages } from '../src/data/siteMetadata.js'
import { siteSearchIndex } from '../src/data/siteSearch.js'

assert.deepEqual(summitPages.map(page => page.id), [
  'gerlach', 'baranie-rogi', 'dufourspitze', 'lomnica', 'wysoka', 'rysy', 'triglav', 'grossglockner',
  'krywan', 'koscielec', 'zabi-kon', 'grauspitz', 'zugspitze', 'konczysta', 'swinica', 'szpiglasowy-wierch',
])
for (const page of summitPages) {
  assert.equal(page.summit, summits.find(summit => summit.id === page.id))
  assert.equal(summitPageHref(page.id), page.path)
  assert(page.coverLabel)
  assert(existsSync(`public${page.cover.src}`), page.cover.src)
  const content = getSummitPageContent(page.id)
  const result = siteSearchIndex.find(entry => entry.id === `place:${page.id}`)
  assert.equal(result.href, page.path)
  assert(result.actions.some(action => action.href === summitPageMapHref(page.id)))
  assert.equal(sitePages.filter(item => item.path === result.href).length, 1)
  assert.deepEqual(content.routes, summitRoutes(page.id))
  assert.deepEqual(new Set(content.ascents.map(ascent => ascent.evidence)), new Set(page.summit.ascents.map(ascent => ascent.evidence)))
  for (const year of ['2024', '2025', '2026']) {
    const filtered = getSummitPageContent(page.id, year)
    assert(filtered.ascents.every(ascent => ascent.year === year))
    assert(filtered.trips.every(trip => String(trip.year) === year))
    if (!filtered.trips.length) assert.equal(filtered.stage, null)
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
const dufourChapter = alpsStory.find(chapter => chapter.id === 'dufourspitze')
assert.equal(dufour.summit.altitude, 4634)
assert(dufour.stage, 'Photos, confirmed totals and GPX must be available without an episode')
assert.equal(dufour.stage.episode, null, 'The Dufour stage is available before its episode')
assert.equal(dufour.stage.routeId, 'dufourspitze')
assert.equal(dufour.stage.galleryHref, '/szczyty/dufourspitze#materialy')
assert.equal(dufour.coverHref, dufour.stage.galleryHref)
assert.deepEqual(dufour.routes.map(route => route.id), ['dufourspitze'])
assert.deepEqual(dufour.films.map(film => film.format), ['Zwiastun'], 'The expedition trailer remains separate from the pending episode')
assert.deepEqual(dufour.stage.stats, {
  distance: 50.26, ascent: 4127, movingTime: '24:24:59', note: dufourChapter.statsNote,
}, 'Use the confirmed three-day totals, not distances recalculated from GPX')
assert.deepEqual(dufour.stage.days.map(day => day.id), ['dufour-podejscie', 'dufour-szczyt', 'dufour-powrot'])
assert.deepEqual(dufour.stage.days.map(day => day.photos.length), [14, 15, 9])
for (const [index, day] of dufour.stage.days.entries()) {
  const group = alpsPhotoStory[day.id]
  assert.equal(day.date, group.date)
  assert.equal(day.dateLabel, group.dateLabel)
  assert.equal(day.title, dufourChapter.days[index].title)
  assert.equal(day.description, dufourChapter.days[index].description)
  assert.equal(day.galleryHref, `/galerie/alpy-2026?etap=${day.id}`)
  assert.deepEqual(day.photos, group.photos, `${day.id}: reuse all existing photos in their original order`)
  for (const photo of day.photos) {
    for (const field of ['src', 'full', 'mobileSrc']) assert(existsSync(`public${photo[field]}`), `${day.id}: ${field} ${photo[field]}`)
  }
}
assert.equal(dufour.stage.gallery.photos.length, 38)
assert.equal(new Set(dufour.stage.gallery.photos.map(photo => photo.full)).size, 38, 'No duplicates across the three days')
assert.deepEqual(dufour.stage.gallery.photos, dufour.stage.days.flatMap(day => day.photos))
assert.equal(getSummitPageContent('dufourspitze', '2026').stage, dufour.stage)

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

for (const [id, year, date, photoCount, filmIds] of [
  ['krywan', '2025', '21 września 2025', 8, []],
  ['koscielec', '2026', '7 marca 2026', 17, ['rs4zN-7f60Q', 'QRSSYlhRGMM']],
  ['zabi-kon', '2026', '19 września 2026', 13, ['0YhbiEncSmo']],
  ['konczysta', '2026', '8 lutego 2026', 24, ['7x1YlCGZvtI']],
]) {
  const page = getSummitPageContent(id, year)
  const tripId = `${id}-${year}`
  assert.deepEqual(page.ascents.map(ascent => ascent.date), [date])
  assert.equal(page.ascents[0].tripHref, `/wyprawy/${tripId}`)
  assert.deepEqual(page.trips.map(trip => trip.href), [`/galerie/${tripId}`])
  assert.equal(page.trips[0].gallery.photos.length, photoCount)
  assert.deepEqual(page.routes.map(route => route.id), [tripId])
  assert.deepEqual(page.films.map(film => film.youtubeId), filmIds)
  assert.equal(sitePages.find(item => item.path === page.path).image.src, page.cover.full)
}
assert.equal(getSummitPageContent('konczysta').ascents[0].season, 'zima')

for (const [id, date, photoCount, routeId, filmIds] of [
  ['swinica', '19–20 lipca 2025', 8, 'swinica-2025', ['BJC4tc71d50']],
  ['szpiglasowy-wierch', '14 sierpnia 2025', 15, 'szpiglasowy-2025', []],
]) {
  const page = getSummitPageContent(id)
  assert.deepEqual(page.years, ['2026', '2025'])
  assert.equal(page.coverTripId, `${id}-2025`)
  assert.deepEqual(page.routes.map(row => row.id), ['liptowskie-mury-2026', routeId])
  const compare = new URL(summitCompareLink(id, ...page.routes.map(row => row.id)), 'https://example.test')
  assert.equal(compare.searchParams.get('dzienB'), id === 'swinica' ? '2' : null)
  for (const [year, when, tripId, count, route, films] of [
    ['2025', date, `${id}-2025`, photoCount, routeId, filmIds],
    ['2026', '6 czerwca 2026', 'liptowskie-mury-2026', 21, 'liptowskie-mury-2026', ['ITjvjmavnNs']],
  ]) {
    const filtered = getSummitPageContent(id, year)
    assert.deepEqual(filtered.ascents.map(a => [a.date, a.tripHref]), [[when, `/wyprawy/${tripId}`]])
    assert.deepEqual(filtered.trips.map(t => [t.href, t.gallery.photos.length]), [[`/galerie/${tripId}`, count]])
    assert.deepEqual(filtered.routes.map(row => row.id), [route])
    assert.deepEqual(filtered.films.map(film => film.youtubeId), films)
    assert(!filtered.description.includes(year === '2026' ? '2025' : '2026'))
    assert(galleryContext(filtered.trips[0].gallery).pages.some(p => p.href === summitPageHref(id, year)))
  }
}
const krywan = getSummitPageContent('krywan')
const krywanLandscapes = ['02', '03', '05', '06', '07', '08', '09', '10'].map(number =>
  `/assets/photos/galleries/krywan-2025/krywan-2025-${number}.webp`)
assert.deepEqual(krywan.trips[0].gallery.photos.map(photo => photo.full).sort(), krywanLandscapes, 'Only the approved Krywań landscapes')
assert.deepEqual(getSummitPageContent('koscielec').years, ['2026', '2024'])
const koscielec2024 = getSummitPageContent('koscielec', '2024')
assert.deepEqual(koscielec2024.ascents.map(ascent => [ascent.date, ascent.season]), [['4 sierpnia 2024', null]])
assert.deepEqual(koscielec2024.routes.map(route => route.id), ['koscielec-orla-2024'])
assert.equal(koscielec2024.trips.length, 0)
assert.equal(koscielec2024.films.length, 0)
assert.doesNotMatch(koscielec2024.description, /2026|Zaruskiego/)
assert.equal(getSummitPageContent('koscielec', '2026').ascents[0].season, 'zima')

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
  assert.equal(stage.galleryHref, `/galerie/alpy-2026?etap=${id}`)
  assert.equal(stage.galleryHref, stage.episode.galleryHref)
  assert.equal(coverHref, stage.galleryHref)
  assert.equal(stage.routeId, id)
  assert.equal(routes[0].id, id)
  assert(tripRoutes[id].peaks.some(peak => peak.id === id && peak.altitude === height))
}
for (const [id, number, country, count] of [['grauspitz', '04', 'Liechtenstein', 4], ['zugspitze', '05', 'Niemcy', 2]]) {
  const { stage, cover, ascents, trips, routes, films } = getSummitPageContent(id, '2026')
  const photos = alpsPhotoStages.find(s => s.id === id)
  assert.equal(stage.number, number)
  assert.equal(stage.country, country)
  assert.equal(stage.episode, null)
  assert.deepEqual(films.map(film => [film.format, film.youtubeId]), [['Zwiastun', 'l3KltGrKz2U']])
  assert.deepEqual(ascents.map(a => [a.date, a.tripHref]), [['18–28 sierpnia 2026', `/wyprawy/alpy-2026#alpy-${id}`]])
  assert.deepEqual(routes.map(row => row.id), [id])
  assert.equal(stage.routeId, id)
  assert.equal(stage.galleryHref, `/galerie/alpy-2026?etap=${id}`)
  assert.equal(trips[0].href, stage.galleryHref)
  assert.equal(stage.gallery.photos.length, count)
  assert.deepEqual(stage.gallery.photos, photos.photos.map(n => trips[0].gallery.photos[n - 1]))
  assert(stage.gallery.photos.includes(cover) && cover.width > cover.height)
  assert(stage.gallery.photos.every(photo => existsSync(`public${photo.full}`)))
  assert.equal(galleryContext(stage.gallery, photos).pages[0].href, summitPageHref(id, '2026'))
}
console.log(`Summit pages OK: ${summitPages.length} peaks, five Alps stages, two Liptowskie Mury comparisons, original dates, media by year and GPX.`)
