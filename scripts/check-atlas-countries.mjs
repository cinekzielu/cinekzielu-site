import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { countriesHref, countryPeakHref, countryPreview, countryView, visitedCountries } from '../src/data/atlasCountries.js'
import { atlasHref, atlasYears, getAtlasMaterials, hasAtlasMaterials, readAtlasYear, searchAtlasNodes } from '../src/data/atlasContent.js'
import { atlasTerrainProfile } from '../src/data/atlasTerrain.js'
import { atlasShareHref } from '../src/data/sharePages.js'
import { searchSite } from '../src/data/siteSearch.js'
import { filterSummits, readSummitFilters, summits } from '../src/data/summits.js'
import { getSummitPageContent, readSummitPageYear } from '../src/data/summitPages.js'
import { expeditionPages, findExpeditionPage } from '../src/data/expeditionPages.js'
import { linkedPhotoIndex } from '../src/data/photoView.js'
import { galleryHref, isVideoCollection } from '../src/data/galleryNavigation.js'
import { alpsPlaces } from '../src/data/alpsPlaces.js'
import stages from '../src/data/alpsPhotoStages.json' with { type: 'json' }
import { europeMapLabels } from '../src/data/europeMapLabels.js'
import africa from '../src/data/africaMapPaths.json' with { type: 'json' }

const index = visitedCountries()
const url = href => new URL(href, 'https://example.test')
const all = countryView(index, '?widok=kraje')
assert.deepEqual(all.countries.map(country => country.id).sort(), [
  'austria', 'germany', 'hungary', 'italy', 'liechtenstein', 'morocco', 'poland',
  'romania', 'slovakia', 'slovenia', 'switzerland',
])
assert.equal(all.tripCount, expeditionPages.length)
assert.equal(all.peakCount, summits.length)
assert(!all.countries.some(country => country.peaks.some(peak => peak.id === 'matterhorn')))
assert.equal(countryView(index, '?kraj=constructor&rok=2099').selected, undefined)
assert.equal(countryView(index, '?kraj=romania&rok=2026').selected, undefined)
assert.equal(countryView(index, '?kraj=morocco&rok=foo').year, 'all')
// Munich is a confirmed stop, not another summit, GPX, or gallery.
const germany = countryView(index, '?kraj=germany&rok=2025').selected
assert.deepEqual(germany.notes.map(place => place.id), ['monachium'])
assert.equal(germany.trips.length + germany.peaks.length, 0)
assert.equal(countryView(index, '?kraj=germany&rok=2026').selected.notes.length, 0)
assert.deepEqual(atlasYears('monachium'), ['2025'])
assert(hasAtlasMaterials('monachium', '2025'))
assert(!hasAtlasMaterials('monachium', '2026'))
assert(!atlasTerrainProfile('alpy').locationById.monachium)
const point = atlasTerrainProfile('germany').locationById.monachium
assert.deepEqual([point.lat, point.lng], [48.1768, 11.5591])
const city = getAtlasMaterials('monachium')
assert.equal(city.routes.length + city.photoCount + city.films.length + city.galleries.length, 0)
for (const query of ['München', 'Munich', 'Muzeum BMW', 'Monachium 2025', 'BMW Museum']) {
  assert(searchAtlasNodes(query).some(p => p.id === 'monachium'), query)
  assert.equal(searchSite(query)[0].href, '/mapa?atlas=monachium&rok=2025', query)
}
assert.equal(atlasShareHref(atlasHref(point.id, '2025')), '/udostepnij/mapa/monachium?rok=2025')
assert.deepEqual(countryView(index, '?rok=undated').countries.flatMap(c => c.peaks.map(p => p.id)).sort(), ['szatan', 'wysoka'])
const outlines = readFileSync(new URL('../src/assets/maps/europe-country-overlays.svg', import.meta.url), 'utf8')
for (const { id } of all.countries) {
  if (id === 'morocco') assert(africa.countries.some(c => c.atlasId === id && c.paths.length))
  else assert(europeMapLabels[id] && outlines.includes('id="' + id + '"'))
}

let links = 0
for (const year of ['all', ...index.years]) {
  const view = countryView(index, url(countriesHref(null, year)).search)
  assert.equal(view.year, year)
  for (const country of view.countries) {
    const { id, peaks, trips } = country
    assert.equal(countryView(index, url(countriesHref(id, year)).search).selected.id, id)
    assert.equal(readAtlasYear(url(atlasHref(id, year)).search), year)
    assert.equal(new Set(trips.map(trip => trip.id)).size, trips.length)
    assert.equal(new Set(peaks.map(peak => peak.id)).size, peaks.length)
    assert(trips.length || peaks.length || country.notes.length)
    for (const place of country.notes) {
      assert.equal(place.parent, id)
      assert(year === 'all' || place.note.year === year)
      assert.equal(readAtlasYear(url(atlasHref(place.id, place.note.year)).search), place.note.year)
      links++
    }
    for (const peak of peaks) {
      const target = url(countryPeakHref(peak, year))
      if (target.pathname === '/szczyty') {
        assert.equal(target.hash, '#szczyt-' + peak.id)
        assert(filterSummits(readSummitFilters(target.search)).some(row => row.id === peak.id))
      } else {
        assert.equal(target.pathname, '/szczyty/' + peak.id)
        assert(getSummitPageContent(peak.id, readSummitPageYear(target.search)).ascents.length)
      }
      links++
    }
    for (const trip of trips) {
      const page = findExpeditionPage(trip.id)
      assert.equal(url(trip.href).pathname, '/wyprawy/' + page.id)
      assert(year === 'all' || trip.year === year)
      assert.equal(trip.frames, isVideoCollection(page.gallery))
      for (const group of trip.groups) {
        assert(group.photos.length && group.photos.every(photo => page.gallery.photos.includes(photo)))
        if (trip.id === 'alpy-2026') {
          const stage = stages.find(item => item.id === url(group.href).searchParams.get('etap'))
          const place = alpsPlaces.find(place => place.parent === id)
          assert.equal(stage.routeId, place.id)
          assert.equal(trip.href, place.visit.href)
          assert.deepEqual(group.photos, stage.photos.map(n => page.gallery.photos[n - 1]))
        } else assert.equal(group.href, galleryHref(page.gallery))
        links++
      }
    }
    const preview = countryPreview(trips)
    assert.equal(preview.images.length > 0, trips.length > 0)
    if (trips.length) assert.equal(preview.frames, trips.every(trip => trip.frames))
    assert.equal(preview.images.length, new Set(preview.images.map(i => i.photo.full)).size)
    for (const { photo, href } of preview.images) {
      const group = trips.flatMap(t => t.groups).find(g => g.photos.includes(photo))
      assert(existsSync(new URL('../public' + (photo.mobileSrc || photo.src), import.meta.url)))
      assert(href.startsWith(group.href))
      if (!url(href).hash) assert.equal(linkedPhotoIndex(group.photos, url(href).search), group.photos.indexOf(photo))
      links++
    }
  }
}
console.log('Visited countries:', all.countries.length, 'countries,', all.tripCount, 'distinct trips,', all.peakCount, 'distinct peaks,', links, 'filtered links checked.')
