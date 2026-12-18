import { photoViewId } from './photoView.js'

// Only these four shooting settings, camera and lens are copied from matching EXIF.
// Each row holds focal length in mm, aperture, exposure in seconds and ISO.
const settings = {
  'alpy-2026-01': [19.5, 5.6, '1/200', 160],
  'alpy-2026-02': [18, 2.8, '1/100', 125],
  'alpy-2026-04': [18, 2.8, '1/30', 320],
  'alpy-2026-05': [50, 2.8, '1/640', 125],
  'alpy-2026-07': [20.3, 3.5, '1/640', 125],
  'alpy-2026-10': [50, 4, '1/80', 250],
  'alpy-2026-11': [18, 2.8, '1/1250', 125],
  'alpy-2026-15': [26.3, 5, '1/60', 160],
  'alpy-2026-17': [50, 3.2, '1/800', 160],
  'alpy-2026-18': [50, 3.2, '1/250', 160],
  'alpy-2026-19': [18, 3.2, '1/400', 160],
  'alpy-2026-21': [50, 2.8, '1/1000', 160],
  'alpy-2026-22': [50, 22, '1/80', 2500],
  'alpy-2026-25': [18, 4, '1/60', 640],
  'alpy-2026-26': [18, 5.6, '1/125', 160],
  'alpy-2026-28': [50, 3.2, '1/320', 160],
  'alpy-2026-34': [50, 3.5, '1/1250', 160],
  'alpy-2026-35': [50, 3.5, '1/640', 160],
  'alpy-2026-38': [18, 3.5, '1/1000', 160],
  'alpy-2026-39': [18, 3.5, '1/30', 250],
  'alpy-2026-41': [18, 2.8, '1/500', 160],
  'alpy-2026-46': [50, 3.2, '1/800', 160],
  'alpy-2026-48': [27.9, 2.8, '1/400', 160],
  'alpy-2026-49': [24.7, 4, '1/320', 125],
  'alpy-2026-50': [50, 2.8, '1/3200', 160],
  'alpy-2026-51': [18, 2.8, '1/320', 160],
  'alpy-2026-52': [50, 3.5, '1/1000', 160],
  'hungaroring-29': [18, 3.2, '1/80', 125],
  'hungaroring-30': [50, 2.8, '1/125', 125],
  'hungaroring-38': [50, 2.8, '1/125', 125],
  'hungaroring-39': [50, 3.2, '1/80', 200],
}

export const photoEdits = [
  { id: 'alpy-2026-01', title: 'Matterhorn' },
  { id: 'hungaroring-29', title: 'Hungaroring' },
  { id: 'alpy-2026-02', title: 'Alpy Julijskie' },
  { id: 'alpy-2026-50', title: 'Koziorożec' },
  { id: 'alpy-2026-25', title: 'Panorama Alp' },
]
export const editHref = id => '/fotografia?obrobka=' + encodeURIComponent(id) + '#obrobka'

export function photoSettings(photo) {
  if (!photo?.full) return null
  const id = photoViewId(photo)
  if (!Object.hasOwn(settings, id)) return null
  const [focal, aperture, shutter, iso] = settings[id]
  return {
    camera: 'Sony α6700',
    lens: '18–50 mm F2.8 DC DN | Contemporary',
    focal, aperture, shutter, iso,
    comparison: photoEdits.some(edit => edit.id === id) ? editHref(id) : null,
  }
}
