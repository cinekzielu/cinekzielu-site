import { galleryData } from './galleryData.js'
import { expeditionHref } from './expeditionPages.js'
import { alpsStoryHash } from './alpsStory.js'
import stages from './alpsPhotoStages.json' with { type: 'json' }

// The same photograph can occur in a portfolio, a filtered album and a season.
// Resolve its source by the published asset, never by its position in that view.
export function photoContext(photo) {
  const gallery = galleryData.find(g => g.status === 'published' && g.mediaKind !== 'video-frames' &&
    g.photos.some(p => p.full === photo.full))
  if (!gallery) return null
  const number = gallery.photos.findIndex(p => p.full === photo.full) + 1
  const stage = gallery.id === 'alpy-2026' && stages.find(item => item.photos.includes(number))
  const place = stage?.routeId || gallery.mapNodeId
  return {
    label: (stage ? 'Alpy · ' + stage.title : gallery.title) + ' · ' + gallery.year,
    trip: expeditionHref(gallery) + (stage?.routeId ? alpsStoryHash({ id: stage.routeId }) : ''),
    map: '/mapa?atlas=' + place + '&warstwy=zdjecia',
  }
}
