import { atlasNodeById, getAtlasMaterials } from './atlasContent.js'
import { filterAtlasLayers } from './atlasLayers.js'
import { galleryHref, isTripPhotoCollection, isVideoCollection } from './galleryNavigation.js'
import { packing, romaniaStory } from './romaniaStory.js'
import { baraniePhotoStory } from './storyPhotoGroups.js'
import alpsStages from './alpsPhotoStages.json' with { type: 'json' }

// These numbers refer to the public gallery order, never camera positions.
// Prefer a distinctive thumbnail from the associated day or expedition.
const alpsCovers = { triglav: 2, grossglockner: 10, dufourspitze: 25, grauspitz: 44, zugspitze: 47 }
const sicilyCovers = { catania: 1, taormina: 16, etna: 22 }
const fromGallery = (gallery, numbers) => numbers.map(n => gallery.photos[n - 1])
const withSource = (photos, sourceLabel, sourceHref) => photos.map(photo => ({ ...photo, sourceLabel, sourceHref }))

function photoSelection(id, gallery) {
  const href = galleryHref(gallery)
  if (gallery.id === 'rumunia-2024') {
    const stop = romaniaStory.find(item => item.id === id)
    if (stop) {
      const photos = stop.cover ? fromGallery(gallery, stop.rows.flat()) : packing.photos
      const name = stop.cover ? stop.title : packing.title
      return {
        photos: withSource(photos, name + ' · zdjęcia dokumentacyjne', '/wyprawy/rumunia-2024' + stop.href),
        cover: stop.cover ? gallery.photos[stop.cover - 1] : packing.photos[0],
      }
    }
  }
  if (gallery.id === 'alpy-2026') {
    const stages = alpsStages.filter(stage => stage.routeId === id)
    if (stages.length) return {
      photos: stages.flatMap(stage => withSource(fromGallery(gallery, stage.photos),
        stage.title + ' · ' + stage.date, href + '?etap=' + stage.id)),
      cover: gallery.photos[alpsCovers[id] - 1],
    }
  }
  if (gallery.id === 'baranie-rogi-lodowy-szczyt-2026') {
    const day = { 'baranie-rogi': 0, 'lodowy-szczyt': 1, 'lodowa-kopa': 1 }[id]
    const group = baraniePhotoStory[day]
    if (group) return {
      photos: withSource(group.photos, group.title + ' · ' + group.dateLabel, '/wyprawy/' + gallery.id + '#historia-zdjecia'),
    }
  }
  // Where no stage is documented, label the set as the whole trip.
  const label = isTripPhotoCollection(gallery) ? 'Zdjęcia dokumentacyjne' : 'Galeria'
  return {
    photos: withSource(gallery.photos, label + ' · ' + gallery.title + ' ' + gallery.year, href),
    cover: gallery.id === 'katania-2026' ? gallery.photos[sicilyCovers[id] - 1] : gallery.photos.find(photo => photo.src === gallery.coverImage),
  }
}

export function atlasPhotoPlaces(scope, year) {
  const result = new Map()
  for (const id of filterAtlasLayers(['zdjecia'], year).inArea(scope)) {
    const selections = getAtlasMaterials(id, year).galleries
      .filter(gallery => gallery.status === 'published' && !isVideoCollection(gallery) && gallery.photos.length)
      .map(gallery => photoSelection(id, gallery))
    const photos = selections.flatMap(selection => selection.photos)
    if (!photos.length) continue
    const start = Math.max(0, photos.findIndex(photo => photo.full === selections[0].cover?.full))
    result.set(id, { title: atlasNodeById[id].name, photos, start })
  }
  return result
}
