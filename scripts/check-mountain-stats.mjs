import assert from 'node:assert/strict'
import { mountainStats, mountainYears, readMountainYear, mountainStatsHref } from '../src/data/mountainStats.js'
import { summitFiltersHref, readSummitFilters, filterSummits } from '../src/data/summits.js'
import { readRouteAtlas, routeAtlasHref } from '../src/data/routeAtlas.js'
import { routeLink } from '../src/data/relatedRoutes.js'
import { summarizeRoutes } from '../src/data/routeSummary.js'
import { summitPageHref } from '../src/data/summitPages.js'
import catalog from '../src/data/routeCatalog.json' with { type: 'json' }

const { all } = mountainStats
const count = rows => rows.reduce((total, row) => total + row.count, 0)
const annual = key => mountainYears.reduce((total, year) => total + mountainStats[year][key], 0)
const url = path => new URL(path, 'https://www.cinekzielu.pl')
assert.equal(all.visits, annual('visits') + all.undated)
assert.equal(all.undated, 2)
assert.equal(all.summits, 43)
assert.equal(all.visits, 51)
assert.deepEqual(all.seasons, { lato: 27, zima: 10, unknown: 14 })
assert.deepEqual(all.heights.map(band => band.count), [2, 1, 13, 20, 7])
assert.equal(annual('tracks'), all.tracks)
assert.equal(annual('ascent'), all.ascent)
assert.equal(annual('distance').toFixed(1), all.distance.toFixed(1))
assert.deepEqual(summarizeRoutes([...catalog, { id: 'kasprowy-2025' }, { id: 'toubkal-zejscie-2025' }, { id: 'lodowy-lato-2026' }]),
  { count: all.tracks, ascent: all.ascent, distance: all.distance })
assert.equal(mountainStats['2026'].summits, 19)
assert.deepEqual(mountainStats['2026'].seasons, { lato: 15, zima: 4, unknown: 0 })
assert.equal(mountainStats['2024'].seasons.unknown, 11)
assert.equal(mountainStats['2025'].seasons.unknown, 3)
assert.equal(mountainStats['2025'].seasons.zima, 4)
assert.equal(mountainStats['2025'].longest.id, 'swinica-2025')
assert.equal(mountainStats['2025'].highest.id, 'toubkal')
assert.equal(all.highest.id, 'dufourspitze')
assert.equal(all.highest.altitude, 4634)
assert.equal(readMountainYear('?bilans=1900'), 'all')
assert.equal(mountainStatsHref('?rok=2026&bilans=2024', '2025', false), '/szczyty?rok=2026')

for (const [year, data] of Object.entries(mountainStats)) {
  const panel = url(mountainStatsHref('?rok=2026&pasmo=Tatry', year))
  assert.equal(panel.hash, '#liczby')
  assert.equal(readMountainYear(panel.search), year)
  assert.equal(readSummitFilters(panel.search).year, '2026')
  assert.equal(readSummitFilters(panel.search).range, 'Tatry')
  const peaks = filterSummits(readSummitFilters(url(summitFiltersHref({ year })).search))
  assert.equal(peaks.length, data.summits)
  assert(!peaks.some(p => p.id === 'matterhorn'))
  assert.equal(data.summits, count(data.heights))
  assert.equal(data.visits, data.seasons.zima + data.seasons.lato + data.seasons.unknown)
  const rows = catalog.filter(row => year === 'all' || row.sortDate.startsWith(year))
  assert.equal(data.tracks, new Set(rows.map(r => r.id)).size)
  assert.equal(data.ascent, rows.reduce((sum, r) => sum + r.ascentEstimate, 0))
  assert.equal(data.distance.toFixed(1), rows.reduce((sum, r) => sum + r.distance, 0).toFixed(1))
  assert.equal(data.longest.distance, Math.max(...rows.map(r => r.distance)))
  assert.equal(data.highest.altitude, Math.max(...peaks.map(p => p.altitude)))
  assert.equal(readRouteAtlas(url(routeLink(data.longest.id)).search).selected, data.longest.id)
  assert.equal(readRouteAtlas(url(routeAtlasHref({ view: 'list', year })).search).year, year)
  if (!summitPageHref(data.highest.id, year)) {
    const filters = readSummitFilters(url(summitFiltersHref({ query: data.highest.name, year })).search)
    assert(filterSummits(filters).some(p => p.id === data.highest.id))
  }
}
console.log('Mountain statistics verified', all.summits, all.visits, all.tracks, all.distance.toFixed(1), all.ascent)
