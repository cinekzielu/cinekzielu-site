import catalog from './routeCatalog.json' with { type: 'json' }
import { routeYears, sortRoutes } from './routeAtlas.js'
import { summarizeRoutes } from './routeSummary.js'
import { summitYears, filterSummits, defaultSummitFilters } from './summits.js'

const bands = [
  { floor: 4000, label: '4000 m i wyżej' },
  { floor: 3000, label: '3000–3999 m' },
  { floor: 2500, label: '2500–2999 m' },
  { floor: 2000, label: '2000–2499 m' },
  { floor: 0, label: 'Poniżej 2000 m' },
]

// Summit evidence and the track archive are independent. In particular a GPX
// date never resolves an undated winter ascent and a track can record an attempt.
function summarizeYear(year) {
  const peaks = filterSummits({ ...defaultSummitFilters, year })
  const ascents = peaks.flatMap(peak => peak.ascents)
  const tracks = catalog.filter(row => year === 'all' || row.sortDate.slice(0, 4) === year)
  const { count, distance, ascent } = summarizeRoutes(tracks)
  const seasons = { lato: 0, zima: 0, unknown: 0 }
  for (const visit of ascents) seasons[visit.season || 'unknown']++
  const heights = bands.map(band => ({ ...band, count: 0 }))
  for (const peak of peaks) heights.find(band => peak.altitude >= band.floor).count++
  return {
    year, summits: peaks.length, visits: ascents.length, seasons, heights,
    undated: ascents.filter(a => !a.year).length,
    tracks: count, distance, ascent, highest: peaks[0], longest: sortRoutes(tracks, 'distance')[0],
  }
}

export const mountainYears = [...new Set([...summitYears, ...routeYears])].sort()
export const mountainStats = Object.fromEntries(['all', ...mountainYears].map(year => [year, summarizeYear(year)]))

// Keep the panel's year independent of the list's filters (rok, pasmo, sezon).
export function readMountainYear(search) {
  const year = new URLSearchParams(search).get('bilans')
  return mountainYears.includes(year) ? year : 'all'
}
export function mountainStatsHref(search, year, open = true) {
  const params = new URLSearchParams(search)
  if (open && mountainYears.includes(year)) params.set('bilans', year)
  else params.delete('bilans')
  return '/szczyty' + (params.size ? '?' + params : '') + (open ? '#liczby' : '')
}
