import React, { useEffect, useMemo, useState } from 'react'
import { tripRoutes } from '../data/tripRoutes'
import { buildTrackGeometry } from '../data/routeGeometry'
import { mercator, terrainSvgViewport } from '../data/terrainMap'
import './AtlasTracks.css'

// Keep the exact segment breaks from the route catalogue. Compute the path
// strings and bounds once per loaded recording, never during a pan or pinch.
const geometryCache = new WeakMap()
function trackGeometry(track) {
  if (!geometryCache.has(track)) {
    const { points, paths } = buildTrackGeometry(track)
    let south = Infinity, west = Infinity, north = -Infinity, east = -Infinity
    for (const { lat, lng } of points) {
      south = Math.min(south, lat)
      north = Math.max(north, lat)
      west = Math.min(west, lng)
      east = Math.max(east, lng)
    }
    const nw = mercator({ lat: north, lng: west })
    const se = mercator({ lat: south, lng: east })
    geometryCache.set(track, { paths, nw, se })
  }
  return geometryCache.get(track)
}

const routeKey = rows => [...new Set(rows.map(row => row.id))].sort().join(',')

export function useAtlasTracks(rows = [], enabled = false, selectedRoutes = []) {
  const key = enabled ? routeKey(rows) : ''
  const selectedKey = key ? routeKey(selectedRoutes) : ''
  const [result, setResult] = useState(null)
  useEffect(() => {
    if (!key) { setResult(null); return }
    let cancelled = false
    const ids = key.split(',')
    const tracks = []
    let failed = false
    async function load() {
      // Avoid queuing the whole Tatra catalogue if the user switches areas.
      for (let i = 0; i < ids.length; i += 4) {
        const batch = await Promise.allSettled(ids.slice(i, i + 4).map(async id => {
          const { default: track } = await tripRoutes[id].load()
          return cancelled ? null : { id, ...trackGeometry(track) }
        }))
        if (cancelled) return
        for (const item of batch) {
          if (item.status === 'fulfilled') tracks.push(item.value)
          else failed = true
        }
        setResult({ key, tracks: [...tracks], loading: i + 4 < ids.length, failed })
      }
    }
    load()
    return () => { cancelled = true }
  }, [key])

  const current = result?.key === key ? result : null
  const renderOverlay = useMemo(() => {
    if (!current?.tracks.length) return null
    const selected = new Set(selectedKey.split(','))
    const highlight = current.tracks.some(track => selected.has(track.id))
    const lines = current.tracks.map(({ id, paths, nw, se }) => {
      const active = selected.has(id)
      const style = active ? 'is-highlighted' : highlight ? 'is-muted' : ''
      const line = <g key={id} className={style} data-route={id}>
        {paths.map((d, index) => <React.Fragment key={index}>
          <path d={d} className="cz-atlas-track-halo" vectorEffect="non-scaling-stroke" />
          <path d={d} className="cz-atlas-track-line" vectorEffect="non-scaling-stroke" />
        </React.Fragment>)}
      </g>
      return { active, line, nw, se }
    }).sort((a, b) => Number(a.active) - Number(b.active))
    return (view, size) => {
      const { viewBox, top, left, height, width } = terrainSvgViewport(view, size)
      return <svg className="cz-atlas-tracks" viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true">
        {lines.map(({ nw, se, line }) => nw.x <= left + width && se.x >= left && nw.y <= top + height && se.y >= top && line)}
      </svg>
    }
  }, [current, selectedKey])
  return { renderOverlay, loading: Boolean(key) && (current?.loading ?? true), failed: current?.failed ?? false }
}
