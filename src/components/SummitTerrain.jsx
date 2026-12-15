import React, { useEffect, useRef, useState } from 'react'
import { Box, X } from 'lucide-react'
import './SummitTerrain.css'

// Only summits with a verified link between an ascent and a model get an entry.
export const summitTerrains = {
  dufourspitze: {
    year: '2026',
    area: 'Monte Rosa · Dzień 2',
    description: 'Odtwórz nasz ślad GPS z okolic Monte Rosa Hütte na szczyt. Zobacz, jak ten sam fragment Alp wyglądał na mapie z 1900 roku.',
    poster: '/alpy-3d/D.jpg',
    viewer: '/alpy-3d/index.html#dufourspitze',
  },
}

export default function SummitTerrain({ terrain, name }) {
  const box = useRef(null)
  const frame = useRef(null)
  const [active, setActive] = useState(false)
  useEffect(() => {
    if (!active) return
    const close = event => {
      if (event.origin === window.location.origin &&
          event.source === frame.current?.contentWindow &&
          event.data === 'cz-terrain-close') box.current?.close()
    }
    window.addEventListener('message', close)
    return () => window.removeEventListener('message', close)
  }, [active])

  return <section id="model-3d" className="cz-terrain" tabIndex={-1} aria-labelledby="terrain-title">
    <div className="cz-terrain__text">
      <p className="cz-summit-detail-kicker">{terrain.area}</p>
      <h2 id="terrain-title">{name} w 3D</h2>
      <p className="cz-terrain__description">{terrain.description}</p>
      <button className="cz-terrain__open" type="button" aria-haspopup="dialog"
        onClick={() => {
          box.current.showModal()
          setActive(true)
        }}>
        <Box size={19} strokeWidth={1.6} aria-hidden="true" />
        Otwórz model 3D
      </button>
    </div>
    <figure>
      <img src={terrain.poster} loading="lazy" decoding="async" width="1128" height="714"
        alt={`Ślad podejścia na ${name} na modelu terenu`} />
      <figcaption>© swisstopo</figcaption>
    </figure>
    <dialog ref={box} className="cz-terrain__dialog" aria-label="Modele 3D Alp Pennińskich"
      onClose={() => setActive(false)}
      onClick={event => { if (event.target === box.current) box.current.close() }}>
      <button type="button" className="cz-terrain__close" aria-label="Zamknij model 3D" onClick={() => box.current.close()}>
        <X size={21} aria-hidden="true" />
      </button>
      {active && <iframe ref={frame} allowFullScreen title="Modele 3D Dufourspitze i Matterhornu" src={terrain.viewer} />}
    </dialog>
  </section>
}
