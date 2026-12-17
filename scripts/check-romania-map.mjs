import assert from 'node:assert/strict'
import { romaniaPlaces } from '../src/data/romaniaPlaces.js'
import { atlasNodeById, atlasAncestry, atlasListNodes, getAtlasMaterials, atlasYears, readAtlasYear, searchAtlasNodes } from '../src/data/atlasContent.js'
import { atlasTerrainProfile } from '../src/data/atlasTerrain.js'
import { atlasTerrainLabels, mercator, terrainMarkers } from '../src/data/terrainMap.js'
import { countryPlaceIds } from '../src/data/placeGeography.js'
import { searchSite } from '../src/data/siteSearch.js'

assert.equal(romaniaPlaces.length, 9)
const ids = romaniaPlaces.map(p => p.id)
assert.equal(new Set(ids).size, 9)
assert.deepEqual(countryPlaceIds.romania, ids)
assert(atlasListNodes('world').some(node => node.id === 'romania'), 'Direct shortcut to Romania from the world atlas')
assert.deepEqual(atlasListNodes('romania').map(p => p.id), ids)
for (const place of romaniaPlaces) {
  assert.equal(atlasNodeById[place.id].view, 'terrain')
  assert.deepEqual(atlasAncestry(place.id).map(p => p.id), ['world','europe','romania',place.id])
  assert(place.lat > 45 && place.lat < 47 && place.lon > 23 && place.lon < 25)
  assert(/^https:\/\/www.openstreetmap.org\/(node|way|relation)\/\d+$/.test(place.coordinateSource))
  const profile = atlasTerrainProfile(place.id)
  assert.equal(profile.countryId, 'romania')
  assert.deepEqual(profile.locations.map(p => p.id), ids)
  const marker = profile.locationById[place.id]
  assert.deepEqual([marker.lat, marker.lng], [place.lat, place.lon])
  const view = { ...mercator(marker), zoom: profile.focusZoom }
  for (const size of [{width:274,height:430}, {width:342,height:430}, {width:800,height:520}]) {
    const groups = terrainMarkers(profile.locations, view, size)
    assert(groups.some(group => group.id === place.id), `Direct link must reveal ${place.name}, not a cluster`)
    const [label] = atlasTerrainLabels(groups, size, view.zoom, place.id, null, atlasNodeById)
    assert(label?.selected && label.title === place.name, `Selected caption for ${place.id} at ${size.width}px`)
  }
  const materials = getAtlasMaterials(place.id, '2024')
  assert.deepEqual(materials.galleries.map(g => g.id), ['rumunia-2024'])
  assert.equal(materials.photoCount, 30)
  assert.equal(materials.films.length, 0)
  assert.equal(materials.routes.length, 0, 'Place pins do not imply a cycling recording')
  assert.equal(readAtlasYear(`?atlas=${place.id}&rok=2024`), '2024')
  assert.equal(readAtlasYear(`?atlas=${place.id}&rok=2025`), 'all')
  assert.equal(getAtlasMaterials(place.id, '2025').galleries.length, 0)
  assert.deepEqual(atlasYears(place.id), ['2024'])
  const term = place.name.normalize('NFD').replace(/\p{M}/gu, '')
  assert(searchSite(term).some(r => r.id === 'place:' + place.id && r.href === '/mapa?atlas=' + place.id))
  assert(searchSite(term).some(r => r.id === 'expedition:rumunia-2024'))
  assert(searchAtlasNodes('Rumunia ' + term).some(node => node.id === place.id))
}
assert.equal(getAtlasMaterials('romania').galleries.length, 1, 'Nine pins must not duplicate the trip')
assert.equal(getAtlasMaterials('romania').photoCount, 30)
assert.deepEqual(getAtlasMaterials('romania').routes, [])
assert.equal(atlasTerrainProfile('transalpina').focusZoom, 11)
assert.equal(atlasTerrainProfile('transfagarasan').focusZoom, 11)
console.log('PASS: nine sourced Romanian places, one trip without duplicates, country outline context, 2024 isolation, search and road focus zoom.')
