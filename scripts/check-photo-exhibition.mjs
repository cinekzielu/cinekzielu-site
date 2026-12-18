import assert from 'node:assert/strict'
import { exhibition, nearestStep, personalWall, roomGeometry, wallIndex } from '../src/data/photoExhibition.js'
import { createLayout, FRAME_COLORS, frameDimensions, LAYOUTS, WALL_COLORS, WALL_WIDTH, wallPhotoById, wallSharePath, parseWallConfig } from '../src/data/photoWall.js'

const photos = new Set()
assert.deepEqual(exhibition.map(w => w.title), ['Alpy', 'Tatry', 'Sycylia', 'Hungaroring'])
for (const wall of exhibition) {
  let edge = 0
  for (const { photo, x, width, height } of wall.pictures) {
    assert.equal(photo, wallPhotoById.get(photo.id))
    assert(!photos.has(photo.id))
    photos.add(photo.id)
    assert(x - width / 2 > edge && x + width / 2 < 100)
    assert(height > 0 && height < 40)
    edge = x + width / 2
  }
}
assert.equal(photos.size, 11)
for (const count of [4, 5]) {
  const { angle, radius } = roomGeometry(count)
  assert.equal(angle * count, 360)
  assert(Math.abs(radius * Math.tan(Math.PI / count) - 50) < 1e-8)
  for (let step = -12; step <= 12; step++) {
    for (let goal = -1; goal <= count; goal++) {
      const next = nearestStep(step, goal, count)
      assert.equal(wallIndex(next, count), wallIndex(goal, count))
      assert(Math.abs(next - step) <= count / 2)
    }
  }
}

for (const { id } of LAYOUTS) for (const mat of [true, false]) {
  const config = { ...createLayout(id), mat, wall:'graphite', frame:'wood' }
  const link = new URL(wallSharePath(config), 'https://www.cinekzielu.pl')
  const observed = personalWall(parseWallConfig(link.searchParams.get('uklad')))
  assert.equal(observed.color, WALL_COLORS.find(c => c.id === config.wall).color)
  assert.equal(observed.frame, FRAME_COLORS.find(c => c.id === config.frame).color)
  assert.equal(observed.pictures.length, config.frames.length)
  observed.pictures.forEach((pic, i) => {
    const frame = config.frames[i]
    const size = frameDimensions(frame, mat)
    assert.equal(pic.photo.id, frame.photoId)
    assert.deepEqual([pic.x,pic.y], [frame.x,frame.y])
    assert.equal(pic.width, size.width / WALL_WIDTH * 100)
    assert.equal(pic.height, size.height / WALL_WIDTH * 100)
    assert.equal(Boolean(pic.mat), mat)
  })
}
console.log('PASS: 11 portfolio photographs, four walls, navigation in both directions, optional fifth wall and saved frame dimensions.')
