import { WALL_WIDTH, WALL_HEIGHT, frameDimensions, wallPhotoById, WALL_COLORS, FRAME_COLORS } from './photoWall.js'

// Percentages in the plane of a wall. Fit the full published picture inside each mount.
export function mountedPhoto(photo, x, width, y = 50) {
  return { photo, x, y, width, height: (width - 2.8) * photo.height / photo.width + 2.8, mat: 1.1 }
}

function series(title, color, dark, pictures) {
  return { title, color, dark, frame: '#211f1d',
    pictures: pictures.map(([id, x, width]) => mountedPhoto(wallPhotoById.get(id), x, width)) }
}

export const exhibition = [
  series('Alpy', '#d2cbc0', false, [
    ['alpy-2026-02', 19.5, 26], ['alpy-2026-01', 50, 29], ['alpy-2026-25', 80.5, 26],
  ]),
  series('Tatry', '#59615d', true, [
    ['konczysta-2026-02', 19, 17], ['koscielec-2026-16', 50, 35], ['konczysta-2026-11', 81, 17],
  ]),
  series('Sycylia', '#c2aa91', false, [
    ['catania-01', 30.5, 34], ['catania-16', 69.5, 34],
  ]),
  series('Hungaroring', '#444445', true, [
    ['hungaroring-29', 19.5, 26], ['hungaroring-25', 50, 29], ['hungaroring-28', 80.5, 26],
  ]),
]

export function personalWall(config) {
  return {
    title: 'Mój układ', personal: true, dark: config.wall === 'graphite',
    color: WALL_COLORS.find(item => item.id === config.wall).color,
    frame: FRAME_COLORS.find(item => item.id === config.frame).color,
    pictures: config.frames.map(frame => {
      const size = frameDimensions(frame, config.mat)
      return { photo: wallPhotoById.get(frame.photoId), x: frame.x, y: frame.y,
        width: size.width / WALL_WIDTH * 100, height: size.height / WALL_WIDTH * 100, mat: config.mat ? 1 : 0 }
    }),
  }
}

// A complete revolution stays continuous when going from the last wall to the first.
export function wallIndex(step, count) {
  return ((step % count) + count) % count
}

export function nearestStep(step, target, count) {
  const delta = wallIndex(target - step, count)
  return step + (delta > count / 2 ? delta - count : delta)
}

export function roomGeometry(count) {
  const angle = 360 / count
  return { angle, radius: 50 / Math.tan(Math.PI / count), height: WALL_HEIGHT / WALL_WIDTH * 100 }
}
