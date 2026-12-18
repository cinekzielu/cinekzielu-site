import { supplementalSummitPlaces } from './supplementalSummitPlaces.js'
import { tatryLocations } from './tatryAtlas.js'
import { switzerlandPlaces } from './switzerlandPlaces.js'
import { moroccoPlaces } from './moroccoPlaces.js'
import { sicilyPlaces, hungaryPlaces } from './summer2026Places.js'
import { alpsCountryIds, alpsPlaces } from './alpsPlaces.js'
import { romaniaPlaces } from './romaniaPlaces.js'

// Short, author-confirmed stops without an album or a GPX. The coordinates
// refer to the public landmark, never to the photographer's position.
export const notedPlaces = [{
  id: 'monachium', name: 'Monachium', kind: 'Miasto', parent: 'germany', view: 'terrain', icon: 'city',
  lat: 48.1768, lng: 11.5591,
  coordinateSource: 'https://newsroom.bmwgroup.com/global/de/bmw-museum-presseinformation-2026/',
  note: { year: '2025', date: 'Początek 2025', title: 'Muzeum BMW', address: 'Am Olympiapark 2' },
  aliases: 'München Munich BMW Museum Bawaria',
  description: 'Na początku 2025 roku byłem w Monachium. Głównym punktem wyjazdu było Muzeum BMW.',
}]

// Country membership of the existing sourced points. Border summits can belong
// to both countries; the same film/gallery is still counted only once per view.
const border = ['rysy','swinica','mieguszowiecki-szczyt-wielki','szpiglasowy-wierch','walentkowy-wierch','starorobocianski-wierch','wolowiec','grzes','rakon','kasprowy-wierch','malolaczniak','ciemniak','kopa-kondracka']
export const countryPlaceIds = {
  romania:romaniaPlaces.map(place => place.id),
  italy:sicilyPlaces.map(place => place.id),
  hungary:hungaryPlaces.map(place => place.id),
  poland:['giewont','koscielec','turbacz',...border],
  slovakia:tatryLocations.filter(point => !['giewont','koscielec'].includes(point.id)).map(point => point.id),
  ...Object.fromEntries(alpsCountryIds.map(id => [id, [...alpsPlaces, ...notedPlaces].filter(place => place.parent === id).map(place => place.id)])),
  switzerland:[...supplementalSummitPlaces.filter(p => p.parent === 'switzerland').map(p => p.id), ...switzerlandPlaces.map(place => place.id), ...alpsPlaces.filter(place => place.parent === 'switzerland').map(place => place.id)],
  morocco:moroccoPlaces.map(place => place.id),
}
