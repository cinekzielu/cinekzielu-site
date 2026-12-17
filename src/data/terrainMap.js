// Web Mercator coordinates are shared by the raster tiles and every marker.
export const TERRAIN_TILE_URL = 'https://tile.openmaps.fr/opentopomap/{z}/{x}/{y}.png'
export const MIN_TERRAIN_ZOOM = 2
export const MAX_TERRAIN_ZOOM = 16
export const clampTerrainZoom = zoom => Math.max(MIN_TERRAIN_ZOOM, Math.min(MAX_TERRAIN_ZOOM, zoom))
export const worldSize = zoom => 256 * 2 ** zoom
export function mercator({ lat, lng }) {
  const radians = Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI / 180
  return { x: (lng + 180) / 360, y: (1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) / 2 }
}
export function unproject({ x, y }) {
  return { lng: x * 360 - 180, lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI }
}
export function terrainScreen(point, view, size) {
  const world = mercator(point), scale = worldSize(view.zoom)
  return { x: size.width / 2 + (world.x - view.x) * scale, y: size.height / 2 + (world.y - view.y) * scale }
}

export function terrainSvgViewport(view, size) {
  const scale = worldSize(view.zoom)
  const width = size.width / scale, height = size.height / scale
  const left = view.x - width / 2, top = view.y - height / 2
  return { left, top, width, height, viewBox:`${left} ${top} ${width} ${height}` }
}
export function fitTerrain(points, size, maxZoom = 14, minVerticalPadding = 0) {
  if (!points.length) return {x:.5,y:.5,zoom:MIN_TERRAIN_ZOOM}
  const coords = points.map(mercator)
  const left = Math.min(...coords.map(p => p.x)), right = Math.max(...coords.map(p => p.x))
  const top = Math.min(...coords.map(p => p.y)), bottom = Math.max(...coords.map(p => p.y))
  const padding = size.width < 500 ? 46 : 75
  const scale = Math.min(Math.max(100, size.width - padding * 2) / Math.max(.00001, right - left), Math.max(100, size.height - Math.max(padding, minVerticalPadding) * 2) / Math.max(.00001, bottom - top))
  return { x: (left + right) / 2, y: (top + bottom) / 2, zoom: Math.min(maxZoom, clampTerrainZoom(Math.log2(scale / 256))) }
}
export function zoomTerrainAt(view, zoom, anchor, size) {
  const nextZoom = clampTerrainZoom(zoom)
  const dx = anchor.x - size.width / 2, dy = anchor.y - size.height / 2
  return { x: view.x + dx / worldSize(view.zoom) - dx / worldSize(nextZoom), y: view.y + dy / worldSize(view.zoom) - dy / worldSize(nextZoom), zoom: nextZoom }
}
export function gestureTerrain(view, start, current, zoomDelta, size) {
  const zoom = clampTerrainZoom(view.zoom + zoomDelta)
  const before = worldSize(view.zoom), after = worldSize(zoom)
  return { x: view.x + (start.x - size.width / 2) / before - (current.x - size.width / 2) / after, y: view.y + (start.y - size.height / 2) / before - (current.y - size.height / 2) / after, zoom }
}
export function visibleTerrainTiles(view, size) {
  const z = Math.round(view.zoom), count = 2 ** z, tileSize = 256 * 2 ** (view.zoom - z)
  const left = view.x * count - size.width / (2 * tileSize), top = view.y * count - size.height / (2 * tileSize)
  const right = left + size.width / tileSize, bottom = top + size.height / tileSize
  const tiles = []
  for (let y = Math.max(0, Math.floor(top)); y <= Math.min(count - 1, Math.floor(bottom)); y++) {
    for (let x = Math.max(0, Math.floor(left)); x <= Math.min(count - 1, Math.floor(right)); x++) {
      const key = `${z}/${x}/${y}`
      tiles.push({ key, src: TERRAIN_TILE_URL.replace('{z}', z).replace('{x}', x).replace('{y}', y), left: (x - left) * tileSize, top: (y - top) * tileSize, size: tileSize })
    }
  }
  return tiles
}

// Reposition only previously loaded tiles during a zoom. This avoids a blank
// map while the new level loads, without prefetching additional map imagery.
export function reprojectTerrainTile(tile, view, size) {
  const [z, x, y] = tile.key.split('/').map(Number)
  const scale = worldSize(view.zoom), count = 2 ** z
  return { ...tile, left: size.width / 2 + (x / count - view.x) * scale, top: size.height / 2 + (y / count - view.y) * scale, size: scale / count }
}

