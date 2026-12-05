import { findExpeditionPage } from './expeditionPages.js'
import { filmCatalog } from './filmCatalog.js'
import routes from './routeCatalog.json' with { type: 'json' }
import { tripRoutes } from './tripRoutes.js'

// Explicit trip associations only. A nearby track is not evidence of this trip.
export function getAtlasTripPreview(id) {
  const trip = findExpeditionPage(id)
  if (!trip) return null
  const photos = trip.gallery.photos
  const cover = photos.find(photo => photo.src === trip.gallery.coverImage) || photos[0]
  const previewPhotos = [...new Map([cover, photos[Math.floor(photos.length / 2)], photos.at(-1)]
    .filter(Boolean).map(photo => [photo.src, photo])).values()]
  return {
    trip, previewPhotos,
    films: filmCatalog.filter(film => film.expeditionId === trip.id),
    routes: routes.filter(route => route.trip === trip.id).map(route => ({ ...route, ...tripRoutes[route.id] })),
  }
}
