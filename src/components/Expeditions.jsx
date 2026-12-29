import { CalendarDays, List } from 'lucide-react'
import { CollectionShell } from './CollectionShell'
import { ResponsivePhoto } from './ResponsivePhoto'
import { photoViewId } from '../data/photoView'
import { PhotoGrid } from './PhotoGrid'
import { CollectionFilters, useCollectionFilters } from './CollectionFilters'
import { findFilm } from '../data/filmCatalog'
import { FilmLink } from './SiteTools'
import React, { useEffect, useState } from 'react'
import { expeditionPages, expeditionHref, findExpeditionPage, sortExpeditionsNewest } from '../data/expeditionPages'
import { galleryHref, galleryMapLinks, galleryItemCount, isVideoCollection, isTripPhotoCollection } from '../data/galleryNavigation'
import { summitCompareLink } from '../data/relatedRoutes'
import { relatedExpeditions } from '../data/relatedExpeditions'
import { MoroccoStory, MoroccoStoryHero } from './MoroccoStory'
import { RomaniaStory } from './RomaniaStory'
import { TravelTimeline } from './TravelTimeline'
import { AlpsStory, AlpsStoryHero } from './AlpsStory'
import { BaranieSeasons } from './BaranieSeasons'
import { BaraniePhotoStory } from './StoryPhotoGroup'
import { TripRoute } from './TripRoute'
import routeCatalog from '../data/routeCatalog.json'
import importedRoutes from '../data/importedRoutes.json'
import '../expeditionStyles.css'
import { useInitialLocation } from '../PageLocation'
import { SaveButton } from './SavedItems'
import { MaterialIcon } from './MaterialIcon'
import { ExpeditionMaterials } from './ExpeditionMaterials'

export function ExpeditionList({ expeditions = expeditionPages, compact = false }) {
  return <div className={`cz-expedition-list${compact ? ' is-compact' : ''}`}>
    {sortExpeditionsNewest(expeditions).map((expedition, index) => <article className="cz-expedition-save-row cz-trip-card" key={expedition.id}><a className="cz-expedition-row" href={expeditionHref(expedition)} aria-label={`Wyprawa: ${expedition.title} ${expedition.year}`}>
      <div className="cz-expedition-row-image"><ResponsivePhoto photo={expedition.gallery.photos.find(photo => photo.src === expedition.gallery.coverImage)} sizes="(max-width:600px) calc(100vw - 60px), (max-width:900px) 180px, 250px" style={{ objectPosition: expedition.gallery.coverPosition }} loading={compact || index > 0 ? 'lazy' : 'eager'} /></div>
      <div className="cz-expedition-row-body">
        <div className="cz-trip-card-meta"><span className="cz-expedition-eyebrow">{expedition.region}</span><span className="cz-card-date">{expedition.date}</span></div>
        <h2>{expedition.title}</h2>
        <p className="cz-trip-card-kind">{expedition.kind}</p>
        <div className="cz-trip-card-footer"><ExpeditionMaterials gallery={expedition.gallery} /><span className="cz-card-open">Zobacz wyprawę <MaterialIcon name="arrow" size={17} /></span></div>
      </div>
    </a><SaveButton itemKey={`trip:${expedition.id}`} iconOnly /></article>)}
  </div>
}

function ExpeditionShell({ children, detail = false }) {
  return <CollectionShell section="wyprawy" className="cz-expeditions" detail={detail}>{children}</CollectionShell>
}

function RelatedExpeditions({ expedition }) {
  const related = relatedExpeditions(expedition)
  return <section id="powiazane" className="cz-related-expeditions" aria-label="Powiązane wyprawy">
    {related.length > 0 && <>
      <div className="cz-expedition-section-heading"><h2>Z tej samej okolicy</h2></div>
      <div className="cz-related-grid">{related.map(trip => <a className="cz-related-card" key={trip.id} href={expeditionHref(trip)}>
        <div className="cz-related-image"><ResponsivePhoto photo={trip.gallery.photos.find(photo => photo.src === trip.gallery.coverImage)} sizes="(max-width:600px) calc(100vw - 28px), (max-width:1448px) 31vw, 437px" style={{ objectPosition: trip.gallery.coverPosition }} loading="lazy" /></div>
        <div className="cz-related-caption"><span className="cz-expedition-eyebrow">{trip.region} · {trip.kind}</span><h3>{trip.title} <span>{trip.year}</span></h3><div><ExpeditionMaterials gallery={trip.gallery} /><MaterialIcon name="arrow" size={20} /></div></div>
      </a>)}</div>
    </>}
    <a className="cz-related-all" href="/wyprawy">Wszystkie wyprawy ↗</a>
  </section>
}

