import React from 'react'
import { Box, MapPin, Search } from 'lucide-react'
import { atlasPlaceIcon } from './atlasPlaceIcon'
import { getAtlasMaterials } from '../data/atlasContent'
import { atlasMaterialLabel } from '../data/atlasMaterialLabel'
import { terrainForSummit } from '../data/summitTerrains'
import { romaniaStory } from '../data/romaniaStory'

export function AtlasPlaces({ filtered = false, nodes, selectedId, year, onSelect, onlyMaterials, setOnlyMaterials, label, children }) {
  const hasPlans = nodes.some(node => node.status === 'planned')
  return <div className="cz-atlas-picker">
    <div className="cz-atlas-picker-heading">
      <h3>Wybierz miejsce <span>{nodes.length}</span></h3>
      {!filtered && <label><input type="checkbox" checked={onlyMaterials} onChange={event => setOnlyMaterials(event.target.checked)} />
        {hasPlans ? 'Materiały i plany' : 'Z materiałami'}
      </label>}
    </div>
    <div className="cz-atlas-search"><Search size={17} aria-hidden="true" />{children}</div>
    {nodes.length > 0 && <div className="cz-atlas-place-list" role="group" aria-label={label}>
      {nodes.map(node => {
        const planned = node.status === 'planned'
        const stop = node.parent === 'romania' && romaniaStory.find(item => item.id === node.id)
        const Icon = atlasPlaceIcon(node) || MapPin
        return <button type="button" key={node.id} className={planned ? 'is-planned' : undefined}
          aria-pressed={node.id === selectedId} onClick={() => onSelect(node.id)}>
          <Icon size={17} strokeWidth={1.6} aria-hidden="true" />
          <span className="cz-atlas-place-copy">
            <span>{node.name}</span>
            <small>{stop ? `Etap ${stop.number} · ${stop.day} lipca` : planned ? 'W planach' : atlasMaterialLabel(getAtlasMaterials(node.id, year))}</small>
          </span>
          {terrainForSummit(node.id, year) && <span className="cz-atlas-model-mark"><Box size={14} aria-hidden="true" />3D</span>}
        </button>
      })}
    </div>}
  </div>
}
