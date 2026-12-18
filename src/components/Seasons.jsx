import React, { useEffect, useRef, useState } from 'react'
import { CollectionShell } from './CollectionShell'
import { ResponsivePhoto } from './ResponsivePhoto'
import { PhotoGrid } from './PhotoGrid'
import { PhotoViewer } from './PhotoViewer'
import { MaterialIcon } from './MaterialIcon'
import { FilmLink } from './SiteTools'
import { getSeason, seasonYears } from '../data/seasons'
import { routeHref } from '../data/routeAtlas'
import { tripRoutes } from '../data/tripRoutes'
import { expeditionCount, galleryHref } from '../data/galleryNavigation'
import '../seasons.css'

const number = (n, digits = 0) => n.toLocaleString('pl-PL', { maximumFractionDigits: digits })
export function SeasonsIndex() {
  return <CollectionShell section="wyprawy" className="cz-seasons"><div className="cz-gallery-intro"><h1>Sezony</h1><a href="/wyprawy">Wszystkie wyprawy ↗</a></div><p className="cz-season-lead">Moje wyjazdy i zdjęcia z kolejnych lat.</p><div className="cz-season-year-grid">{seasonYears.map(year => {
    const season = getSeason(year)
    return <a href={`/sezony/${year}`} key={year} className="cz-season-year"><ResponsivePhoto photo={season.hero} sizes="(max-width:700px) 100vw, 50vw" loading="eager" /><div><h2>{year}</h2><p>{expeditionCount(season.trips.length)} · {season.peaks.length} szczytów w zestawieniu</p><span>Zobacz sezon ↗</span></div></a>
  })}</div><p className="cz-season-note">To wyjazdy, które zdążyłem dodać na stronę.</p></CollectionShell>
}

function SeasonFrames({ season }) {
  const { year, frames, hero, heroTrip } = season
  useEffect(() => {
    if (window.location.hash === '#season-highlights') document.getElementById('season-highlights')?.scrollIntoView()
  }, [])
  const [current, setCurrent] = useState(null)
  const trigger = useRef(null)
  const open = (event, index) => {
    trigger.current = event.currentTarget
    setCurrent(index)
  }
  const step = delta => setCurrent(index => (index + delta + frames.length) % frames.length)
  return <>
    <header className="cz-season-opening">
      <button type="button" className="cz-season-image" onClick={event => open(event, 0)} aria-label={`Powiększ zdjęcie – ${hero.alt}`}>
        <ResponsivePhoto photo={hero} full sizes="(max-width:1450px) 100vw, 1360px" loading="eager" fetchPriority="high" />
      </button>
      <div className="cz-season-opening-text">
        <div><p>Sezon</p><h1>{year}</h1></div>
        <a href={`/wyprawy/${heroTrip.id}`}><span aria-hidden="true">01</span>{heroTrip.title} <MaterialIcon name="arrow" size={16} /></a>
      </div>
    </header>
    <section className="cz-season-section cz-season-frames" aria-labelledby="season-highlights">
      <div className="cz-season-heading">
        <h2 id="season-highlights">Rok w kadrach</h2>
        <a href={`/wyprawy?rok=${year}`}>Wszystkie wyprawy z {year} ↗</a>
      </div>
      <div className="cz-season-frame-grid">{frames.slice(1).map(({ trip, photo }, index) => {
        const { gallery } = trip
        const href = `/wyprawy/${trip.id}`
        return <article key={photo.full}>
          <button type="button" className="cz-season-image" onClick={event => open(event, index + 1)} aria-label={`Powiększ zdjęcie – ${trip.title}. ${photo.alt}`}>
            <ResponsivePhoto photo={photo} sizes="(max-width:700px) 100vw, (max-width:1450px) 32vw, 440px" loading="lazy" />
            <span aria-hidden="true">+</span>
          </button>
          <div className="cz-season-frame-caption">
            <span aria-hidden="true">{String(index + 2).padStart(2, '0')}</span>
            <div>
              <small>{trip.date}</small>
              <h3><a href={href}>{trip.title} <MaterialIcon name="arrow" size={15} /></a></h3>
              <div className="cz-season-frame-links">
                <a href={galleryHref(gallery)} aria-label={`Galeria – ${trip.title}`}><MaterialIcon name="photo" size={16} />Galeria</a>
                {gallery.films.length > 0 && <a href={`${href}#filmy`} aria-label={`Filmy – ${trip.title}`}><MaterialIcon name="film" size={16} />{gallery.films.length === 1 ? 'Film' : 'Filmy'}</a>}
              </div>
            </div>
          </div>
        </article>
      })}</div>
    </section>
    {current !== null && <PhotoViewer gallery={{ id: `kadry-${year}`, title: `Rok w kadrach · ${year}`, year, photos: frames.map(frame => frame.photo) }}
      current={current} onStep={step} onClose={() => setCurrent(null)} trigger={trigger} />}
  </>
}

