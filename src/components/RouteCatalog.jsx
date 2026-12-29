import { List, Map as MapIcon } from 'lucide-react'
import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { RouteLinkNotice } from './RouteLinkNotice'
import { CollectionShell } from './CollectionShell'
import { SaveButton } from './SavedItems'
import { TripRoute } from './TripRoute'
import { RoutePhotoPreview } from './RoutePhotoPreview'
import { SimilarRoutes } from './RelatedRoutes'
import { RouteCard } from './RouteCard'
import { RouteLoadBoundary } from './RouteLoadBoundary'
import { areaKey, viewportArea, trackInArea } from '../data/routeArea'
import { summarizeRoutes } from '../data/routeSummary'
import { RouteComparison } from './RouteComparison'
import { ComparisonPicks } from './ComparisonPicks'
import { useInitialLocation } from '../PageLocation'
import { tripRoutes } from '../data/tripRoutes'
import { requiredRouteTracks } from '../data/routeTrackLoader'
import { highestPeak, readRouteAtlas, routeAtlasHref, routeHref, distanceFilters, ascentFilters, matchesRouteFilters, routeRegions, routeSorts, sortRoutes, routeYears, materialFilters } from '../data/routeAtlas'
import catalog from '../data/routeCatalog.json'
import '../routeCatalog.css'
import { MaterialIcon } from './MaterialIcon'
import '../cardDetails.css'

