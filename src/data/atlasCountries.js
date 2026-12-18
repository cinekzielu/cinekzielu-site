import { atlasNodeById, getAtlasMaterials } from './atlasContent.js'
import { countryPlaceIds } from './placeGeography.js'
import { alpsPlaces } from './alpsPlaces.js'
import alpsStages from './alpsPhotoStages.json' with { type: 'json' }
import { expeditionHref, expeditionPages } from './expeditionPages.js'
import { galleryHref, galleryLinkLabel, isVideoCollection } from './galleryNavigation.js'
import { photoViewId } from './photoView.js'
import { summits } from './summits.js'
import { summitPageHref } from './summitPages.js'

// Only the days associated with a confirmed stage belong to that country.
// Transfers and breaks in the full album don't prove another visit.
function countryTrip(id, gallery) {
  const peak = alpsPlaces.find(place => place.parent === id && place.visit.expeditionId === gallery.id)
  const href = galleryHref(gallery)
  const groups = peak ? alpsStages.filter(stage => stage.routeId === peak.id).map(stage => ({
    label: stage.date, href: href + '?etap=' + stage.id, photos: stage.photos.map(n => gallery.photos[n - 1]),
  })) : [{ label: galleryLinkLabel(gallery), href, photos: gallery.photos }]
  return {
    id: gallery.id, year: String(gallery.year), title: peak ? 'Across the Alps · ' + peak.name : gallery.title,
    href: peak?.visit.href || expeditionHref(gallery), frames: isVideoCollection(gallery),
    cover: gallery.coverImage, groups,
  }
}

export const countriesHref = (id, year = 'all') => {
  const params = new URLSearchParams({ widok: 'kraje' })
  if (id) params.set('kraj', id)
  if (year !== 'all') params.set('rok', year)
  return '/mapa?' + params
}

export function countryPeakHref(peak, year) {
  const page = summitPageHref(peak.id, year)
  if (page) return page
  const params = new URLSearchParams({ q: peak.name })
  if (year !== 'all') params.set('rok', year === 'undated' ? 'unknown' : year)
  return '/szczyty?' + params + '#szczyt-' + peak.id
}

// Reuse the atlas membership (including border peaks), never the background
// outlines, a country's bounding box or a route passing through it.
export function visitedCountries() {
  const countries = Object.entries(countryPlaceIds).map(([id, places]) => {
    const { galleries, notes } = getAtlasMaterials(id)
    const trips = new Set(galleries.filter(g => g.status === 'published').map(g => g.id))
    return {
      id, name: atlasNodeById[id].name, notes,
      trips: expeditionPages.filter(trip => trips.has(trip.id)).map(trip => countryTrip(id, trip.gallery)),
      peaks: summits.filter(peak => places.includes(peak.id) && peak.ascents.length).sort((a, b) => b.altitude - a.altitude),
    }
  }).filter(country => country.trips.length || country.peaks.length || country.notes.length).sort((a, b) => a.name.localeCompare(b.name, 'pl'))
  const years = [...new Set(countries.flatMap(country => [
    ...country.trips.map(trip => trip.year),
    ...country.notes.map(place => place.note.year),
    ...country.peaks.flatMap(peak => peak.ascents.map(ascent => ascent.year || 'undated')),
  ]))].sort((a, b) => a === 'undated' ? 1 : b === 'undated' ? -1 : Number(b) - Number(a))
  return { countries, years }
}

export function countryView(index, search) {
  const params = new URLSearchParams(search)
  const year = index.years.includes(params.get('rok')) ? params.get('rok') : 'all'
  const countries = year === 'all' ? index.countries : index.countries.map(country => ({
    ...country,
    trips: country.trips.filter(trip => trip.year === year),
    notes: country.notes.filter(place => place.note.year === year),
    peaks: country.peaks.filter(peak => peak.ascents.some(a => (a.year || 'undated') === year)),
  })).filter(country => country.trips.length || country.peaks.length || country.notes.length)
  const selected = countries.find(country => country.id === params.get('kraj'))
  const distinct = key => new Set(countries.flatMap(country => country[key].map(item => item.id))).size
  return { countries, year, selected, tripCount: distinct('trips'), peakCount: distinct('peaks') }
}

// Show a mix of trips, preferring photographs. Keep video stills separate.
export function countryPreview(trips) {
  const photographs = trips.filter(trip => !trip.frames)
  const sources = photographs.length ? photographs : trips
  const covers = [], extras = []
  for (const trip of sources) {
    const images = trip.groups.flatMap(group => group.photos.map(photo => ({ photo, href: group.href })))
    covers.push(images.find(item => item.photo.src === trip.cover) || images[0])
    extras.push(images[Math.floor(images.length / 2)], images.at(-1))
  }
  const unique = new Map([...covers, ...extras].filter(Boolean).map(image => [image.photo.full, image]))
  const images = [...unique.values()].slice(0, 3).map(({ photo, href }) => ({
    photo, href: href.includes('#') ? href : href + (href.includes('?') ? '&' : '?') + 'zdjecie=' + encodeURIComponent(photoViewId(photo)),
  }))
  return { frames: !photographs.length, images }
}
