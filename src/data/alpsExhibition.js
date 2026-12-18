import { alpsStory, alpsStoryGallery, alpsStoryHash } from './alpsStory.js'
import { mountedPhoto } from './photoExhibition.js'
import { WALL_PATH } from './photoWall.js'
import stages from './alpsPhotoStages.json' with { type: 'json' }

// The photograph numbers refer to the public Alps album. Dufourspitze shows
// only the summit day, so the linked gallery always contains all three prints.
const hangs = {
  triglav:       { color: '#cfb99f', photos: [5, 2, 7] },
  grossglockner: { color: '#465056', dark: true, photos: [9, 10, 11] },
  dufourspitze:  { color: '#c4cbcc', photos: [28, 25, 24] },
  grauspitz:     { color: '#465148', dark: true, photos: [43, 44, 46] },
  zugspitze:     { color: '#cbbfac', photos: [47, 48] },
}

function hang(photos) {
  if (photos.length === 2) {
    return [mountedPhoto(photos[0], 36, 44), mountedPhoto(photos[1], 74, 21)]
  }
  // The wide central print sits above the other two on narrower walls.
  const sideWidth = photo => photo.width < photo.height ? 18 : 31
  const left = sideWidth(photos[0]), right = sideWidth(photos[2])
  const compact = [
    mountedPhoto(photos[0], 48 - right / 2, left, 79),
    mountedPhoto(photos[1], 50, 50, 32),
    mountedPhoto(photos[2], 52 + left / 2, right, 79),
  ]
  return photos.map((photo, i) => ({
    ...mountedPhoto(photo, [18, 50, 82][i], i === 1 ? 34 : Math.min(sideWidth(photo), 23)),
    compact: compact[i],
  }))
}

export const alpsExhibition = alpsStory.map(chapter => {
  const { id, title, country, altitude, episode } = chapter
  const { photos, color, dark = false } = hangs[id]
  const day = stages.find(stage => stage.routeId === id && photos.every(n => stage.photos.includes(n)))
  return {
    id, title, color, dark, frame: '#211f1d',
    pictures: hang(photos.map(n => alpsStoryGallery.photos[n - 1])),
    stage: {
      country, altitude, episode, date: day.date + ' ' + alpsStoryGallery.year, galleryId: alpsStoryGallery.id,
      trip: '/wyprawy/' + alpsStoryGallery.id + alpsStoryHash(chapter),
      gallery: '/galerie/' + alpsStoryGallery.id + '?etap=' + day.id,
    },
  }
})

export function alpsExhibitionHref(id) {
  const base = WALL_PATH + '?wystawa=alpy'
  return alpsExhibition.some(wall => wall.id === id) ? base + '&etap=' + id : base
}

export function alpsExhibitionIndex(params) {
  if (params.get('wystawa') !== 'alpy') return null
  return Math.max(0, alpsExhibition.findIndex(wall => wall.id === params.get('etap')))
}
