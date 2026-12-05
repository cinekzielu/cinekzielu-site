import React, { useEffect, useRef, useState } from 'react'
import { getAtlasTripPreview } from '../data/atlasTripPreview'
import { galleryHref, galleryLinkLabel, galleryItemCount, isVideoCollection } from '../data/galleryNavigation'
import { ResponsivePhoto } from './ResponsivePhoto'
import { PhotoViewer } from './PhotoViewer'
import { FilmLink } from './SiteTools'
import '../atlasTripPreview.css'

export function AtlasTripPreview({ id, placeName, onBack, onMap }) {
  const data = getAtlasTripPreview(id)
  const [current, setCurrent] = useState(null)
  const trigger = useRef(null)
  const heading = useRef(null)
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [])
  if (!data) return <div><p>Brak podglądu tej wyprawy.</p><button type="button" onClick={onBack}>Wróć do materiałów</button></div>
  const { trip, previewPhotos, films, routes } = data
  const frames = isVideoCollection(trip.gallery)
  return <div className="cz-atlas-trip-preview">
    <button className="cz-atlas-preview-back" type="button" onClick={onBack}>← Materiały: {placeName}</button>
    <p className="cz-atlas-kicker">Podgląd wyprawy · {trip.date}</p>
    <h3 ref={heading} tabIndex={-1}>{trip.title}</h3>
    <p>{trip.description}</p>
    <div className="cz-atlas-preview-photos" role="group" aria-label={frames ? 'Kadry z nagrań' : 'Zdjęcia z wyprawy'}>
      {previewPhotos.map((photo, index) => <button key={photo.src} type="button"
        aria-label={`Powiększ ${frames ? 'kadr' : 'zdjęcie'} ${index + 1}: ${trip.title}`}
        onClick={event => { trigger.current = event.currentTarget; setCurrent(trip.gallery.photos.indexOf(photo)) }}>
        <ResponsivePhoto photo={photo} sizes="(max-width:520px) 90vw, (max-width:1100px) 45vw, 350px" />
      </button>)}
    </div>
    <p className="cz-atlas-preview-caption">{frames ? 'Kadry z nagrań' : 'Zdjęcia'} z całej wyprawy · {galleryItemCount(trip.gallery)}</p>
    <a className="cz-atlas-preview-link" href={galleryHref(trip.gallery)}>{galleryLinkLabel(trip.gallery)} ↗</a>
    {routes.length > 0 && <section aria-label="Trasy wyprawy"><h4>Trasy GPX</h4>{routes.map(route => <a className="cz-atlas-preview-route" key={route.id} href={`/trasy?trasa=${route.id}#profil`}><strong>{route.title} ↗</strong><small>{route.dates} · {(route.distance / 1000).toLocaleString('pl-PL', { maximumFractionDigits: 1 })} km</small></a>)}</section>}
    {films.length > 0 && <section aria-label="Filmy wyprawy"><h4>Filmy</h4>{films.map(film => <FilmLink className="cz-atlas-preview-film" key={film.youtubeId} href={film.youtubeUrl}><span aria-hidden="true">▷</span><span>{film.title}<small>{film.format} · {film.duration}</small></span></FilmLink>)}</section>}
    <div className="cz-atlas-preview-actions"><a href={`/wyprawy/${trip.id}`}>Pełna strona wyprawy ↗</a><button type="button" onClick={onMap}>Wróć do mapy ↑</button></div>
    {current !== null && <PhotoViewer gallery={trip.gallery} current={current} trigger={trigger}
      onStep={delta => setCurrent(value => (value + delta + trip.gallery.photos.length) % trip.gallery.photos.length)}
      onClose={() => setCurrent(null)} />}
  </div>
}
