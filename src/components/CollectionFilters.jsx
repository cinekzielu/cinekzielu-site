import React, { useEffect, useMemo, useRef, useState } from 'react'
import { allCollectionFilters, collectionOptions, readCollectionFilters, collectionFilterSearch, filterCollections } from '../data/collectionFilters'
import '../collectionFilters.css'
import { useInitialLocation } from '../PageLocation'

export function useCollectionFilters(items, { preserveSearchKeys = [] } = {}) {
  const initial = useInitialLocation()
  const options = useMemo(() => collectionOptions(items), [items])
  const [filters, setFilters] = useState(() => readCollectionFilters(initial.search, options))
  useEffect(() => {
    const sync = () => setFilters(readCollectionFilters(window.location.search, options))
    sync()
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [options])

  const update = next => {
    const params = new URLSearchParams(collectionFilterSearch(next))
    const current = new URLSearchParams(window.location.search)
    preserveSearchKeys.forEach(key => { if (current.has(key)) params.set(key, current.get(key)) })
    const search = params.size ? `?${params}` : ''
    if (search !== window.location.search) window.history.pushState({}, '', window.location.pathname + search)
    setFilters(next)
  }
  return { filters, options, update, matches: filterCollections(items, filters), total: items.length }
}

export function CollectionFilters({ view, emptyLabel }) {
  const allButton = useRef(null)
  const placeSelect = useRef(null)
  const { filters, options, update, matches, total } = view
  const filtered = filters.place !== 'wszystkie' || filters.year !== 'wszystkie'
  const reset = () => {
    update(allCollectionFilters)
    const target = placeSelect.current?.getClientRects().length ? placeSelect : allButton
    target.current?.focus()
  }
  return <>
    <div className="cz-collection-filters">
      <div className="cz-collection-places" role="group" aria-label="Filtruj według miejsca">
        <button ref={allButton} type="button" aria-pressed={filters.place === 'wszystkie'} onClick={() => update({ ...filters, place: 'wszystkie' })}>Wszystkie</button>
        {options.places.map(place => <button type="button" key={place.id} aria-pressed={filters.place === place.id} onClick={() => update({ ...filters, place: place.id })}>{place.label}</button>)}
      </div>
      <label className="cz-collection-year cz-collection-place-select">Miejsce
        <select ref={placeSelect} aria-label="Miejsce wyprawy" value={filters.place} onChange={event => update({ ...filters, place: event.target.value })}>
          <option value="wszystkie">Wszystkie miejsca</option>
          {options.places.map(place => <option key={place.id} value={place.id}>{place.label}</option>)}
        </select>
      </label>
      <label className="cz-collection-year">Rok
        <select aria-label="Rok wyprawy" value={filters.year} onChange={event => update({ ...filters, year: event.target.value })}>
          <option value="wszystkie">Wszystkie lata</option>
          {options.years.map(year => <option value={year} key={year}>{year}</option>)}
        </select>
      </label>
    </div>
    <div className="cz-collection-results">
      <span role="status" aria-live="polite" aria-atomic="true">{filtered ? `Wyniki: ${matches.length} z ${total}` : `Cała kolekcja · ${total}`}</span>
      {filtered && <button type="button" onClick={reset}>Wyczyść filtry</button>}
    </div>
    {!matches.length && <div className="cz-collection-empty"><h2>{emptyLabel}</h2><p>Zmień miejsce lub rok albo wyczyść filtry.</p></div>}
  </>
}
