import React, { useEffect, useRef, useState } from 'react'
import { Minus, Plus, Maximize2, Mountain, House, Tent, X, MapPin, Route, Waves, Snowflake, Trees, Castle, Camera, Link, Check, Flag, Star } from 'lucide-react'
import { atlasNodeById } from '../data/atlasContent'
import { atlasPlaceIcon } from './atlasPlaceIcon'
import { tatryLocations, tatryLocationById } from '../data/tatryAtlas'
import { mercator, unproject, worldSize, fitTerrain, terrainMarkers, atlasTerrainLabels, visibleTerrainTiles, reprojectTerrainTile, gestureTerrain, zoomTerrainAt, clampTerrainZoom, MIN_TERRAIN_ZOOM, MAX_TERRAIN_ZOOM } from '../data/terrainMap'
import '../tatryTerrain.css'
import { CountryOutline } from './CountryOutline'
import { PhotoViewer } from './PhotoViewer'
import { ResponsivePhoto } from './ResponsivePhoto'
import { photoCount } from '../data/galleryNavigation'
import { readTerrainView, readTerrainTone, setTerrainView, atlasViewHref, ATLAS_SAVE_VIEW, ATLAS_VIEW_SAVED } from '../data/atlasViewState'
import { atlasShareHref } from '../data/sharePages'

const centerOf = entries => ({ x: entries.reduce((sum, point) => sum + point.x, 0) / entries.length, y: entries.reduce((sum, point) => sum + point.y, 0) / entries.length })
const pointDistance = entries => entries.length < 2 ? 0 : Math.hypot(entries[0].x - entries[1].x, entries[0].y - entries[1].y)
const markerIcons = { planned:Star, mountain:Mountain, village:House, hut:Tent, city:MapPin, route:Route, lakes:Waves, glacier:Snowflake, forest:Trees, castle:Castle, film:Camera, waterfall:Waves, race:Flag }

