import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Box, X } from 'lucide-react'
import { terrainForSummit, terrainForRoute } from '../data/summitTerrains'
import './SummitTerrain.css'

export function TerrainDialog({ src, onClose }) {
  const box = useRef(null)
  const frame = useRef(null)
  useEffect(() => {
    const dialog = box.current
    dialog.showModal()
    const close = event => {
      if (event.origin === window.location.origin &&
          event.source === frame.current?.contentWindow &&
          event.data === 'cz-terrain-close') dialog.close()
    }
    window.addEventListener('message', close)
    return () => {
      window.removeEventListener('message', close)
      if (dialog.open) dialog.close()
    }
  }, [])

  return createPortal(<dialog ref={box} className="cz-terrain__dialog" aria-label="Modele 3D szczytów"
    onClose={event => { if (!event.currentTarget.open) onClose() }}
    onClick={event => { if (event.target === box.current) box.current.close() }}>
    <button type="button" className="cz-terrain__close" aria-label="Zamknij model 3D" onClick={() => box.current.close()}>
      <X size={21} aria-hidden="true" />
    </button>
    <iframe ref={frame} allowFullScreen title="Interaktywny model terenu" src={src} />
  </dialog>, document.body)
}

function OpenTerrain({ terrain, card, label = 'Zobacz w 3D' }) {
  const [active, setActive] = useState(false)
  return <>
    <button className={card ? 'cz-terrain__open' : 'cz-terrain-link'} type="button"
      aria-haspopup="dialog" onClick={() => setActive(true)}>
      <Box size={18} strokeWidth={1.6} aria-hidden="true" />
      {label}
    </button>
    {active && <TerrainDialog src={terrain.viewer} onClose={() => setActive(false)} />}
  </>
}

export function TerrainButton({ summitId, year, routeId, day, label }) {
  const terrain = routeId ? terrainForRoute(routeId, day) : terrainForSummit(summitId, year)
  if (!terrain) return null
  const control = <OpenTerrain key={terrain.viewer} terrain={terrain} label={label} />
  if (!routeId) return control
  return <div className="cz-terrain-route">{control}<small>{terrain.caption}</small></div>
}

export default function SummitTerrain({ terrain, name }) {
  return <section id="model-3d" className="cz-terrain" tabIndex={-1} aria-labelledby="terrain-title">
    <div className="cz-terrain__text">
      <p className="cz-summit-detail-kicker">{terrain.area}</p>
      <h2 id="terrain-title">{name} w 3D</h2>
      <p className="cz-terrain__description">{terrain.description}</p>
      <OpenTerrain card terrain={terrain} />
    </div>
    <figure>
      <img src={terrain.poster} loading="lazy" decoding="async" width="1128" height="714"
        alt={`Ślad GPS na modelu terenu · ${name}`} />
      <figcaption>{terrain.credit}</figcaption>
    </figure>
  </section>
}
