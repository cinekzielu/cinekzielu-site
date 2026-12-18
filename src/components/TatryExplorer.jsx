import React, { useEffect, useMemo, useRef, useState } from 'react'
import { AtlasPlaces } from './AtlasPlaces'
import { atlasContentNodes, atlasNodeById, hasAtlasMaterials, searchAtlasNodes } from '../data/atlasContent'
import { tatryLocations, tatryLocationById } from '../data/tatryAtlas'
import { TatryTerrainMap } from './TatryTerrainMap'
import { AtlasEmptyResults } from './AtlasEmptyResults'
import '../tatryExplorer.css'

const nodes = atlasContentNodes.filter(node => node.parent === 'tatry').sort((a, b) => a.name.localeCompare(b.name, 'pl'))

export function TatryExplorer({ filter, photoPlaces, renderOverlay, selectedId, onSelect, onlyMaterials, setOnlyMaterials, onShowMaterials, year = 'all' }) {
  const [query, setQuery] = useState('')
  const [focusRequest, setFocusRequest] = useState(0)
  const mapRef = useRef(null)
  const searchInputRef = useRef(null)
  const currentNodes = useMemo(() => searchAtlasNodes(query, nodes).filter(node => filter ? filter.includes(node.id) : (!onlyMaterials && year === 'all') || hasAtlasMaterials(node.id, year) || node.id === selectedId), [query, onlyMaterials, selectedId, year, filter])
  const points = tatryLocations.filter(point => currentNodes.some(node => node.id === point.id))
  useEffect(() => { setQuery('') }, [selectedId])
  useEffect(() => {
    if (!focusRequest) return
    if (tatryLocationById[selectedId]) {
      mapRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
      mapRef.current?.querySelector('.cz-terrain-surface')?.focus({ preventScroll: true })
    } else onShowMaterials()
  }, [focusRequest])

  return <section className="cz-tatry" aria-label="Atlas Tatr" ref={mapRef}>
    <TatryTerrainMap photoPlaces={photoPlaces} renderOverlay={renderOverlay} points={points} selectedId={selectedId} onSelect={onSelect} focusRequest={focusRequest} initialTone="dark" />
    <div className="cz-atlas-terrain-hint"><span>{photoPlaces?.size ? 'Wybierz miniaturę, żeby otworzyć zdjęcia.' : 'Przeciągnij mapę · przybliż + / −'}</span><span>N ↑</span></div>
    <AtlasPlaces filtered={!!filter} nodes={currentNodes} selectedId={selectedId} year={year} label="Miejsca w Tatrach"
      onlyMaterials={onlyMaterials} setOnlyMaterials={setOnlyMaterials}
      onSelect={id => { setQuery(''); setFocusRequest(current => current + 1); onSelect(id) }}>
      <input ref={searchInputRef} type="search" value={query} onChange={event => setQuery(event.target.value)} aria-label="Szukaj szczytu lub grani w Tatrach" placeholder="Szukaj szczytu lub grani…" />
    </AtlasPlaces>
    {(!filter || query.trim()) && !currentNodes.length && <AtlasEmptyResults query={query} year={year} onlyMaterials={onlyMaterials && !filter}
      onClearQuery={() => { setQuery(''); searchInputRef.current?.focus({ preventScroll: true }) }}
      onAllYears={() => { onSelect(selectedId, 'all'); searchInputRef.current?.focus({ preventScroll: true }) }}
      onAllPlaces={() => { setOnlyMaterials(false); searchInputRef.current?.focus({ preventScroll: true }) }} />}
    {atlasNodeById[selectedId].kind === 'Przejście grani' && <p className="cz-tatry-source">{atlasNodeById[selectedId].name}: przejście grani — materiały znajdziesz w panelu wyprawy.</p>}
  </section>
}
