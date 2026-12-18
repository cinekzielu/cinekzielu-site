import { galleryData } from './galleryData.js'
import { expeditionHref } from './expeditionPages.js'
import { alpsStory, alpsStoryHash } from './alpsStory.js'
import { romaniaStory } from './romaniaStory.js'
import { terrainForSummit } from './summitTerrains.js'
import { photoViewId } from './photoView.js'
import { wallpaperForPhoto } from './wallpapers.js'
import stages from './alpsPhotoStages.json' with { type: 'json' }

// Terrain refers to the subject or the associated excursion, never camera GPS.
// The two Matterhorn views are from the Dufour approach, not a Matterhorn ascent.
function relatedTerrain(gallery, stage, photo) {
  let summitId = stage?.routeId
  let year = String(gallery.year)
  let label = summitId && alpsStory.find(chapter => chapter.id === summitId)?.title
  if (gallery.id === 'alpy-2026' && ['alpy-2026-01','alpy-2026-15'].includes(photoViewId(photo))) {
    summitId = 'matterhorn'
    year = 'all'
    label = 'Matterhorn'
  } else if (gallery.id === 'wysoka-ganek-rysy-2026') {
    summitId = 'rysy'
    label = 'Rysy'
  }
  if (!label || !terrainForSummit(summitId, year)) return null
  return { summitId, year, label: label + ' w 3D' }
}

// The same photograph can occur in a portfolio, a filtered album and a season.
// Resolve its source by the published asset, never by its position in that view.
export function photoContext(photo) {
  const gallery = galleryData.find(g => g.status === 'published' && g.mediaKind !== 'video-frames' &&
    g.photos.some(p => p.full === photo.full))
  if (!gallery) return null
  const number = gallery.photos.findIndex(p => p.full === photo.full) + 1
  const stage = gallery.id === 'alpy-2026' ? stages.find(item => item.photos.includes(number)) : null
  const stop = gallery.id === 'rumunia-2024' ? romaniaStory.find(item => item.rows.flat().includes(number)) : null
  const place = stage?.routeId || stop?.id || gallery.mapNodeId
  const label = stage ? 'Alpy · ' + stage.title : stop ? 'Rumunia · ' + stop.title : gallery.title
  return {
    label: label + ' · ' + gallery.year,
    trip: expeditionHref(gallery) + (stage?.routeId ? alpsStoryHash({ id: stage.routeId }) : stop?.href || ''),
    map: '/mapa?atlas=' + place + '&warstwy=zdjecia',
    terrain: relatedTerrain(gallery, stage, photo),
    wallpaper: wallpaperForPhoto(photo),
  }
}