export function ExpeditionIndex() {
  const initial = useInitialLocation()
  const view = useCollectionFilters(expeditionPages, { preserveSearchKeys: ['widok'] })
  const readMode = () => new URLSearchParams(window.location.search).get('widok') === 'os' ? 'os' : 'lista'
  const [mode, setMode] = useState(() => new URLSearchParams(initial.search).get('widok') === 'os' ? 'os' : 'lista')
  useEffect(() => {
    const sync = () => setMode(readMode())
    sync()
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  const changeMode = next => {
    if (next === mode) return
    const params = new URLSearchParams(window.location.search)
    if (next === 'os') params.set('widok', 'os')
    else params.delete('widok')
    window.history.pushState({}, '', window.location.pathname + (params.size ? `?${params}` : ''))
    setMode(next)
  }
  return <ExpeditionShell>
    <div className="cz-gallery-intro"><h1>Wyprawy</h1><span className="cz-gallery-count">{[...view.options.years].join(' · ')}</span></div>
    <div className="cz-trip-overview">
      <div className="cz-trip-view-switch" role="group" aria-label="Widok wypraw">
        <button type="button" aria-pressed={mode === 'lista'} onClick={() => changeMode('lista')}><List size={16} aria-hidden="true" />Lista</button>
        <button type="button" aria-pressed={mode === 'os'} onClick={() => changeMode('os')}><CalendarDays size={16} aria-hidden="true" />Oś podróży</button>
      </div>
      <nav className="cz-trip-shortcuts" aria-label="Powiązane zestawienia">
        <a href="/kierunki">Kierunki ↗</a><a href="/szczyty">Moje szczyty ↗</a>
        <a href="/trasy">Trasy GPX ↗</a><a href="/sezony">Sezony ↗</a>
        <a href="/kierunki/alpy">Alpy ↗</a><a href="/kierunki/tatry">Tatry ↗</a>
      </nav>
    </div>
    <CollectionFilters view={view} emptyLabel="Brak pasujących wypraw" />
    {mode === 'os' ? <TravelTimeline expeditions={view.matches} /> : <ExpeditionList expeditions={view.matches} />}
  </ExpeditionShell>
}

export function ExpeditionPage({ slug }) {
  const expedition = findExpeditionPage(slug)
  const [allFrames, setAllFrames] = useState(false)
  useEffect(() => {
    const sectionId = window.location.hash.slice(1)
    if (!['filmy', 'kadry', 'zdjecia', 'powiazane', 'opowiesc', 'alpy-seria', 'trasa', 'dwa-sezony', 'historia-zdjecia'].includes(sectionId)) return
    let frame
    const scrollToFilms = () => { frame = window.requestAnimationFrame(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: 'instant', block: 'start' })) }
    scrollToFilms()
    window.addEventListener('load', scrollToFilms, { once: true })
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener('load', scrollToFilms) }
  }, [])
  if (!expedition) return <ExpeditionShell detail><div className="cz-gallery-intro"><h1>Nie znaleziono wyprawy</h1></div><a className="cz-gallery-text-link" href="/wyprawy">Zobacz wszystkie wyprawy →</a></ExpeditionShell>
  const { gallery } = expedition
  const additionalRoutes = importedRoutes.filter(route => route.trip === expedition.id)
  const videoFrames = isVideoCollection(gallery)
  const tripPhotos = isTripPhotoCollection(gallery)
  const inlineGallery = gallery.frameGallery || ((videoFrames || tripPhotos) ? gallery : null)
  const gerlachWinter = ['gerlach-zima-2026', 'gerlach-zima-2025'].includes(expedition.id)
  const winterTrack = gerlachWinter && routeCatalog.find(row => row.trip === expedition.id)
  const hasStory = expedition.id === 'maroko-2025'
  const hasAlpsStory = expedition.id === 'alpy-2026'
  const hasRomaniaStory = expedition.id === 'rumunia-2024'
  const cover = gallery.photos.find(photo => photo.src === gallery.coverImage)
  const preview = gallery.previewPhotoIndices
    ? gallery.previewPhotoIndices.map(index => gallery.photos[index]).filter(Boolean)
    : gallery.photos.filter(photo => photo.src !== gallery.coverImage).slice(0, 3)
  return <ExpeditionShell detail>
    <article>
      <div className="cz-trip-save-bar"><SaveButton itemKey={`trip:${expedition.id}`} /></div>
      {hasStory ? <MoroccoStoryHero /> : hasAlpsStory ? <AlpsStoryHero /> : hasRomaniaStory ? <RomaniaStory expedition={expedition} /> : <div className="cz-expedition-hero">
        <div className="cz-expedition-hero-image"><ResponsivePhoto photo={cover} full sizes="(max-width:760px) calc(100vw - 28px), (max-width:1240px) 55vw, 660px" fetchPriority="high" /></div>
        <div className="cz-expedition-hero-body">
          <p className="cz-expedition-eyebrow">{expedition.kind}</p>
          <h1>{expedition.title}<span>{expedition.year}</span></h1>
          <p className="cz-expedition-description">{expedition.description}</p>
          <dl className={winterTrack ? 'cz-expedition-facts has-track' : 'cz-expedition-facts'}>
            <div><dt>Termin</dt><dd>{expedition.date}</dd></div>
            <div><dt>Region</dt><dd>{expedition.region}</dd></div>
            {winterTrack && <>
              <div><dt>Dystans GPS</dt><dd>{(winterTrack.distance / 1000).toLocaleString('pl-PL', { maximumFractionDigits: 2 })} km</dd></div>
              <div><dt>Suma podejść</dt><dd>≈ {winterTrack.ascentEstimate.toLocaleString('pl-PL')} m</dd></div>
            </>}
          </dl>
          <nav className="cz-expedition-actions" aria-label="Materiały z wyprawy">
            {videoFrames && gallery.films.length > 0
              ? <FilmLink className="cz-expedition-primary" href={gallery.films[0].url}>{gallery.films.length > 1 ? 'Obejrzyj pierwszą część' : 'Obejrzyj film'} <span aria-hidden="true">▷</span></FilmLink>
              : <a className="cz-expedition-primary" href={galleryHref(gallery)}>{videoFrames ? 'Zobacz' : tripPhotos ? 'Zdjęcia z wyprawy ·' : 'Galeria ·'} {galleryItemCount(gallery)} <span aria-hidden="true">↗</span></a>}
            {gallery.frameGallery && <a href="#kadry">Kadry z nagrań · {gallery.frameGallery.photos.length} ↓</a>}
            {videoFrames && gallery.films.length > 0 && <a href="#kadry">Kadry z wyprawy ↓</a>}
            {expedition.id === 'wysoka-ganek-rysy-2026' && <a href="#trasa">Trasa i profil ↓</a>}
            {!!additionalRoutes.length && <a href={`#${additionalRoutes[0].anchor}`}>{additionalRoutes.length === 1 ? 'Trasa i profil' : `Trasy GPX · ${additionalRoutes.length}`} ↓</a>}
            {gallery.films.length > 0 && <a href="#filmy">{gallery.films[0].label === 'Zwiastun' ? 'Zwiastun' : gallery.films.length === 1 ? 'Film z wyprawy' : 'Filmy z wyprawy'} ↓</a>}
            {expedition.id === 'baranie-rogi-lodowy-szczyt-2026' && <a href="#historia-zdjecia">Zdjęcia dzień po dniu ↓</a>}
            {['baranie-rogi-lodowy-szczyt-2026', 'baranie-rogi-zima-2025'].includes(expedition.id) && <a href="#dwa-sezony">Lato i zima ↓</a>}
            {galleryMapLinks(gallery).map(place => <a key={place.id} href={gerlachWinter ? `${place.href}&rok=${expedition.year}` : place.href}>Na mapie: {place.label} ↗</a>)}
          </nav>
        </div>
      </div>}
      {hasStory && <MoroccoStory />}
      {hasAlpsStory && <AlpsStory />}
      {gallery.frameGallery && <section id="zdjecia" className="cz-expedition-photos cz-trip-highlights" aria-labelledby="expedition-photos-title">
        <div className="cz-expedition-section-heading">
          <h2 id="expedition-photos-title">Zdjęcia z wyprawy</h2>
          <a href={galleryHref(gallery)}>Cała galeria · {galleryItemCount(gallery)} ↗</a>
        </div>
        <div className="cz-trip-highlights-grid">
          {preview.map(photo => <a key={photo.src} href={`${galleryHref(gallery)}?zdjecie=${photoViewId(photo)}`} style={{ '--ratio': photo.width / photo.height }}>
            <ResponsivePhoto photo={photo} sizes="(max-width:620px) 95vw, 36vw" loading="lazy" />
          </a>)}
        </div>
      </section>}
      {gerlachWinter && <nav className="cz-expedition-actions" aria-label="Inne wejścia na Gerlach">
        <a href="/szczyty/gerlach">Wszystkie wejścia na Gerlach ↗</a>
        <a href={summitCompareLink('gerlach', 'gerlach-zima-2026', 'gerlach-zima-2025')}>Porównaj zimowe trasy z 2025 i 2026 ↗</a>
      </nav>}
      {!gerlachWinter && !!additionalRoutes.length && <nav className="cz-expedition-actions" aria-label="Trasy z wyprawy">{additionalRoutes.map(route => <a key={route.id} href={`#${route.anchor}`}>{route.title} ↓</a>)}</nav>}
      {additionalRoutes.map(route => <TripRoute key={route.id} routeId={route.id} headingLevel={2} />)}
      {expedition.id === 'baranie-rogi-lodowy-szczyt-2026' && <BaraniePhotoStory />}
      {expedition.id === 'wysoka-ganek-rysy-2026' && <TripRoute routeId="ganek-wysoka-rysy" headingLevel={2} />}
      {gallery.films.length > 0 && <section id="filmy" className="cz-expedition-films" aria-labelledby="expedition-films-title">
        <div className="cz-expedition-section-heading"><h2 id="expedition-films-title">{gallery.films[0].label === 'Zwiastun' ? 'Zwiastun' : 'Filmy'}</h2><span>YouTube</span></div>
        <div className="cz-expedition-film-list">{gallery.films.map((film, index) => <FilmLink href={film.url} key={film.id} target="_blank" rel="noreferrer" aria-label={`${film.title} — ${film.label}, odtwórz film`}>
          <span className="cz-expedition-film-number">{String(index + 1).padStart(2, '0')}</span><div><span className="cz-expedition-film-label">{film.label} · {findFilm(film.id)?.duration}</span><h3>{film.title}</h3></div><span className="cz-expedition-film-play" aria-hidden="true">↗</span>
        </FilmLink>)}</div>
      </section>}
      {!hasRomaniaStory && (inlineGallery ? <section id={tripPhotos ? "zdjecia" : "kadry"} className="cz-expedition-photos cz-expedition-frames" aria-labelledby="expedition-frames-title">
        <div className="cz-expedition-section-heading"><h2 id="expedition-frames-title">{tripPhotos ? "Zdjęcia z wyprawy" : gallery.frameGallery ? "Kadry z nagrań" : "Kadry z wyprawy"}</h2><span>{galleryItemCount(inlineGallery)} · {inlineGallery.sourceLabel}</span></div>
        <p className="cz-expedition-frames-intro">{tripPhotos ? (inlineGallery.photoIntro || 'Wybrane zdjęcia z wyprawy.') : inlineGallery.films.length ? 'Wybrane kadry z nagrań. Film znajdziesz wyżej.' : 'Wybrane ujęcia z nagrań wyprawy.'}</p>
        <div id="expedition-frame-grid"><PhotoGrid gallery={inlineGallery} previewLimit={allFrames ? null : 3} /></div>
        <button type="button" className="cz-expedition-frames-toggle" aria-expanded={allFrames} aria-controls="expedition-frame-grid" onClick={() => setAllFrames(value => !value)}>{allFrames ? (tripPhotos ? 'Zwiń zdjęcia ↑' : 'Zwiń kadry ↑') : `Zobacz wszystkie ${tripPhotos ? 'zdjęcia' : 'kadry'} · ${inlineGallery.photos.length} ↓`}</button>
      </section> : <section className="cz-expedition-photos" aria-labelledby="expedition-photos-title">
        <div className="cz-expedition-section-heading"><h2 id="expedition-photos-title">{gallery.mediaKind === 'video-frames' ? `Kadry z nagrań${gallery.sourceLabel ? ' ' + gallery.sourceLabel : ''}` : 'Zdjęcia'}</h2><a href={galleryHref(gallery)}>Cała galeria · {galleryItemCount(gallery)} ↗</a></div>
        <a className="cz-expedition-photo-preview" href={galleryHref(gallery)} aria-label={`Zobacz galerię: ${expedition.title} ${expedition.year}`}>
          {preview.map(photo => <ResponsivePhoto key={photo.src} photo={photo} sizes="(max-width:520px) calc(100vw - 28px), (max-width:1448px) 32vw, 440px" loading="lazy" style={{ '--ratio': photo.width / photo.height }} />)}
        </a>
      </section>)}
      {['baranie-rogi-lodowy-szczyt-2026', 'baranie-rogi-zima-2025'].includes(expedition.id) && <BaranieSeasons />}
    </article>
    <RelatedExpeditions expedition={expedition} />
  </ExpeditionShell>
}