export function SeasonPage({ year }) {
  const season = getSeason(year)
  if (!season) return <CollectionShell section="wyprawy"><h1>Nie znaleziono sezonu</h1><a href="/sezony">Zobacz sezony</a></CollectionShell>
  const { trips, peaks, tracks, films } = season
  const top = peaks[0]
  const longest = [...tracks].sort((a, b) => b.distance - a.distance)[0]
  return <CollectionShell section="wyprawy" detail className="cz-seasons">
    <nav className="cz-season-nav" aria-label="Wybierz sezon"><a href="/sezony">Sezony</a>{seasonYears.map(value => <a href={`/sezony/${value}`} key={value} aria-current={year === value ? 'page' : undefined}>{value}</a>)}</nav>
    <SeasonFrames key={season.year} season={season} />
    <dl className="cz-season-stats"><div><dt>Wyprawy na stronie</dt><dd>{trips.length}</dd></div><div><dt>Zdobyte szczyty</dt><dd>{peaks.length}</dd></div><div><dt>Opisane wejścia</dt><dd>{season.ascents.length}</dd></div><div><dt>Fotografie w galeriach</dt><dd>{season.photoCount}</dd></div></dl>
    <p className="cz-season-note">Liczby obejmują wyjazdy dodane na stronę. Szczyt liczę raz, a kolejne wejścia osobno. Pomijam wejścia bez ustalonego roku.</p>
    <section className="cz-season-section" aria-labelledby="season-summits"><div className="cz-season-heading"><h2 id="season-summits">Szczyty</h2><a href={`/szczyty?rok=${year}`}>Pełne zestawienie ↗</a></div><p className="cz-season-note">Wejścia letnie: {season.summer} · zimowe: {season.winter}{season.unknownSeason > 0 && ` · sezon nieopisany: ${season.unknownSeason}`}</p><div className="cz-season-peak-grid"><a className="cz-season-highest" href={`/szczyty?rok=${year}#szczyt-${top.id}`}><small>Najwyższy zdobyty szczyt</small><h3>{top.name}</h3><strong>{number(top.altitude)} <small>m n.p.m.</small></strong></a><div>{peaks.slice(1, 6).map(peak => <a key={peak.id} href={`/szczyty?rok=${year}#szczyt-${peak.id}`}><span>{peak.name}<small>{peak.range}</small></span><span>{number(peak.altitude)} m ↗</span></a>)}</div></div></section>
    <section className="cz-season-section" aria-labelledby="season-tracks"><div className="cz-season-heading"><h2 id="season-tracks">Zapisane przejścia GPX</h2><a href="/trasy">Atlas tras ↗</a></div>{tracks.length ? <><dl className="cz-season-stats is-routes"><div><dt>Opublikowane zapisy</dt><dd>{tracks.length}</dd></div><div><dt>Dystans tych zapisów</dt><dd>{number(season.distance / 1000, 1)} <small>km</small></dd></div><div><dt>Przybliżona suma podejść GPS</dt><dd>≈ {number(season.ascentEstimate)} <small>m</small></dd></div></dl><p className="cz-season-note">To suma {tracks.length} dostępnych zapisów, nie wszystkich przejść w roku. Zapisy wielodniowe liczymy raz. Statystyki GPS mogą różnić się od Stravy.</p><a className="cz-season-feature-link" href={routeHref(longest, tripRoutes[longest.id])}>Najdłuższy dostępny zapis: {tripRoutes[longest.id].title} · {number(longest.distance / 1000, 1)} km <span>Zobacz trasę ↗</span></a></> : <p className="cz-season-note">Zapisy GPX z tego roku nie są jeszcze dodane. Wyprawy i materiały znajdziesz poniżej.</p>}</section>
    <section className="cz-season-section" aria-labelledby="season-photos"><div className="cz-season-heading"><h2 id="season-photos">Wybrane fotografie</h2><a href={`/galerie?rok=${year}`}>Galerie z tego roku ↗</a></div><PhotoGrid gallery={{ id:`sezon-${year}`, title:`Sezon ${year}`, year, photos:season.photos }} eagerFirst={false} /></section>
    {films.length > 0 && <section className="cz-season-section" aria-labelledby="season-films"><div className="cz-season-heading"><h2 id="season-films">Filmy z wypraw {year}</h2><a href="/filmy">Biblioteka filmów ↗</a></div><p className="cz-season-note">Rok dotyczy wyprawy, nie daty publikacji filmu.</p><div className="cz-season-film-grid">{films.slice(0, 4).map(film => <FilmLink key={film.youtubeId} href={film.youtubeUrl}><small>{film.format} · {film.duration}</small><h3>▷ {film.title}</h3></FilmLink>)}</div></section>}
    <section className="cz-season-section" aria-labelledby="season-all"><h2 id="season-all">Wszystkie wyprawy · {year}</h2><div className="cz-season-all">{trips.map(trip => <a key={trip.id} href={`/wyprawy/${trip.id}`}><span>{trip.title}<small>{trip.region}</small></span><span>{trip.date} ↗</span></a>)}</div></section>
  </CollectionShell>
}