// Only touch targets are grouped; labels and the base map never move away from
// their geographic positions. Close markers separate as the map is zoomed in.
export function terrainMarkers(points, view, size) {
  let groups = points.map(point => ({ points: [point], ...terrainScreen(point, view, size) })).filter(p => p.x > -50 && p.x < size.width + 50 && p.y > -50 && p.y < size.height + 50)
  let pair
  do {
    pair = null
    let best = 46
    for (let i = 0; i < groups.length; i++) for (let j = i + 1; j < groups.length; j++) {
      const distance = Math.hypot(groups[i].x - groups[j].x, groups[i].y - groups[j].y)
      if (distance < best) { best = distance; pair = [i, j] }
    }
    if (pair) {
      const [i, j] = pair, members = [...groups[i].points, ...groups[j].points]
      const positions = members.map(point => terrainScreen(point, view, size))
      groups[i] = { points: members, x: positions.reduce((sum, p) => sum + p.x, 0) / members.length, y: positions.reduce((sum, p) => sum + p.y, 0) / members.length }
      groups.splice(j, 1)
    }
  } while (pair)
  return groups.map(group => ({ ...group, id: group.points.map(point => point.id).sort().join('+') }))
}

// Match the atlas buttons in tatryTerrain.css, including the scale and attribution.
const topInset = 65, bottomInset = 66, zoomBottom = 214
const overlaps = (a, b) => a.left < b.left + b.width && a.left + a.width > b.left &&
  a.top < b.top + b.height && a.top + a.height > b.top

function captionBox({ x, y }, size, obstacles, title, note, compact = false) {
  // CSS uses the actual text width, capped by this reservation. Reserve either
  // one line (30px) or two (46px) without measuring the DOM during map gestures.
  const width = Math.min(size.width - 16, compact ? 192 : Infinity, Math.max(64, title.length * 7 + 22, note.length * 6 + 22))
  const height = note ? 46 : 30
  const center = Math.max(8, Math.min(size.width - width - 8, x - width / 2))
  const positions = [[center, y - 25 - height], [center, y + 25],
    [x - 25 - width, y - height / 2], [x + 25, y - height / 2]]
  if (compact) {
    // When the four adjacent positions are occupied, find a free row above
    // or below the pin. Only a selected or focused place gets this fallback.
    const rows = obstacles.flatMap(rect => [rect.top - height - 4, rect.top + rect.height + 4])
    rows.push(topInset, size.height - bottomInset - height)
    rows.sort((a, b) => Math.abs(a + height / 2 - y) - Math.abs(b + height / 2 - y))
    for (const top of rows) {
      const right = Math.min(size.width - width - (top < zoomBottom ? 70 : 8), x - 8)
      const left = Math.max(8, x - width + 8)
      positions.push([center, top], [left, top], [right, top])
    }
  }
  for (const [left, top] of positions) {
    if (left < 8 || left + width > size.width - 8 || top < topInset || top + height > size.height - bottomInset) continue
    const box = { left, top, width, height }
    if (!obstacles.some(rect => overlaps(box, rect))) return box
  }
  return null
}

// Keep the full 44px hit areas and controls clear. Only move captions, never pins.
export function atlasTerrainLabels(groups, size, zoom, selectedId, hoveredId, places) {
  const active = groups.find(g => g.points.some(p => p.id === selectedId))
  const hovered = groups.find(g => g.id === hoveredId)
  const candidates = [active, hovered].filter(Boolean)
  // Sparse captions at close zoom. Keep regional overviews clear for clusters.
  if (zoom >= 12) candidates.push(...groups.filter(g => g.points.length === 1))
  const limit = Math.min(5, Math.max(2, Math.floor(size.width * size.height / 95000)))
  const labels = []
  const obstacles = groups.map(g => ({ left: g.x - 22, top: g.y - 22, width: 44, height: 44 }))
  obstacles.push({ left: size.width - 66, top: 0, width: 66, height: zoomBottom },
    { left: size.width - 136, top: size.height - 88, width: 136, height: 88 })
  for (const group of new Set(candidates)) {
    const { x, y, points } = group
    if (x < 0 || x > size.width || y < 0 || y > size.height) continue
    const primary = group === active || group === hovered
    const point = group === active ? points.find(p => p.id === selectedId) : points[0]
    const place = places[point.id] || point
    const planned = point.status === 'planned'
    const title = (place.name || point.id) + (points.length > 1 ? ` + ${points.length - 1}` : '')
    let note = primary ? [place.kind, place.altitude].filter(Boolean).join(' · ') : ''
    if (planned) note = '☆ W planach'
    else if (points.length > 1) note = zoom >= MAX_TERRAIN_ZOOM - .1 ? 'Wybierz miejsce' : 'Przybliż grupę'

    let box = captionBox(group, size, obstacles, title, note)
    if (!box && primary) {
      if (!planned) note = ''
      box = captionBox(group, size, obstacles, title, note, true)
      if (!box) break
    }
    if (!box) continue
    labels.push({ ...box, id: group.id, title, note, primary, planned, selected: group === active })
    obstacles.push({ left: box.left - 6, top: box.top - 6, width: box.width + 12, height: box.height + 12 })
    if (labels.length >= limit) break
  }
  return labels
}
