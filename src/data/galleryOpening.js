import { photoGalleries } from './galleryData.js'
import { expeditionHref, findExpeditionPage } from './expeditionPages.js'
import { alpsStory, alpsStoryHash } from './alpsStory.js'
import { photoViewId } from './photoView.js'
import { summitPageHref } from './summitPages.js'
import { summits } from './summits.js'
import { tripRoutes } from './tripRoutes.js'
import { routeLink } from './relatedRoutes.js'
import catalog from './routeCatalog.json' with { type: 'json' }

// The wide crop is independent of the gallery grid and of its public photo numbers.
// The three suggestions follow the subject, terrain or mood of the photographs.
const editorial = {
  'gerlach-zima-2026': ['gerlach-zima-2026-06', '50% 55%', ['koscielec-2026', 'konczysta-2026', 'turbacz-2026']],
  'hungaroring-2026': ['hungaroring-27', '55% 69%', ['katania-2026', 'szwajcaria-2025', 'alpy-2026']],
  'katania-2026': ['catania-23', '65% 41%', ['szwajcaria-2025', 'hungaroring-2026', 'alpy-2026']],
  'szwajcaria-2025': ['szwajcaria-18', '70% 59%', ['alpy-2026', 'katania-2026', 'szpiglasowy-wierch-2025']],
  'alpy-2026': ['alpy-2026-25', '60% 48%', ['szwajcaria-2025', 'koscielec-2026', 'baranie-rogi-lodowy-szczyt-2026']],
  'konczysta-2026': ['konczysta-2026-16', '81% 39%', ['koscielec-2026', 'turbacz-2026', 'alpy-2026']],
  'liptowskie-mury-2026': ['liptowskie-mury-2026-03', '52% 56%', ['swinica-2025', 'szpiglasowy-wierch-2025', 'baranie-rogi-lodowy-szczyt-2026']],
  'koscielec-2026': ['koscielec-2026-06', '47% 54%', ['konczysta-2026', 'turbacz-2026', 'zabi-kon-2026']],
  'baranie-rogi-lodowy-szczyt-2026': ['baranie-rogi-lodowy-szczyt-2026-12', '51% 47%', ['zabi-kon-2026', 'liptowskie-mury-2026', 'krywan-2025']],
  'swinica-2025': ['swinica-2025-05', '50% 46%', ['liptowskie-mury-2026', 'szpiglasowy-wierch-2025', 'koscielec-2026']],
  'turbacz-2026': ['turbacz-2026-16', '50% 67%', ['konczysta-2026', 'koscielec-2026', 'krywan-2025']],
  'zabi-kon-2026': ['zabi-kon-2026-05', '75% 22%', ['baranie-rogi-lodowy-szczyt-2026', 'krywan-2025', 'koscielec-2026']],
  'szpiglasowy-wierch-2025': ['szpiglasowy-wierch-2025-12', '54% 54%', ['liptowskie-mury-2026', 'swinica-2025', 'krywan-2025']],
  'krywan-2025': ['krywan-2025-03', '48% 34%', ['zabi-kon-2026', 'szpiglasowy-wierch-2025', 'baranie-rogi-lodowy-szczyt-2026']],
}

export function galleryOpening(gallery, stage) {
  if (stage) {
    // Limit both the cover and the viewer to the currently selected day's photos.
    const landscape = photo => photo.width > photo.height
    const photo = gallery.photos.slice(1).find(landscape) || gallery.photos[0]
    return { photo, position: '50% 46%' }
  }
  const [id, position = gallery.coverPosition, related = []] = editorial[gallery.id] || []
  const photo = gallery.photos.find(p => photoViewId(p) === id) || gallery.photos[0]
  return { photo, position, related: related.map(key => photoGalleries.find(g => g.id === key)).filter(Boolean) }
}

export function galleryContext(gallery, stage) {
  if (stage) {
    const chapter = alpsStory.find(entry => entry.id === stage.routeId)
    const page = chapter && summitPageHref(chapter.id, String(gallery.year))
    return {
      date: stage.date + ' ' + gallery.year,
      region: chapter ? 'Alpy · ' + chapter.country : 'Alpy',
      altitude: chapter && (stage.id === chapter.id || stage.id === 'dufour-szczyt') ? chapter.altitude : undefined,
      routes: chapter ? [{ label: chapter.title, href: routeLink(chapter.id) }] : [],
      pages: page ? [{ label: chapter.title, href: page }] : [],
      tripHref: expeditionHref(gallery) + (chapter ? alpsStoryHash(chapter) : ''),
      map: chapter ? '/mapa?atlas=' + chapter.id + '&obszar=alpy' : undefined,
      film: chapter?.episode && gallery.films.find(item => item.id === chapter.episode.youtubeId),
    }
  }
  const trip = findExpeditionPage(gallery.id)
  const peaks = summits.filter(s => s.ascents.some(a => a.tripId === gallery.id))
  const subject = peaks.find(s => s.name === gallery.title || (s.id === gallery.mapNodeId && gallery.title === s.name + ' zimą'))
  const pages = peaks.map(s => ({ label: s.name, href: summitPageHref(s.id, String(gallery.year)) })).filter(s => s.href)
  const routes = catalog.filter(row => row.trip === gallery.id).reverse()
    .map(({ id }) => ({ label: tripRoutes[id].title, href: routeLink(id) }))
  return { date: trip.date, region: trip.region, altitude: subject?.altitude, routes, pages, film: gallery.films[0], tripHref: expeditionHref(gallery) }
}
