import React, { useId, useState } from 'react'
import { ArrowUpRight, Bike, Box, Camera, Check, ChevronDown, Layers, MountainSnow, Route, Star, X } from 'lucide-react'
import { layerKeys } from '../data/atlasLayerState'
import { layerRegions } from '../data/atlasLayers'
import { atlasNodeById } from '../data/atlasContent'
import { terrainForSummit } from '../data/summitTerrains'
import { tripRoutes } from '../data/tripRoutes'
import { atlasPlaceIcon } from './atlasPlaceIcon'
import { TerrainButton } from './SummitTerrain'
import './AtlasLayers.css'

const options = {
  szczyty: [MountainSnow, 'Szczyty', 'Zdobyte szczyty'],
  rowery: [Bike, 'Rower', 'Wyprawy rowerowe'],
  trasy: [Route, 'Trasy GPX', 'Trasy górskie GPX'],
  zdjecia: [Camera, 'Zdjęcia', 'Miejsca ze zdjęciami'],
  plany: [Star, 'W planach', 'Planowane cele'],
  '3d': [Box, 'Modele 3D', 'Modele 3D'],
}
const countLabel = n => n + (n === 1 ? ' miejsce' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? ' miejsca' : ' miejsc')

export function AtlasLayers({ active, onChange, matched, trackCount }) {
  const [expanded, setExpanded] = useState(false)
  const id = useId()
  const names = active.map(k => options[k][1]).join(' · ')
  const clear = <button type="button" className="cz-layers-clear" onClick={() => onChange([])} aria-label="Wyczyść warstwy"><X size={15} aria-hidden="true" />Wyczyść</button>
  return <section className="cz-layer-bar" aria-label="Warstwy mapy" data-expanded={expanded}>
    <div className="cz-layers-mobile">
      <button type="button" className="cz-layers-disclosure" aria-controls={id} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <Layers size={17} aria-hidden="true"/> Warstwy
        <span>{active.length > 1 ? 'Wybrane: ' + active.length : names || 'Wszystkie miejsca'}</span>
        <ChevronDown size={16} aria-hidden="true"/>
      </button>
      {active.length > 0 && clear}
    </div>
    <div id={id} className="cz-layers-choices" role="group" aria-label="Pokaż na mapie">
      <span className="cz-layers-label"><Layers size={16} aria-hidden="true"/>Warstwy</span>
      {layerKeys.map(key => {
        const [Icon, label, title] = options[key]
        const pressed = active.includes(key)
        return <button type="button" key={key} aria-pressed={pressed} aria-label={title} title={title}
          onClick={() => onChange(pressed ? active.filter(k => k !== key) : [...active, key])}>
          <Icon size={16} strokeWidth={1.7} aria-hidden="true"/>{label}
          {pressed && <Check size={13} aria-hidden="true" />}
        </button>
      })}
      {active.length > 0 && clear}
    </div>
    {!!active.length && <div role="status" className="cz-layers-status">
      <span>{countLabel(matched)}{trackCount > 0 && ' · ' + trackCount + ' GPX'}</span>
      {(matched > 0 || trackCount > 0) && <span>{active.length > 1 ? 'Miejsca z dowolnej wybranej warstwy' : active[0] === 'trasy' ? 'Ślady są widoczne na mapach terenu' : active[0] === 'zdjecia' ? 'Miejsca powiązane ze zdjęciami z wypraw' : options[active[0]][2]}</span>}
    </div>}
  </section>
}

export function AtlasLayerRegions({ filter, scope, onSelect }) {
  const regions = layerRegions(filter, scope)
  if (!regions.length) return null
  return <nav className="cz-layer-regions" aria-label="Miejsca według obszaru">
    {regions.map(region => <button key={region.id} type="button" onClick={() => onSelect(region.id)}>
      <span>{region.name}</span><small>{countLabel(region.count)}</small><ArrowUpRight size={16} aria-hidden="true" />
    </button>)}
  </nav>
}

export function AtlasLayerResults({ nodes, rows, year, onSelect }) {
  const [all, setAll] = useState(false)
  const [allRoutes, setAllRoutes] = useState(false)
  return <>
    {rows.length > 0 && <section className="cz-atlas-routes">
      <h4><Route size={16} aria-hidden="true" />Trasy GPX <span>{rows.length}</span></h4>
      {rows.slice(0, allRoutes ? undefined : 3).map(row => <article key={row.id}>
        <a href={'/trasy?trasa=' + row.id + '#profil'}>{tripRoutes[row.id].title} ↗</a>
        <small>{tripRoutes[row.id].dates} · {(row.distance / 1000).toLocaleString('pl-PL', {maximumFractionDigits:1})} km</small>
      </article>)}
      {rows.length > 3 && <button type="button" className="cz-atlas-library" aria-expanded={allRoutes} onClick={() => setAllRoutes(!allRoutes)}>{allRoutes ? 'Zwiń trasy' : 'Wszystkie trasy (' + rows.length + ')'}</button>}
    </section>}
    {!!nodes.length && <section className="cz-layer-results">
      <h4>Miejsca na mapie <span>{nodes.length}</span></h4>
      {nodes.slice(0, all ? undefined : 6).map(node => {
        const Icon = atlasPlaceIcon(node) || Camera
        return <div key={node.id} className="cz-layer-place">
          <button type="button" onClick={() => onSelect(node.id)}><Icon aria-hidden="true" size={16} />
            <span>{node.name}<small>{node.status === 'planned' ? 'W planach' : node.altitude || node.kind}</small></span>
          </button>
          {terrainForSummit(node.id, year) && <TerrainButton summitId={node.id} year={year} />}
        </div>
      })}
      {nodes.length > 6 && <button className="cz-atlas-library" type="button" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Zwiń miejsca' : 'Wszystkie miejsca (' + nodes.length + ')'}</button>}
    </section>}
  </>
}

export function AtlasLayerEmpty({ year, active, onClear, onJump, onAllYears, romania, onCycle }) {
  const missingRide = romania && active.includes('trasy')
  const target = active.includes('rowery') ? 'romania' : active.includes('plany') ? 'alpy' : 'world'
  return <div className="cz-layers-empty">
    {missingRide ? <p role="status">Dla Rumunii nie ma jeszcze śladu GPX. Możesz zobaczyć miejsca i zdjęcia z przejazdu.</p> : <p role="status">Brak miejsc dla wybranych warstw{year === 'all' ? ' w tym obszarze.' : ' w tym obszarze i roku.'}</p>}
    <div>
      {missingRide && <button type="button" onClick={onCycle}>Pokaż miejsca z wyprawy</button>}
      {year !== 'all' && <button type="button" onClick={onAllYears}>Wszystkie lata</button>}
      <button type="button" onClick={() => onJump(target)}>{target === 'world' ? 'Cały świat' : atlasNodeById[target].name} ↗</button>
      <button type="button" onClick={onClear}>Wyłącz warstwy</button>
    </div>
  </div>
}
