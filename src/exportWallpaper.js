export function wallpaperCrop(image, format, position) {
  const scale = Math.min(image.width / format.width, image.height / format.height)
  const width = Math.min(image.width, format.width * scale), height = Math.min(image.height, format.height * scale)
  return { x: (image.width - width) * position / 100, y: (image.height - height) * position / 100, width, height }
}

export function saveWallpaper(file, filename) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

async function readImage(src) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

export async function makeWallpaper(shot, format, logo) {
  const [image, mark] = await Promise.all([readImage(shot.photo.full), logo ? readImage(logo) : null])
  const canvas = document.createElement('canvas')
  canvas.width = format.width
  canvas.height = format.height
  const context = canvas.getContext('2d')
  const crop = wallpaperCrop(image, format, shot.position)
  context.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height)
  if (mark) {
    const width = format.logo * canvas.width, height = width * 486 / 1481
    context.globalAlpha = 0.78
    context.drawImage(mark, canvas.width * 0.95 - width, canvas.height * 0.94 - height, width, height)
  }
  return new Promise((resolve, reject) => canvas.toBlob(file => file ? resolve(file) : reject(), 'image/jpeg', 0.95))
}
