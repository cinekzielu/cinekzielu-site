import React from 'react'
import { CollectionShell } from './CollectionShell'
import { MapAtlas } from './MapAtlas'
import { AtlasPageHeading } from './AtlasHelp'

export function MapPage() {
  return <CollectionShell section="mapa" className="cz-map-page">
    <AtlasPageHeading />
    <MapAtlas standalone />
  </CollectionShell>
}
