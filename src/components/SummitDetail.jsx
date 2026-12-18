import React from 'react'
import { ArrowUpRight, Camera, MapPin, Mountain, Play, Snowflake, Sun } from 'lucide-react'
import { CollectionShell } from './CollectionShell'
import { ResponsivePhoto } from './ResponsivePhoto'
import { FilmLink } from './SiteTools'
import { SummitRoutes } from './RelatedRoutes'
import { TripRoute } from './TripRoute'
import { SummitStageFilm, SummitStagePhotos } from './AlpsSummitStage'
import SummitTerrain from './SummitTerrain'
import { terrainForSummit } from '../data/summitTerrains'
import { galleryItemCount } from '../data/galleryNavigation'
import { NotFound } from './NotFound'
import { usePageLocation } from '../PageLocation'
import { getSummitPageContent, readSummitPageYear, summitPageHref, summitPageMapHref, summitPageListHref } from '../data/summitPages'
import '../summitDetail.css'

const yearLabel = year => year === 'all' ? 'Wszystkie lata' : year === 'unknown' ? 'Rok nieustalony' : year
const number = value => value.toLocaleString('pl-PL')

export function SummitDetail({ id }) {
  const { search } = usePageLocation()
  const year = readSummitPageYear(search)
  const data = getSummitPageContent(id, year)
  if (!data) return <NotFound />
  const { summit, ascents, trips, films, routes, stage } = data
  const terrain = ascents.length ? terrainForSummit(id, year) : null
  const years = [...new Set([...data.years, ...(year !== 'all' ? [year] : [])])].sort().reverse()
  const hasContent = ascents.length || trips.length || routes.length || films.length
  return <CollectionShell section="szczyty" detail className="cz-summit-detail">
    <nav className="cz-summit-detail-back" aria-label="Szczyt w atlasie i zestawieniu">
      <a href={summitPageListHref(id, year)}>← Wszystkie szczyty</a>
      <a href={summitPageMapHref(id, year)}><MapPin size={15} aria-hidden="true" /> Na mapie ↗</a>
    </nav>
    <header className="cz-summit-detail-hero">
      <div><p className="cz-summit-detail-kicker">{summit.rangeName}{stage && ` · ${stage.country}`}</p><h1>{summit.name}</h1><p className="cz-summit-detail-description">{data.description}</p></div>
      <div className="cz-summit-detail-height"><Mountain size={27} strokeWidth={1.2} aria-hidden="true" /><span>{number(summit.altitude)} <small>m n.p.m.</small></span><a href={summit.altitudeSource} target="_blank" rel="noreferrer">Źródło wysokości ↗</a></div>
    </header>
    {summit.heightNote && <p className="cz-summit-detail-note">{summit.heightNote}</p>}
    <div className="cz-summit-detail-navigation">
      <nav className="cz-summit-detail-years" aria-label={`Rok wejść i materiałów: ${summit.name}`}>{['all', ...years].map(value => <a key={value} href={summitPageHref(id, value)} aria-current={year === value ? 'page' : undefined}>{yearLabel(value)}</a>)}</nav>
      {hasContent ? <nav className="cz-summit-detail-sections" aria-label="Sekcje szczytu">{ascents.length > 0 && <a href="#wejscia">Wejścia</a>}{terrain && <a href="#model-3d">Model 3D</a>}{trips.length > 0 && <a href="#materialy">{stage ? 'Zdjęcia z etapu' : 'Materiały z wypraw'}</a>}{films.length > 0 && <a href="#filmy">{stage?.episode ? 'Film z etapu' : stage ? 'Zwiastun wyprawy' : 'Filmy'}</a>}{routes.length > 0 && <a href="#trasy">{stage ? 'Trasa i profil GPX' : 'Trasy GPX'}</a>}</nav> : null}
    </div>
    {year !== 'all' && <p className="cz-summit-detail-note">Wybrany rok: <strong>{yearLabel(year)}</strong>. Wybór dotyczy poniższych wejść, materiałów i zapisów GPS.</p>}
    {!hasContent && <section className="cz-summit-detail-empty"><h2>Brak materiałów dla tego roku</h2><p>Wybierz inny rok, aby zobaczyć opisane wejścia i dostępne materiały.</p><a href={summitPageHref(id)}>Pokaż wszystkie lata ↗</a></section>}
    {ascents.length > 0 && <section id="wejscia" tabIndex={-1} className="cz-summit-detail-section" aria-labelledby="summit-ascents-title"><div className="cz-summit-detail-section-heading"><h2 id="summit-ascents-title">Wejścia</h2><span>{ascents.length === 1 ? '1 opisane wejście' : `${ascents.length} opisane wejścia`}</span></div><ol className="cz-summit-detail-ascents">{ascents.map(ascent => {
      const Icon = ascent.season === 'zima' ? Snowflake : ascent.season === 'lato' ? Sun : Mountain
      const title = stage ? `Across the Alps · etap ${stage.number}` : ascent.tripTitle || (ascent.routeHref ? 'Wejście potwierdzone zapisem GPS' : 'Wejście udokumentowane filmem')
      let note = 'Film potwierdza wejście. Rok pozostaje nieustalony.'
      if (ascent.tripId) note = stage || id === 'dufourspitze' ? 'Daty dotyczą całej wyprawy Across the Alps. Zapis GPX z etapu jest poniżej.' : 'Data według opisu wyprawy.'
      else if (ascent.routeHref) note = 'Data według zapisu przejścia. Pora roku nie określa warunków wejścia.'
      return <li key={ascent.evidence}><div className="cz-summit-detail-ascent-meta"><span><Icon size={16} aria-hidden="true" />{ascent.season === 'zima' ? 'Zima' : ascent.season === 'lato' ? 'Lato' : 'Sezon nieopisany'}</span><strong>{ascent.date}</strong></div><div><h3>{title}</h3><p>{note}</p><nav aria-label={`Wejście: ${summit.name}, ${ascent.date}`}>{ascent.tripHref && <a href={ascent.tripHref}>{stage || id === 'dufourspitze' ? 'Opis etapu' : 'Zobacz wyprawę'} <ArrowUpRight size={14} aria-hidden="true" /></a>}{stage ? <a href={stage.galleryHref}><Camera size={14} aria-hidden="true" />Galeria etapu</a> : ascent.mediaHref && <a href={ascent.mediaHref}><Camera size={14} aria-hidden="true" />{ascent.mediaLabel}</a>}{ascent.routeHref && <a href={ascent.routeHref}><MapPin size={14} aria-hidden="true" />Profil trasy</a>}</nav></div></li>
    })}</ol>{id === 'baranie-rogi' && year === 'all' && <a className="cz-summit-detail-inline-link" href="/wyprawy/baranie-rogi-lodowy-szczyt-2026#dwa-sezony">Baranie Rogi · lato i zima ↗</a>}</section>}
    {terrain && <SummitTerrain terrain={terrain} name={summit.name} />}
    {stage ? <SummitStagePhotos gallery={stage.gallery} galleryHref={stage.galleryHref} days={stage.days} stats={stage.stats} /> : trips.length > 0 && <section id="materialy" tabIndex={-1} className="cz-summit-detail-section" aria-labelledby="summit-materials-title"><h2 id="summit-materials-title">Materiały z wypraw</h2><div className="cz-summit-detail-materials">{trips.map(trip => <article key={trip.id}><a className="cz-summit-detail-photo" href={trip.href} tabIndex={-1} aria-hidden="true"><ResponsivePhoto photo={trip.photo} loading="lazy" sizes="(max-width:600px) calc(100vw - 28px), (max-width:760px) calc(100vw - 40px), (max-width:900px) calc((100vw - 64px) / 2), (max-width:1212px) calc((100vw - 112px) / 2), 550px" /></a><div><span className="cz-summit-detail-kicker">{trip.date} · {galleryItemCount(trip.gallery)}</span><h3><a href={trip.href}>{id === 'dufourspitze' ? 'Dufourspitze · Across the Alps' : trip.title} ↗</a></h3><p>{trip.scope}</p><a className="cz-summit-detail-inline-link" href={trip.href}>{trip.linkLabel} ↗</a></div></article>)}</div></section>}
    {stage?.episode ? <SummitStageFilm episode={stage.episode} /> : films.length > 0 && <section id="filmy" tabIndex={-1} className="cz-summit-detail-section" aria-labelledby="summit-films-title">
      <h2 id="summit-films-title">{stage ? 'Zwiastun wyprawy' : 'Filmy'}</h2>
      {stage && <p className="cz-summit-stage-note">Odcinek z tego etapu jest w przygotowaniu.</p>}
      <div className="cz-summit-detail-films">{films.map(film => {
        const tripYear = ascents.find(ascent => ascent.filmIds.includes(film.youtubeId))?.year
        return <FilmLink key={film.youtubeId} href={film.youtubeUrl}>
          <Play size={20} aria-hidden="true" />
          <span>
            <small>{film.format} · {film.duration}</small>
            <strong>{film.title}</strong>
            {ascents.length > 1 && tripYear && <small>Wejście w {tripYear} roku</small>}
          </span>
          <ArrowUpRight size={17} aria-hidden="true" />
        </FilmLink>
      })}</div>
    </section>}
    {routes.length > 0 && <section id="trasy" tabIndex={-1} className="cz-summit-detail-section" aria-labelledby="summit-routes-title"><h2 id="summit-routes-title">{stage ? 'Trasa i profil GPX' : 'Trasy GPX'}</h2>{stage
      ? <TripRoute routeId={stage.routeId} headingLevel={3} showPhotos={false} />
      : <><p className="cz-summit-detail-note">Otwórz trasę, żeby zobaczyć przebieg wejścia i profil wysokości.</p><SummitRoutes summit={summit} filters={{ year }} expanded /></>}
    </section>}
    <p className="cz-summit-detail-footnote">Daty i sezon wejścia pochodzą z zestawienia „Moje szczyty”. Data wyprawy może obejmować kilka dni; dokładniejsze daty zapisów GPS są pokazane oddzielnie.</p>
    <nav className="cz-summit-detail-back cz-summit-detail-bottom" aria-label="Dalsze przeglądanie"><a href={summitPageMapHref(id, year)}><MapPin size={15} aria-hidden="true" />{summit.name} na mapie ↗</a><a href={summitPageListHref(id, year)}>Wszystkie szczyty ↗</a></nav>
  </CollectionShell>
}
