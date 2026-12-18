import { photoGalleries } from './galleryData.js'
import { photoViewId } from './photoView.js'

export const wallpaperFormats = {
  telefon: { width: 1080, height: 1920, logo: 0.18 },
  komputer: { width: 1920, height: 1080, logo: 0.10 },
}

// Match the orientation of the source to the screen. The offset is measured
// along the surplus dimension of the crop, just like CSS object-position.
const pair = (title, galleryId, vertical, wide) => {
  const gallery = photoGalleries.find(item => item.id === galleryId)
  const shot = ([id, position = 50, label = title]) => ({ photo: gallery.photos.find(p => photoViewId(p) === id), position, label })
  return { title, gallery, telefon: shot(vertical), komputer: shot(wide) }
}

export const wallpaperSets = [
  pair('Matterhorn', 'alpy-2026', ['alpy-2026-15'], ['alpy-2026-01']),
  pair('Dufourspitze', 'alpy-2026', ['alpy-2026-24', 25], ['alpy-2026-25', 42]),
  pair('Zugspitze', 'alpy-2026', ['alpy-2026-48', 45], ['alpy-2026-02', 62, 'Alpy Julijskie']),
  pair('Krywań', 'krywan-2025', ['krywan-2025-08', 20], ['krywan-2025-06', 48]),
  pair('Hungaroring', 'hungaroring-2026', ['hungaroring-04', 33], ['hungaroring-25', 64]),
]

// Each approved crop is for one specific file and one format. The same
// subject on another device can be a different photograph.
const wallShots = new Map(wallpaperSets.flatMap(theme => Object.keys(wallpaperFormats).map(device => {
  const id = photoViewId(theme[device].photo)
  return [id, { theme, device, href: '/fotografia?tapeta=' + encodeURIComponent(id) + '#tapety' }]
})))

export const wallpaperById = id => wallShots.get(id) || null

export function wallpaperForPhoto(photo) {
  if (!photo?.full) return null
  const item = wallpaperById(photoViewId(photo))
  if (!item || item.theme[item.device].photo.full !== photo.full) return null
  return item
}

export const wallpaperHref = photo => wallpaperForPhoto(photo)?.href || null
