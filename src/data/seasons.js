import { expeditionPages } from './expeditionPages.js'
import { summits } from './summits.js'
import { filmCatalog } from './filmCatalog.js'
import { portfolioPhotos } from './portfolioData.js'
import { isVideoCollection, isTripPhotoCollection } from './galleryNavigation.js'
import routes from './routeCatalog.json' with { type: 'json' }

export const seasonYears = ['2026', '2025']
// Existing gallery photos, identified by filename so reordering an album never
// silently changes this selection. The first frame opens the season.
const yearFrames = {
  '2026': [
    ['alpy-2026', 'alpy-2026-01'],
    ['katania-2026', 'catania-01'],
    ['hungaroring-2026', 'hungaroring-25'],
    ['alpy-2026', 'alpy-2026-25'],
  ],
  '2025': [
    ['szwajcaria-2025', 'szwajcaria-16'],
    ['swinica-2025', 'swinica-2025-11'],
    ['krywan-2025', 'krywan-2025-06'],
    ['szwajcaria-2025', 'szwajcaria-25'],
  ],
}
export function getSeason(year) {
  if (!seasonYears.includes(String(year))) return null
  const trips = expeditionPages.filter(trip => String(trip.year) === String(year))
  const tripIds = new Set(trips.map(trip => trip.id))
  const peaks = summits.map(peak => ({ ...peak, ascents: peak.ascents.filter(ascent => ascent.year === String(year)) })).filter(peak => peak.ascents.length).sort((a, b) => b.altitude - a.altitude)
  const ascents = peaks.flatMap(peak => peak.ascents)
  const films = filmCatalog.filter(film => tripIds.has(film.expeditionId))
  const tracks = routes.filter(route => route.sortDate.startsWith(String(year)))
  const galleries = trips.map(trip => trip.gallery).filter(gallery => !isVideoCollection(gallery) && !isTripPhotoCollection(gallery))
  const assets = new Set(galleries.flatMap(gallery => gallery.photos.map(photo => photo.full)))
  const frames = yearFrames[year].map(([id, name]) => {
    const trip = trips.find(item => item.id === id && galleries.includes(item.gallery))
    const photo = trip?.gallery.photos.find(item => item.full.endsWith(`/${name}.webp`))
    if (!photo) throw new Error(`Missing season photograph: ${id}/${name}`)
    return { trip, photo }
  })
  const openingPhotos = new Set(frames.map(frame => frame.photo.full))
  const photos = [...new Map([
    ...portfolioPhotos.filter(photo => assets.has(photo.full)),
    ...galleries.map(gallery => gallery.photos.find(photo => photo.src === gallery.coverImage)).filter(Boolean),
  ].filter(photo => !openingPhotos.has(photo.full)).map(photo => [photo.full, photo])).values()].slice(0, 6)
  return {
    year: String(year), trips, peaks, ascents, films, tracks, galleries, photos, frames,
    hero: frames[0].photo,
    heroTrip: frames[0].trip,
    photoCount: galleries.reduce((sum, gallery) => sum + gallery.photos.length, 0),
    summer: ascents.filter(ascent => ascent.season === 'lato').length,
    winter: ascents.filter(ascent => ascent.season === 'zima').length,
    unknownSeason: ascents.filter(ascent => !ascent.season).length,
    distance: tracks.reduce((sum, track) => sum + track.distance, 0),
    ascentEstimate: tracks.reduce((sum, track) => sum + track.ascentEstimate, 0),
  }
}
