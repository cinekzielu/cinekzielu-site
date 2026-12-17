import { atlasContentNodes, atlasNodeById, atlasAncestry, getAtlasMaterials } from './atlasContent.js'
import { atlasTerrainProfile } from './atlasTerrain.js'
import { terrainForSummit } from './summitTerrains.js'
import { summits } from './summits.js'
import { isVideoCollection } from './galleryNavigation.js'
import { romaniaPlaces } from './romaniaPlaces.js'
import catalog from './routeCatalog.json' with { type: 'json' }

// The route catalogue includes two walks without a summit. They get a line
// on the region map, never a new summit pin.
const regionNames = { tatry:'Tatry', alpy:'Alpy', gorce:'Gorce', 'morocco-atlas':'Atlas Wysoki', morocco:'Atlas Wysoki' }
const peaks = new Map(summits.map(summit => [summit.id, summit]))
const cycling = new Set(romaniaPlaces.map(place => place.id))
const scopes = new Set(['Region','Kraj','Kontynent','Mapa wypraw'])
export const isAtlasArea = node => scopes.has(node.kind)
export function layerTracks(scope, year) {
  if (!scope) return []
  if (!regionNames[scope]) return getAtlasMaterials(scope, year).routes
  return catalog.filter(row => row.region === regionNames[scope] && (year === 'all' || row.sortDate.startsWith(year)))
}

function placeCategories(node, year) {
  const result = []
  const { galleries, routes } = getAtlasMaterials(node.id, year)
  if (peaks.get(node.id)?.ascents.some(a => year === 'all' || (a.year || 'undated') === year)) result.push('szczyty')
  if (cycling.has(node.id) && galleries.some(g => g.id === 'rumunia-2024')) result.push('rowery')
  if (routes.length) result.push('trasy')
  // An associated photo gallery or trip photos, never video stills or camera locations.
  if (galleries.some(g => !isVideoCollection(g) && g.photos.length)) result.push('zdjecia')
  if (year === 'all' && node.status === 'planned') result.push('plany')
  if (terrainForSummit(node.id, year)) result.push('3d')
  return result
}

// Index actual, selectable map pins only. Use geographic views for the Alps
// and border peaks, which can belong to multiple scopes at the same time.
let areaPlaces
function indexPlaces() {
  if (areaPlaces) return areaPlaces
  const result = new Map()
  const areas = atlasContentNodes.filter(isAtlasArea)
  const allIds = new Set()
  for (const area of areas) {
    const places = area.id === 'tatry' ? atlasContentNodes.filter(n => n.parent === 'tatry' && peaks.has(n.id))
      : atlasTerrainProfile(area.id)?.locations || []
    const ids = new Set(places.map(p => p.id))
    for (const id of ids) allIds.add(id)
    result.set(area.id, ids)
  }
  for (const id of allIds) {
    for (const node of atlasAncestry(id)) if (result.has(node.id)) result.get(node.id).add(id)
  }
  areaPlaces = result
  return result
}

const years = new Map()
export function atlasLayerIndex(year = 'all') {
  if (years.has(year)) return years.get(year)
  const places = indexPlaces()
  const categories = new Map([...places.get('world')].map(id => [id, placeCategories(atlasNodeById[id], year)]))
  years.set(year, categories)
  return categories
}

export function filterAtlasLayers(active, year = 'all') {
  if (!active.length) return null
  const places = indexPlaces()
  const categories = atlasLayerIndex(year)
  const matches = new Set([...categories].filter(([, keys]) => keys.some(key => active.includes(key))).map(([id]) => id))
  const inArea = id => [...(places.get(id) || [])].filter(key => matches.has(key))
  const includes = id => places.has(id) ? inArea(id).length > 0 : matches.has(id)
  return { includes, inArea, matches }
}

export function layerRegions(filter, scope) {
  // Disjoint overview shortcuts avoid counting alpine and cross-border points twice.
  const here = new Set(filter.inArea(scope))
  return ['romania','tatry','alpy','gorce','sicily','hungary','morocco'].map(id => {
    const count = filter.inArea(id).filter(key => here.has(key)).length
    return { id, name:atlasNodeById[id].name, count }
  }).filter(item => item.count)
}