export function TatryTerrainMap({ points, photoPlaces = null, selectedId, onSelect, focusRequest = 0, locations = tatryLocations, locationById = tatryLocationById, regionId = 'tatry', resetLabel = 'Całe Tatry', surfaceLabel = 'Mapa terenu Tatr. Przesuwaj palcem lub strzałkami. Plus i minus przybliżają, Home pokazuje całe Tatry.', initialTone = 'natural', overviewPoints = null, focusZoom = 14, countryId = null, embedded = false, renderOverlay = null, trackFocus = null, initialViewport = null, onViewportChange = null }) {
  // Leave room for the atlas controls above and below the map. Route overlays fit the full track.
  const paddingY = embedded ? 0 : 106
  const initialView = (id, pins, viewport) => locationById[id] ? { ...mercator(locationById[id]), zoom: focusZoom } : fitTerrain(overviewPoints || (pins.length ? pins : locations), viewport, 14, paddingY)
  const [bookmark] = useState(() => embedded ? null : readTerrainView(window.location.search))
  const [size, setSize] = useState({ width: 800, height: 500 })
  const [view, setView] = useState(() => initialViewport || bookmark?.view || initialView(selectedId, points, size))
  const [tone, setTone] = useState(() => (!embedded && readTerrainTone(window.location.search)) || initialTone)
  const [shareResult, setShareResult] = useState(null)
  const shareInput = useRef(null), shareRequest = useRef(0)
  const currentShareUrl = embedded ? '' : window.location.origin + atlasShareHref(atlasViewHref(window.location.search, { view, tone }))
  const shareUrlRef = useRef(currentShareUrl)
  shareUrlRef.current = currentShareUrl
  const shareState = shareResult?.url === currentShareUrl ? shareResult.state : null
  const shareUrl = shareResult?.url || ''
  // A result belongs to the copied view, not just the mounted map. Invalidate
  // pending copies too, including when a filter changes before clipboard settles.
  useEffect(() => { shareRequest.current++; setShareResult(null) }, [currentShareUrl])
  useEffect(() => () => { shareRequest.current++ }, [])
  const closeShare = () => { shareRequest.current++; setShareResult(null) }
  const [hovered, setHovered] = useState(null)
  const [tileStatus, setTileStatus] = useState({})
  const [retry, setRetry] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [fullscreenError, setFullscreenError] = useState(false)
  const [nearbyChoices, setNearbyChoices] = useState(null)
  const [photoView, setPhotoView] = useState(null)
  const photoTrigger = useRef(null)
  const surface = useRef(null), frame = useRef(null)
  const viewRef = useRef(view), sizeRef = useRef(size), toneRef = useRef(tone)
  const gesture = useRef(null), pointers = useRef(new Map()), interacted = useRef(Boolean(bookmark || initialViewport))
  const selectionFromMap = useRef(null)
  const previousSelection = useRef(`${selectedId}/${focusRequest}`)
  const lastLoadedTiles = useRef([])
  const pointsRef = useRef(points), selectedRef = useRef(selectedId)
  const pendingFrame = useRef(null), pendingView = useRef(null)
  pointsRef.current = points; selectedRef.current = selectedId; sizeRef.current = size

  const viewportCallback = useRef(onViewportChange)
  viewportCallback.current = onViewportChange
  useEffect(() => { viewportCallback.current?.({ view, size }) }, [view, size])

  const saveView = () => {
    if (embedded) return
    if (!interacted.current) return
    const url = new URL(window.location.href)
    // A departing map must never overwrite the history entry of another place.
    if ((url.searchParams.get('atlas') || 'world') !== selectedRef.current) return
    setTerrainView(url.searchParams,viewRef.current,toneRef.current)
    const next = url.pathname + url.search + url.hash
    if (next === window.location.pathname + window.location.search + window.location.hash) return
    try {
      window.history.replaceState(window.history.state,'',next)
      window.dispatchEvent(new Event(ATLAS_VIEW_SAVED))
    } catch { /* Map gestures remain usable if history updates are restricted. */ }
  }
  useEffect(() => {
    const timer = setTimeout(saveView,350)
    return () => clearTimeout(timer)
  }, [view,tone,selectedId])
  useEffect(() => {
    const leaving = event => { if (event.target.closest?.('a[href]')) saveView() }
    window.addEventListener(ATLAS_SAVE_VIEW,saveView)
    window.addEventListener('pagehide',saveView)
    document.addEventListener('click',leaving,true)
    document.addEventListener('auxclick',leaving,true)
    return () => {
      window.removeEventListener(ATLAS_SAVE_VIEW,saveView)
      window.removeEventListener('pagehide',saveView)
      document.removeEventListener('click',leaving,true)
      document.removeEventListener('auxclick',leaving,true)
    }
  }, [])
  useEffect(() => { if (shareState === 'manual' || shareState === 'copied') { shareInput.current?.focus(); shareInput.current?.select() } }, [shareState])
  const changeTone = next => {
    interacted.current = true; toneRef.current = next; setTone(next); saveView()
  }
  const copyView = async () => {
    interacted.current = true; saveView()
    const url = window.location.origin + atlasShareHref(atlasViewHref(window.location.search,{view:viewRef.current,tone:toneRef.current}))
    const request = ++shareRequest.current
    setShareResult(null)
    const finish = state => {
      const latestUrl = window.location.origin + atlasShareHref(atlasViewHref(window.location.search, { view: viewRef.current, tone: toneRef.current }))
      if (request === shareRequest.current && url === latestUrl && url === shareUrlRef.current) setShareResult({ url, state })
    }
    try {
      await navigator.clipboard.writeText(url)
      finish('copied')
    } catch { finish('manual') }
  }

  const commit = next => {
    const safe = { x: Math.max(0, Math.min(1, next.x)), y: Math.max(0, Math.min(1, next.y)), zoom: clampTerrainZoom(next.zoom) }
    viewRef.current = safe; setView(safe)
  }
  useEffect(() => {
    if (!trackFocus) return
    interacted.current = true
    commit({ ...mercator(trackFocus), zoom: viewRef.current.zoom })
  }, [trackFocus])
  const schedule = next => {
    pendingView.current = next
    if (pendingFrame.current !== null) return
    pendingFrame.current = requestAnimationFrame(() => { pendingFrame.current = null; commit(pendingView.current) })
  }
  const zoom = (delta, anchor = { x: sizeRef.current.width / 2, y: sizeRef.current.height / 2 }, saveImmediately = true) => {
    interacted.current = true; setHovered(null); setNearbyChoices(null)
    commit(zoomTerrainAt(viewRef.current, viewRef.current.zoom + delta, anchor, sizeRef.current))
    if (saveImmediately) saveView()
  }
  const reset = () => {
    interacted.current = true; setHovered(null); setNearbyChoices(null)
    commit(fitTerrain(overviewPoints || locations, sizeRef.current, 14, paddingY))
    saveView()
  }
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const next = { width: entry.contentRect.width, height: entry.contentRect.height }
      if (!next.width || !next.height) return
      setSize(next); sizeRef.current = next
      if (!interacted.current) commit(initialView(selectedRef.current, pointsRef.current, next))
    })
    observer.observe(surface.current)
    return () => { observer.disconnect(); if (pendingFrame.current !== null) cancelAnimationFrame(pendingFrame.current) }
  }, [])
  useEffect(() => {
    const selectionKey = `${selectedId}/${focusRequest}`
    if (previousSelection.current === selectionKey) return
    previousSelection.current = selectionKey
    const point = locationById[selectedId]
    setNearbyChoices(null)
    if (selectionFromMap.current === selectedId) { selectionFromMap.current = null; saveView(); return }
    if (point) { interacted.current = true; commit({ ...mercator(point), zoom: embedded ? focusZoom : Math.max(focusZoom, viewRef.current.zoom) }); saveView() }
    else if (selectedId === regionId) reset()
  }, [selectedId, focusRequest])
  useEffect(() => {
    const element = surface.current
    const wheel = event => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      const rect = element.getBoundingClientRect()
      zoom(Math.max(-.5, Math.min(.5, -event.deltaY / 250)), { x: event.clientX - rect.left, y: event.clientY - rect.top }, false)
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [])
  useEffect(() => {
    const changed = () => {
      const active = document.fullscreenElement === frame.current
      setExpanded(active)
      if (active) surface.current?.focus({ preventScroll: true })
      else frame.current?.querySelector('.cz-terrain-expand')?.focus({ preventScroll: true })
    }
    document.addEventListener('fullscreenchange', changed)
    return () => document.removeEventListener('fullscreenchange', changed)
  }, [])
  const toggleFullscreen = async () => {
    setFullscreenError(false)
    try {
      if (document.fullscreenElement === frame.current) await document.exitFullscreen()
      else await frame.current.requestFullscreen()
    } catch { setFullscreenError(true) }
  }

  const startGesture = () => {
    const positions = [...pointers.current.values()]
    if (!positions.length) { gesture.current = null; setDragging(false); return }
    gesture.current = { center: centerOf(positions), distance: pointDistance(positions), view: viewRef.current }
  }
  const pointerDown = event => {
    if (event.target.closest('button,a') || (event.pointerType === 'mouse' && event.button !== 0)) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointers.current.set(event.pointerId, { x: event.clientX - rect.left, y: event.clientY - rect.top })
    event.currentTarget.setPointerCapture(event.pointerId)
    interacted.current = true; setHovered(null); setDragging(true); startGesture()
  }
  const pointerMove = event => {
    if (!pointers.current.has(event.pointerId)) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointers.current.set(event.pointerId, { x: event.clientX - rect.left, y: event.clientY - rect.top })
    const positions = [...pointers.current.values()], current = centerOf(positions), start = gesture.current
    if (!start) return
    const distance = pointDistance(positions)
    schedule(gestureTerrain(start.view, start.center, current, distance && start.distance ? Math.log2(distance / start.distance) : 0, sizeRef.current))
  }
  const pointerEnd = event => {
    if (!pointers.current.has(event.pointerId)) return
    if (pendingFrame.current !== null) { cancelAnimationFrame(pendingFrame.current); pendingFrame.current = null; commit(pendingView.current) }
    pointers.current.delete(event.pointerId)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    startGesture()
    saveView()
  }
  const pickPlace = (point, trigger) => {
    selectionFromMap.current = point.id === selectedId ? null : point.id
    onSelect(point.id)
    setNearbyChoices(null)
    const gallery = photoPlaces?.get(point.id)
    if (gallery) {
      photoTrigger.current = trigger
      setPhotoView({ gallery, current: gallery.start })
    }
  }
  const pick = (group, trigger) => {
    interacted.current = true
    if (group.points.length === 1) return pickPlace(group.points[0], trigger)
    if (viewRef.current.zoom >= MAX_TERRAIN_ZOOM - .1) { setNearbyChoices(group.points); return }
    const fitted = fitTerrain(group.points, sizeRef.current, MAX_TERRAIN_ZOOM, paddingY)
    interacted.current = true; setHovered(null)
    commit({ ...fitted, zoom: Math.max(fitted.zoom, Math.min(MAX_TERRAIN_ZOOM, viewRef.current.zoom + 1)) })
    saveView()
    surface.current?.focus({ preventScroll: true })
  }
  const keyDown = event => {
    if (event.target !== event.currentTarget) return
    const offsets = { ArrowLeft: [-80, 0], ArrowRight: [80, 0], ArrowUp: [0, -80], ArrowDown: [0, 80] }
    if (offsets[event.key]) {
      event.preventDefault(); interacted.current = true
      const [dx, dy] = offsets[event.key], current = viewRef.current, scale = worldSize(current.zoom)
      commit({ ...current, x: current.x + dx / scale, y: current.y + dy / scale })
    } else if (['+', '=', '-', 'Home'].includes(event.key)) {
      event.preventDefault()
      if (event.key === 'Home') reset(); else zoom(event.key === '-' ? -1 : 1)
    }
  }

  const tiles = visibleTerrainTiles(view, size)
  const failed = tiles.filter(tile => tileStatus[tile.key] === 'error').length
  const loaded = tiles.filter(tile => tileStatus[tile.key] === 'loaded').length
  const backdrop = lastLoadedTiles.current.filter(tile => !tiles.some(current => current.key === tile.key)).map(tile => reprojectTerrainTile(tile, view, size)).filter(tile => tile.left < size.width && tile.top < size.height && tile.left + tile.size > 0 && tile.top + tile.size > 0)
  useEffect(() => { if (loaded === tiles.length) lastLoadedTiles.current = tiles }, [tiles, loaded])
  const groups = terrainMarkers(points, view, size)
  // Embedded trip stories may supply their own points without adding atlas nodes.
  const nameOf = id => atlasNodeById[id]?.name || locationById[id]?.name || id
  const activeGroup = groups.find(group => group.points.some(point => point.id === selectedId))
  const labels = embedded ? [] : atlasTerrainLabels(groups, size, view.zoom, selectedId, hovered, atlasNodeById)
  const labelGroup = embedded && (groups.find(group => group.id === hovered) || activeGroup)
  const label = labelGroup ? labelGroup.points.length === 1 ? nameOf(labelGroup.points[0].id) : labelGroup === activeGroup && !hovered ? nameOf(selectedId) : `${labelGroup.points.slice(0, 2).map(point => nameOf(point.id)).join(' · ')}${labelGroup.points.length > 2 ? '…' : ''}` : null
  const labelWidth = label ? Math.min(200, Math.max(90, label.length * 6 + 20)) : 0
  const latitude = unproject(view).lat
  const metersPerPixel = 40075016.686 * Math.cos(latitude * Math.PI / 180) / worldSize(view.zoom)
  const scaleDistance = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000].filter(distance => distance / metersPerPixel <= 90).pop() || 50

  return <div ref={frame} className={`cz-terrain-frame ${expanded ? 'is-expanded' : ''} is-${tone} ${embedded ? '' : 'is-place-atlas'}`}>
    <div className={`cz-terrain-surface ${dragging ? 'is-dragging' : ''}`} ref={surface} tabIndex={0} role="region" aria-label={surfaceLabel}
      onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd} onKeyDown={keyDown} onKeyUp={saveView}
      onDoubleClick={event => { if (event.target.closest('button,a')) return; const rect = event.currentTarget.getBoundingClientRect(); zoom(1, { x: event.clientX - rect.left, y: event.clientY - rect.top }) }}>
      {countryId && <CountryOutline countryId={countryId} view={view} size={size} />}
      <div className="cz-terrain-tiles" aria-hidden="true">
        {backdrop.map(tile => <img key={`backdrop/${tile.key}`} src={tile.src} alt="" draggable={false} referrerPolicy="strict-origin-when-cross-origin" style={{ left: tile.left, top: tile.top, width: tile.size + .5, height: tile.size + .5 }} />)}
        {tiles.map(tile => <img key={`${retry}/${tile.key}`} src={tile.src} alt="" draggable={false} referrerPolicy="strict-origin-when-cross-origin" style={{ left: tile.left, top: tile.top, width: tile.size + .5, height: tile.size + .5 }}
        onLoad={() => setTileStatus(current => current[tile.key] === 'loaded' ? current : { ...current, [tile.key]: 'loaded' })}
        onError={() => setTileStatus(current => current[tile.key] === 'error' ? current : { ...current, [tile.key]: 'error' })} />)}</div>
      {renderOverlay?.(view, size)}
      {groups.map(group => {
        const point = group.points[0]
        const stack = group.points.length > 1
        const gallery = photoPlaces?.get(point.id)
        const thumbnail = gallery && (!stack || group.points.every(member => photoPlaces.has(member.id))) && gallery.photos[gallery.start]
        const opensPhotos = !!thumbnail && !stack
        const place = !embedded && atlasNodeById[point.id]
        const planned = group.points.length === 1 && point.status === 'planned'
        const Icon = (place && atlasPlaceIcon(place)) || markerIcons[point.icon] || (embedded ? Mountain : MapPin)
        return <button type="button" key={group.id} style={{ left: group.x, top: group.y }} className={`cz-terrain-marker ${stack ? 'is-stack' : ''} ${planned ? 'is-planned' : ''} ${activeGroup === group ? 'is-active' : ''} ${thumbnail ? 'has-photo' : ''}`}
          aria-description={group.points.length === 1 ? place?.kind : undefined}
          tabIndex={group.x >= 22 && group.x <= size.width - 22 && group.y >= 22 && group.y <= size.height - 22 ? 0 : -1}
          aria-label={opensPhotos ? `Otwórz zdjęcia: ${gallery.title} · ${photoCount(gallery.photos.length)}` : !stack ? `Wybierz: ${nameOf(point.id)}${planned ? ' — w planach' : ''}` : `Przybliż ${regionId === 'tatry' ? 'szczyty' : 'miejsca'}: ${group.points.map(member => nameOf(member.id)).join(', ')}`}
          aria-haspopup={opensPhotos ? 'dialog' : undefined}
          aria-pressed={!stack && !opensPhotos ? point.id === selectedId : undefined}
          onClick={event => pick(group, event.currentTarget)} onPointerEnter={() => !dragging && setHovered(group.id)} onPointerLeave={() => setHovered(null)} onFocus={() => setHovered(group.id)} onBlur={() => setHovered(null)}>
          <span aria-hidden="true">
            {thumbnail && <ResponsivePhoto photo={thumbnail} sizes="40px" alt="" draggable={false} loading="lazy" />}
            {stack ? group.points.length : opensPhotos ? <Camera size={11} /> : <Icon size={embedded ? 13 : 16} aria-hidden="true" />}
          </span>
        </button>
      })}
      {labels.map(item => <div key={item.id} aria-hidden="true"
        className={`cz-terrain-label ${item.selected ? 'is-selected' : item.primary ? 'is-hovered' : 'is-neighbour'}`}
        style={{ maxWidth: item.width, left: item.left + item.width / 2, top: item.top }}>
        <span>{item.title}</span>
        {item.note && <small className={item.planned ? 'is-planned' : undefined}>{item.note}</small>}
      </div>)}
      {label && <div className="cz-terrain-label" style={{ width: labelWidth, left: Math.max(8, Math.min(size.width - labelWidth - 8, labelGroup.x - labelWidth / 2)), top: Math.max(64, labelGroup.y - 56) }}>{label}{labelGroup.points.length === 1 && labelGroup.points[0].status === 'planned' && <small className="is-planned">☆ W planach</small>}{labelGroup.points.length > 1 && <small>Kliknij, aby przybliżyć</small>}</div>}
      {nearbyChoices && <div className="cz-terrain-nearby"><button className="cz-terrain-close" aria-label="Zamknij wybór miejsca" onClick={() => setNearbyChoices(null)}><X size={15} /></button>{nearbyChoices.map(point => <button type="button" key={point.id} onClick={() => pickPlace(point, surface.current)}>{nameOf(point.id)}{photoPlaces?.has(point.id) ? ' · Zdjęcia' : ' →'}</button>)}</div>}
    </div>
    {photoView && <div className="cz-terrain-photo-dialog" data-single={photoView.gallery.photos.length === 1}>
      <PhotoViewer gallery={photoView.gallery} current={photoView.current} trigger={photoTrigger}
        onStep={delta => setPhotoView(({ gallery, current }) => ({ gallery, current: (current + delta + gallery.photos.length) % gallery.photos.length }))}
        onClose={() => setPhotoView(null)} />
    </div>}
    <div className="cz-terrain-top">
      <button type="button" className="cz-terrain-reset" onClick={reset}><Mountain size={15} aria-hidden="true" />{resetLabel}</button>
      <div className="cz-terrain-tone" role="group" aria-label="Kolor mapy"><button type="button" aria-pressed={tone === 'dark'} onClick={() => changeTone('dark')}>Ciemna</button><button type="button" aria-pressed={tone === 'natural'} onClick={() => changeTone('natural')}>Naturalna</button></div>
    </div>
    <div className="cz-terrain-controls" role="group" aria-label="Sterowanie mapą terenu">
      <button type="button" aria-label="Przybliż teren" disabled={view.zoom >= MAX_TERRAIN_ZOOM} onClick={() => zoom(1)}><Plus size={18} /></button>
      <button type="button" aria-label="Oddal teren" disabled={view.zoom <= MIN_TERRAIN_ZOOM} onClick={() => zoom(-1)}><Minus size={18} /></button>
      {document.fullscreenEnabled && <button type="button" className="cz-terrain-expand" aria-label={expanded ? 'Zamknij duży widok mapy' : 'Duży widok mapy'} aria-pressed={expanded} onClick={toggleFullscreen}>{expanded ? <X size={17} /> : <Maximize2 size={17} />}</button>}
    </div>
    {loaded < tiles.length && !failed && <div className="cz-terrain-loading" role="status">Wczytywanie mapy…</div>}
    {failed > 0 && <div className="cz-terrain-error" role="status"><span>{loaded ? 'Część mapy nie została wczytana.' : 'Podkład mapy jest chwilowo niedostępny.'}</span><button type="button" onClick={() => { setTileStatus({}); setRetry(current => current + 1) }}>Ponów</button></div>}
    {fullscreenError && <div className="cz-terrain-error" role="status">Pełny ekran jest niedostępny w tej przeglądarce.<button type="button" onClick={() => setFullscreenError(false)}>Zamknij</button></div>}
    <div className="cz-terrain-scale" aria-hidden="true"><span>{scaleDistance >= 1000 ? `${scaleDistance / 1000} km` : `${scaleDistance} m`}</span><i style={{ width: scaleDistance / metersPerPixel }} /></div>
    {!embedded && <button type="button" className="cz-terrain-share" onClick={copyView} aria-label="Skopiuj link do widoku mapy">{shareState === 'copied' ? <Check size={14} aria-hidden="true" /> : <Link size={14} aria-hidden="true" />}<span>{shareState === 'copied' ? 'Skopiowano' : 'Kopiuj widok'}</span></button>}
    {shareState === 'copied' && <span className="cz-terrain-share-status" role="status">Link do widoku mapy skopiowany.</span>}
    {(shareState === 'manual' || shareState === 'copied') && <div className="cz-terrain-share-manual"><button type="button" aria-label="Zamknij link do mapy" onClick={closeShare}><X size={15} /></button><label>Link do tego widoku<input ref={shareInput} aria-label="Link do widoku mapy" readOnly value={shareUrl} onFocus={event => event.target.select()} /></label><small>{shareState === 'copied' ? 'Możesz też skopiować link z tego pola.' : 'Zaznacz link i skopiuj go.'}</small></div>}
    <div className="cz-terrain-attribution">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> · <a href="https://github.com/sletuffe/OpenTopoMap" target="_blank" rel="noreferrer">OpenTopoMap-R</a> · <a href="https://openmaps.fr/donate" target="_blank" rel="noreferrer">Wesprzyj mapy</a>{countryId && <> · <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Obrys: Natural Earth</a></>}</div>
  </div>
}
