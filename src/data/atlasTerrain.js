import { supplementalSummitPlaces, turbaczLocation } from './supplementalSummitPlaces.js'
import { plannedSummits } from './plannedSummits.js'
import { countryBounds } from './terrainCountryBounds.js'
import { atlasAncestry, atlasNodeById } from './atlasContent.js'
import { switzerlandPlaces } from './switzerlandPlaces.js'
import { moroccoPlaces, isMoroccoAtlas } from './moroccoPlaces.js'
import { tatryLocations } from './tatryAtlas.js'
import { countryPlaceIds, notedPlaces } from './placeGeography.js'
import { sicilyPlaces, hungaryPlaces } from './summer2026Places.js'
import { alpsCountryIds, alpsPlaces } from './alpsPlaces.js'
import { romaniaPlaces } from './romaniaPlaces.js'

const swiss = [...switzerlandPlaces.map(place => ({...place,lng:place.lon})), ...supplementalSummitPlaces.filter(p => p.parent === 'switzerland')]
const morocco = moroccoPlaces.map(place => ({...place,lng:place.lon}))
const countries = {
  romania:romaniaPlaces.map(place => ({...place,lng:place.lon})),
  italy:sicilyPlaces.map(place => ({...place,lng:place.lon})),
  hungary:hungaryPlaces.map(place => ({...place,lng:place.lon})),
  ...Object.fromEntries(alpsCountryIds.map(id => [id, [...alpsPlaces, ...notedPlaces].filter(place => place.parent === id)])),
  switzerland: [...swiss, ...alpsPlaces.filter(place => place.parent === 'switzerland')],
  morocco,
  poland: [...tatryLocations.filter(point => countryPlaceIds.poland.includes(point.id)), turbaczLocation],
  gorce: [turbaczLocation],
  slovakia: tatryLocations.filter(point => countryPlaceIds.slovakia.includes(point.id)),
}
const regionBounds = {
  sicily: [[36.6,12.3],[38.35,15.75]],
  alpy: [[43.8,5.2],[48.4,16.5]],
  jura: [[50.02,19.1],[50.85,20.05]],
  gorce: [[49.44,19.9],[49.68,20.35]],
}
const corners = bounds => bounds.map(([lat,lng]) => ({lat,lng}))

// Countries and mountain areas are stable geographic views, independent of trips.
// An area viewport is not a recorded route; only sourced locations become pins.
export function atlasTerrainProfile(id) {
  const path = atlasAncestry(id)
  let scope
  if (isMoroccoAtlas(id)) scope = 'morocco-atlas'
  else scope = [...path].reverse().find(node => node.kind === 'Kraj' || node.kind === 'Region')?.id
  if (!scope || scope === 'tatry') return null
  const node = atlasNodeById[scope]
  const existingLocations = scope === 'sicily' ? countries.italy : scope === 'alpy' ? [...swiss, ...alpsPlaces] : scope === 'morocco-atlas' ? morocco.filter(point => point.group) : countries[scope] || []
  const locations = [...existingLocations, ...plannedSummits.filter(peak => scope === 'alpy' || peak.countryIds.includes(scope))]
  const bounds = countryBounds[scope] || regionBounds[scope]
  return {
    id:scope, name:node.name, locations, countryId:node.kind === 'Kraj' ? scope : null,
    locationById:Object.fromEntries(locations.map(point => [point.id,point])),
    overview:bounds ? corners(bounds) : locations,
    resetLabel:node.kind === 'Kraj' ? 'Cały kraj' : 'Cały obszar',
    focusZoom:atlasNodeById[id]?.note ? 15.5 : scope === 'morocco' || ['etna','transalpina','transfagarasan'].includes(id) ? 11 : 13.5,
  }
}

export function readAtlasContext(search) {
  const params = new URLSearchParams(search)
  const scope = params.get('obszar'), id = params.get('atlas')
  const profile = scope && atlasTerrainProfile(scope)
  return profile?.id === scope && profile.locations.some(point => point.id === id) ? scope : null
}