const AtlasMap = lazy(() => import('./RouteAtlasMap'))
const number = (value, digits = 0) => value.toLocaleString('pl-PL', { maximumFractionDigits: digits })
export function RouteCatalog() {
  const initial = useInitialLocation()
  const mapSection = useRef(null)
  const listSection = useRef(null)
  const searchRef = useRef(initial.search)
  const [state, setState] = useState(() => readRouteAtlas(initial.search))
  const [tracks, setTracks] = useState({})
  const [loadError, setLoadError] = useState(false)
  const [retry, setRetry] = useState(0)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [viewport, setViewport] = useState(null)
  const [areaViewport, setAreaViewport] = useState(null)
  const [hovered, setHovered] = useState(null)
  const [profilePoint, setProfilePoint] = useState(null)
  const [mapNearby, setMapNearby] = useState(false)
  const [listInView, setListInView] = useState(false)
  const { region, distance, ascent, year, material, area, selected: requestedSelected, compare, view, sort } = state
  const candidates = useMemo(() => catalog.filter(row => matchesRouteFilters(row, { region, distance, ascent, year, material })), [region, distance, ascent, year, material])
  const requiredIds = requiredRouteTracks(candidates.map(row => row.id), state, mapNearby)
  const areaReady = !area || candidates.every(row => tracks[row.id])
  const selected = requestedSelected && (!areaReady || trackInArea(tracks[requestedSelected], area)) ? requestedSelected : null
  useEffect(() => {
    const sync = () => {
      if (searchRef.current === window.location.search) return
      searchRef.current = window.location.search
      setState(readRouteAtlas(window.location.search)); setHovered(null); setProfilePoint(null)
    }
    sync(); window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  useEffect(() => {
    if (view !== 'map' || mapNearby || !mapSection.current) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setMapNearby(true); observer.disconnect() }
    }, { rootMargin: '150px' })
    observer.observe(mapSection.current)
    return () => observer.disconnect()
  }, [view, mapNearby])
  useEffect(() => {
    if (view !== 'list' || !listSection.current) return
    const observer = new IntersectionObserver(([entry]) => setListInView(entry.isIntersecting), {
      rootMargin: '0px 0px -96px 0px',
    })
    observer.observe(listSection.current)
    return () => observer.disconnect()
  }, [view])
  useEffect(() => {
    let live = true
    setLoadError(false)
    const missing = requiredIds.filter(id => !tracks[id])
    if (!missing.length) return
    Promise.allSettled(missing.map(async id => [id, (await tripRoutes[id].load()).default]))
      .then(results => {
        if (!live) return
        const entries = results.filter(result => result.status === 'fulfilled').map(result => result.value)
        setTracks(current => ({ ...current, ...Object.fromEntries(entries) }))
        setLoadError(results.some(result => result.status === 'rejected'))
      })
    return () => { live = false }
  }, [retry, requiredIds.join(',')])
  const update = (patch, hash = '') => {
    setProfilePoint(null)
    const next = readRouteAtlas(routeAtlasHref({ ...state, ...patch }).split('?')[1] || '')
    setState(next)
    let href = routeAtlasHref(next)
    const savedKm = new URLSearchParams(window.location.search).get('km')
    if (next.compare.length === 2 && next.compare.join(',') === compare.join(',') && next.compareDays.join(',') === state.compareDays.join(',') && /^\d+(\.\d{1,3})?$/.test(savedKm || '')) href += `&km=${savedKm}`
    href += hash
    if (window.location.pathname + window.location.search + window.location.hash !== href) window.history.pushState({}, '', href)
    searchRef.current = window.location.search
  }
  const rows = useMemo(() => sortRoutes(candidates.filter(row => trackInArea(tracks[row.id], area)), sort), [candidates, area, tracks, sort])
  const summary = useMemo(() => summarizeRoutes(rows), [rows])
  const filtered = region !== 'all' || distance !== 'all' || ascent !== 'all' || year !== 'all' || material !== 'all' || Boolean(area)
  const chips = [
    region !== 'all' && { key:'region', label:region, patch:{region:'all'} },
    year !== 'all' && { key:'year', label:year, patch:{year:'all'} },
    material !== 'all' && { key:'material', label:materialFilters.find(item => item.id === material).label, patch:{material:'all'} },
    distance !== 'all' && { key:'distance', label:distanceFilters.find(item => item.id === distance).label, patch:{distance:'all'} },
    ascent !== 'all' && { key:'ascent', label:ascentFilters.find(item => item.id === ascent).label, patch:{ascent:'all'} },
    area && { key:'area', label:'Obszar mapy', patch:{area:null} },
  ].filter(Boolean)
  const hiddenComparison = compare.some(id => !rows.some(row => row.id === id))
  const clearFilters = () => { setHovered(null); update({ region: 'all', distance: 'all', ascent: 'all', year: 'all', material: 'all', area: null }) }
  const ready = mapNearby && candidates.every(row => tracks[row.id])
  const currentArea = viewport && viewportArea(viewport.view, viewport.size)
  const searchArea = () => {
    if (!currentArea) return
    setAreaViewport({ key: areaKey(currentArea), view: viewport.view })
    setHovered(null); update({ area: currentArea, selected: null })
  }
  const selectedRow = catalog.find(row => row.id === selected)
  const toggleCompare = id => update({ compare: compare.includes(id) ? compare.filter(value => value !== id) : compare.length < 2 ? [...compare, id] : compare, compareDays: ['all', 'all'] })
  const openComparison = (patch = {}) => {
    update(patch, '#porownanie')
    requestAnimationFrame(() => {
      const section = document.getElementById('porownanie')
      section?.scrollIntoView({ behavior: 'instant', block: 'start' })
      section?.focus({ preventScroll: true })
    })
  }
  const selectRoute = id => {
    update({ selected: id })
    if (view === 'list') { requestAnimationFrame(() => document.getElementById('profil')?.scrollIntoView({ behavior: 'instant', block: 'start' })); return }
    if (window.matchMedia('(max-width: 820px)').matches) mapSection.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
  }
  const selectRegion = value => { setHovered(null); update({ region: value, selected: null, area: null }) }
  const showProfilePoint = point => {
    const row = catalog.find(entry => entry.id === point.id)
    update({ view: 'map', selected: point.id, area: null, ...(matchesRouteFilters(row, state) ? {} : { region: 'all', distance: 'all', ascent: 'all', year: 'all', material: 'all' }) })
    setHovered(null); setProfilePoint(point)
    requestAnimationFrame(() => { mapSection.current?.scrollIntoView({ behavior: 'instant', block: 'start' }); mapSection.current?.focus({ preventScroll: true }) })
  }
  return <CollectionShell section="wyprawy" detail className="cz-routes">
    <div className="cz-gallery-intro"><h1>Trasy</h1><span className="cz-gallery-count">Trasy GPX · {catalog.length} · {routeRegions.join(' · ')}</span></div>
    <p className="cz-route-catalog-intro">Zobacz przebieg trasy na mapie albo porównaj dwa profile wysokości.</p>
    <RouteLinkNotice search={searchRef.current} outsideArea={areaReady && Boolean(requestedSelected) && !selected} />
    <ComparisonPicks state={state} onSelect={pick => openComparison({ compare: pick.compare, compareDays: pick.compareDays })} />
    <div className="cz-route-catalog-tools"><div role="group" aria-label="Pasmo tras">{[['all', 'Wszystkie'], ...routeRegions.map(name => [name, name])].map(([value, label]) => <button key={value} type="button" aria-pressed={region === value} onClick={() => selectRegion(value)}>{label}</button>)}</div><a href="#porownanie">Porównaj trasy <span>{compare.length}/2</span> ↓</a></div>
    <div className="cz-route-view-tools"><div role="group" aria-label="Widok tras">{[['map', 'Mapa'], ['list', 'Lista']].map(([value, label]) => <button type="button" key={value} aria-pressed={view === value} onClick={() => update({ view: value })}>{value === 'map' ? <MapIcon size={16} aria-hidden="true" /> : <List size={16} aria-hidden="true" />}{label}</button>)}</div><a href="#karta-trasy">Karta trasy ↓</a><label>Sortowanie<select value={sort} onChange={event => update({ sort: event.target.value })}>{routeSorts.map(entry => <option key={entry.id} value={entry.id}>{entry.label}</option>)}</select></label></div>
    <div className="cz-route-mobile-filter-bar"><button type="button" aria-controls="route-filter-panel" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(value => !value)}>{filtersOpen ? 'Zwiń filtry' : 'Filtry'}{chips.length > 0 && ` · ${chips.length}`} <span aria-hidden="true">{filtersOpen ? '−' : '+'}</span></button><a href={view === 'map' ? '#mapa-tras' : '#lista-tras'}>Do wyników ↓</a><span role="status">{areaReady ? `${rows.length} z ${catalog.length} tras` : loadError ? 'Obszar niedostępny' : 'Wczytywanie…'}</span></div>
    {chips.length > 0 && <div className="cz-route-filter-chips" role="group" aria-label="Aktywne filtry">{chips.map(chip => <button key={chip.key} type="button" aria-label={`Usuń filtr: ${chip.label}`} onClick={() => { setHovered(null); update(chip.patch) }}>{chip.label} <span aria-hidden="true">×</span></button>)}<button type="button" className="cz-route-clear-chips" onClick={clearFilters}>Wyczyść wszystkie</button></div>}
    <div id="route-filter-panel" className={`cz-route-filter-panel${filtersOpen ? ' is-open' : ''}`}>
    <div className="cz-route-filters" role="group" aria-label="Filtry tras">
      <label>Rok zapisu<select value={year} onChange={event => update({ year: event.target.value })}><option value="all">Wszystkie lata</option>{routeYears.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
      <label>Materiały z wyprawy<select value={material} onChange={event => update({ material: event.target.value })}>{materialFilters.map(entry => <option key={entry.id} value={entry.id}>{entry.label}</option>)}</select></label>
      <label>Dystans zapisu<select value={distance} onChange={event => { setHovered(null); update({ distance: event.target.value }) }}>{distanceFilters.map(entry => <option key={entry.id} value={entry.id}>{entry.label}</option>)}</select></label>
      <label>Suma podejść · GPS<select value={ascent} onChange={event => { setHovered(null); update({ ascent: event.target.value }) }}>{ascentFilters.map(entry => <option key={entry.id} value={entry.id}>{entry.label}</option>)}</select></label>
      <div><span role="status">Trasy: {rows.length} z {catalog.length}</span>{filtered && <button type="button" onClick={clearFilters}>Wyczyść filtry</button>}</div>
    </div>
    <p className="cz-route-filter-explainer">Rok dotyczy zapisu GPS. Materiały są z powiązanej wyprawy; zdjęcia nie obejmują kadrów z nagrań.</p>
    </div>
    {area && <div className="cz-route-area-active"><span>Obszar mapy jest włączony · wynik obejmuje całe przejścia przecinające wybrany obszar.</span><button type="button" onClick={() => update({ area: null })}>Usuń obszar</button></div>}
    {!areaReady ? <p role="status">{loadError ? 'Nie udało się sprawdzić obszaru mapy. Ponów wczytywanie tras.' : 'Wczytywanie przebiegu tras do sprawdzenia obszaru…'}</p> : <section className="cz-route-summary" aria-label="Podsumowanie wybranych tras"><dl><div><dt>Zapisanych tras</dt><dd>{summary.count}</dd></div><div><dt>Łączny dystans · km</dt><dd>{number(summary.distance / 1000, 1)}</dd></div><div><dt>Suma podejść · m</dt><dd>≈ {number(summary.ascent)}</dd></div></dl><p>{filtered ? 'Podsumowanie tras zgodnych z filtrami.' : 'Podsumowanie dodanych zapisów GPS.'} Cała wyprawa liczona raz, bez ponownego doliczania jej dni.</p></section>}
    {hiddenComparison && <p className="cz-route-filter-note">Wybrane porównanie pozostaje dostępne poniżej, także dla tras spoza filtrów. <a href="#porownanie">Przejdź do porównania ↓</a></p>}
    <div className={`cz-route-atlas-layout ${view === 'list' ? 'is-list' : ''}`}>
      {view === 'map' && <section id="mapa-tras" ref={mapSection} tabIndex={-1} className="cz-route-atlas-map" aria-label="Mapa tras">
        <div className="cz-route-atlas-map-heading"><div><span className="cz-route-eyebrow">{selectedRow ? selectedRow.region : region === 'all' ? routeRegions.join(' · ') : region}</span><h2>{selected ? tripRoutes[selected].title : filtered ? 'Trasy z listy' : 'Wszystkie trasy'}</h2></div>{selected && <button type="button" onClick={() => { setHovered(null); update({ selected: null }) }}>Pokaż całą listę</button>}</div>
        <div className="cz-route-area-tools"><button type="button" onClick={searchArea} disabled={!ready || !currentArea}>Szukaj w tym obszarze</button><span>{area ? areaKey(currentArea) === areaKey(area) ? 'Wyniki z tego obszaru.' : 'Przesuń mapę i kliknij, aby zaktualizować wyniki.' : 'Przybliż lub przesuń mapę, a następnie wyszukaj trasy.'}</span></div>
        {ready ? <RouteLoadBoundary className="cz-route-atlas-placeholder" message="Nie udało się wczytać mapy. Lista tras i filtry są nadal dostępne."><Suspense fallback={<div className="cz-route-atlas-placeholder" role="status">Wczytywanie mapy…</div>}><AtlasMap rows={rows} tracks={tracks} selected={selected} highlighted={hovered} profilePoint={profilePoint} area={area} areaViewport={areaViewport} mapScope={region} onViewportChange={setViewport} onSelect={id => { setHovered(null); update({ selected: id }) }} /></Suspense></RouteLoadBoundary> : <div className="cz-route-atlas-placeholder" role="status">{loadError ? <><p>Nie udało się wczytać tras.</p><button type="button" onClick={() => { mapSection.current?.focus({ preventScroll: true }); setRetry(value => value + 1) }}>Spróbuj ponownie</button></> : mapNearby ? 'Wczytywanie mapy i tras…' : 'Mapa i trasy wczytają się po przewinięciu do tej sekcji.'}</div>}
        {ready && !rows.length && <p className="cz-route-filter-note">Brak tras dla tego obszaru i filtrów. Przesuń mapę i wyszukaj ponownie lub wyczyść filtry.</p>}
        {profilePoint && <div className={`cz-route-map-point cz-route-compare-slot is-${profilePoint.slot}`}><span>{profilePoint.slot === 0 ? 'A' : 'B'} · {number(profilePoint.distance / 1000, 2)} km · ≈ {number(profilePoint.elevation)} m n.p.m.</span><a href="#porownanie">Wróć do porównania ↓</a></div>}
        {!!rows.length && <div className="cz-route-atlas-map-caption"><span><i />{selected ? 'Wybrana trasa wyróżniona na złoto' : 'Kliknij punkt na mapie lub nazwę na liście'}</span>{selectedRow && <a href={routeHref(selectedRow, tripRoutes[selected])}>{selectedRow.trip ? 'Trasa w wyprawie ↗' : 'Profil trasy ↓'}</a>}</div>}
        {selected && <a className="cz-route-related-jump" href="#podobne">Podobne przejścia ↓</a>}{selected && <RoutePhotoPreview key={selected} routeId={selected} />}
      </section>}
      <section id="lista-tras" ref={listSection} className="cz-route-atlas-list" aria-label="Lista tras">
        <div className="cz-route-atlas-list-heading"><h2>Trasy</h2><span role="status">{rows.length} z {catalog.length} · {routeSorts.find(entry => entry.id === sort).label.toLocaleLowerCase('pl')}</span></div>
        {!rows.length && areaReady && <div className="cz-route-compare-empty"><p>Brak tras dla tych filtrów.</p><button type="button" onClick={clearFilters}>Wyczyść filtry</button></div>}
        {view === 'list' && rows.length > 0 && <div className="cz-route-list-columns" aria-hidden="true">
          <span>Trasa</span><div><span>Dystans</span><span>Podejścia GPS</span><span>Najwyższy szczyt</span></div>
        </div>}
        <div className="cz-route-catalog-list">{rows.map(row => {
          const route = tripRoutes[row.id], peak = highestPeak(route), slot = compare.indexOf(row.id)
          return <article className="cz-route-catalog-row cz-route-result" data-selected={selected === row.id} key={row.id} onMouseEnter={() => setHovered(row.id)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(row.id)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHovered(null) }}>
            <div className="cz-route-result-title">
              <div className="cz-route-result-meta"><span>{row.region}</span><span>{route.dates}</span></div>
              <h3><button className="cz-route-pick" type="button" aria-label={`Pokaż trasę: ${route.title}`} aria-pressed={selected === row.id} onClick={() => selectRoute(row.id)}>{route.title}<MaterialIcon name="arrow" size={18} /></button></h3>
            </div>
            <dl className="cz-route-result-metrics">
              <div><dt><MaterialIcon name="route" size={18} />Dystans</dt><dd>{number(row.distance / 1000, 1)} <small>km</small></dd></div>
              <div><dt><MaterialIcon name="ascent" size={18} />Podejścia GPS</dt><dd>≈ {number(row.ascentEstimate)} <small>m</small></dd></div>
              {(peak || view === 'list') && <div>
                <dt><MaterialIcon name="summit" size={18} /><span title={peak?.name}>Szczyt{peak && <span className="cz-card-sr-only">: {peak.name}</span>}</span></dt>
                <dd>{peak ? <>{number(peak.altitude)} <small>m</small></> : <><span aria-hidden="true">—</span><span className="cz-card-sr-only">Brak danych</span></>}</dd>
              </div>}
            </dl>
            <div className="cz-route-row-actions">
              <div className="cz-route-result-links">{view === 'list' && <button type="button" aria-label={`Na mapie: ${route.title}`} onClick={() => { update({ view: 'map', selected: row.id }); requestAnimationFrame(() => mapSection.current?.scrollIntoView({ behavior: 'instant', block: 'start' })) }}><MaterialIcon name="map" size={17} />Na mapie</button>}<a href={routeHref(row, route)}>{row.trip ? 'Trasa w wyprawie' : 'Profil trasy'}<MaterialIcon name="arrow" size={16} /></a></div>
              <div className="cz-route-result-controls"><button className="cz-route-compare-toggle" type="button" aria-label={`${slot >= 0 ? 'Usuń z porównania' : 'Porównaj'}: ${route.title}`} aria-pressed={slot >= 0} disabled={slot < 0 && compare.length === 2} onClick={() => toggleCompare(row.id)}><MaterialIcon name="compare" size={18} />{slot >= 0 ? `${compare[0] === compare[1] ? 'A/B' : slot === 0 ? 'A' : 'B'} · Wybrana` : 'Porównaj'}</button><SaveButton itemKey={`route:${row.id}`} iconOnly /></div>
            </div>
          </article>
        })}</div>
        <p className="cz-route-selection-note" role="status">{compare.length === 2 ? 'Dwie trasy wybrane. Porównanie znajdziesz poniżej; trasy i dni możesz zmienić w jego ustawieniach.' : 'Zaznacz dwie trasy do porównania. Możesz łączyć różne pasma i lata.'}</p>
        <p className="cz-route-selection-note">To część moich górskich przejść. Kolejne trasy będą uzupełniane.</p>
        {view === 'list' && compare.length > 0 && <aside className="cz-route-compare-dock" aria-label="Pasek porównania tras" hidden={!listInView}>
          <ul aria-label="Wybrane trasy" aria-live="polite">
            {['A', 'B'].map((letter, slot) => {
              const route = tripRoutes[compare[slot]]
              const day = state.compareDays[slot]
              return <li key={letter} className={`cz-route-compare-slot is-${slot}`}>
                <span className="cz-route-dock-letter">{letter}</span>
                <span className="cz-route-dock-name" title={route?.title}>{route ? route.title : 'Wybierz drugą trasę'}{day !== 'all' && <small> · Dzień {day}</small>}</span>
              </li>
            })}
          </ul>
          <button type="button" disabled={compare.length < 2} onClick={() => openComparison()}>Porównaj <span aria-hidden="true">↓</span></button>
        </aside>}
      </section>
    </div>
    <RouteCard selected={selected} />
    {selected && <div id="profil"><SimilarRoutes routeId={selected} /><div id="profil-trasy"><TripRoute key={selected} routeId={selected} headingLevel={2} atlas /></div></div>}
    {loadError && (view === 'list' || ready) && <div className="cz-route-compare-empty" role="status"><p>Nie udało się wczytać przebiegu tras.</p><button className="cz-route-same-days" type="button" onClick={() => { document.getElementById('porownanie')?.focus({ preventScroll: true }); setRetry(value => value + 1) }}>Spróbuj ponownie</button></div>}
    <RouteComparison loadError={loadError} onRetry={() => setRetry(value => value + 1)} selected={compare} tracks={tracks} atlasState={state} onShowPoint={showProfilePoint} onChange={(value, days = ['all', 'all']) => update({ compare: value, compareDays: days })} onDaysChange={compareDays => update({ compareDays })} />
    <p className="cz-route-catalog-note">Dystans i przybliżona suma podejść pochodzą z opublikowanych zapisów GPS. Suma podejść pomija drobne wahania wysokości poniżej 10 m i nie łączy przerw w nagraniu; może różnić się od statystyk Stravy. Wysokości szczytów są niezależne od GPS.</p>
    <nav className="cz-route-catalog-footer" aria-label="Powiązane zestawienia"><a href="/wyprawy">Wszystkie wyprawy ↗</a><a href="/szczyty">Moje szczyty ↗</a></nav>
  </CollectionShell>
}
