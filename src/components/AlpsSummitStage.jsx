import React from 'react'
import { Play } from 'lucide-react'
import { PhotoGrid } from './PhotoGrid'
import { FilmLink } from './SiteTools'
import { StoryPhotoGroup } from './StoryPhotoGroup'
import { photoCount } from '../data/galleryNavigation'

const number = (value, digits = 0) => value.toLocaleString('pl-PL', { minimumFractionDigits: digits, maximumFractionDigits: digits })

export function SummitStagePhotos({ gallery, galleryHref, days = [], stats }) {
  return <section id="materialy" tabIndex={-1} className="cz-summit-detail-section" aria-labelledby="summit-materials-title">
    <div className="cz-summit-detail-section-heading">
      <h2 id="summit-materials-title">Zdjęcia z etapu</h2>
      {days.length ? <span>{days.length} dni · {photoCount(gallery.photos.length)}</span> : <a className="cz-summit-detail-inline-link" href={galleryHref}>Otwórz galerię etapu ↗</a>}
    </div>
    {days.length ? <>
      <dl className="cz-summit-stage-stats" aria-label="Statystyki całego etapu">
        <div><dt>Dystans</dt><dd>{number(stats.distance, 2)} <small>km</small></dd></div>
        <div><dt>Suma podejść</dt><dd>+{number(stats.ascent)} <small>m</small></dd></div>
        <div><dt>Czas ruchu</dt><dd>{stats.movingTime}</dd></div>
      </dl>
      <p className="cz-summit-stage-note">{stats.note}</p>
      <nav className="cz-summit-stage-days" aria-label="Dni etapu">{days.map((day, index) => <a key={day.id} href={`#dzien-${day.id}`}>Dzień {index + 1} · {day.title}</a>)}</nav>
      {days.map((day, index) => <section key={day.id} id={`dzien-${day.id}`} className="cz-summit-stage-day" aria-labelledby={`summit-day-${day.id}`}>
        <p className="cz-summit-detail-kicker">Dzień {index + 1} z {days.length}</p>
        <h3 id={`summit-day-${day.id}`}>{day.title}</h3>
        <p className="cz-summit-stage-note">{day.description}</p>
        <StoryPhotoGroup group={day} tripId={gallery.id} heading={null} />
        <a className="cz-summit-detail-inline-link" href={day.galleryHref}>Wybór zdjęć z tego dnia w galerii</a>
      </section>)}
    </> : <PhotoGrid gallery={gallery} previewLimit={3} eagerFirst={false} />}
  </section>
}

export function SummitStageFilm({ episode }) {
  return <section id="filmy" tabIndex={-1} className="cz-summit-detail-section" aria-labelledby="summit-films-title">
    <h2 id="summit-films-title">Film z etapu</h2>
    <div className="cz-summit-stage-film">
      <div>
        <FilmLink href={episode.youtubeUrl} className="cz-summit-stage-cover" aria-label={`Obejrzyj: ${episode.title}`}>
          <img src={episode.thumbnail} width="1280" height="720" loading="lazy" decoding="async" alt="" />
          <span aria-hidden="true"><Play size={22} /></span>
        </FilmLink>
        <p className="cz-summit-detail-kicker">{episode.series} · {episode.duration}</p>
        <FilmLink href={episode.youtubeUrl} className="cz-summit-detail-inline-link">Obejrzyj odcinek ↗</FilmLink>
      </div>
      <div className="cz-summit-stage-chapters">
        <h3>Rozdziały filmu</h3>
        <ol>
          {episode.chapters.map(({ title, seconds, time }) => <li key={seconds}>
            <FilmLink href={`${episode.youtubeUrl}&t=${seconds}s`}><span>{time}</span>{title}</FilmLink>
          </li>)}
        </ol>
      </div>
    </div>
  </section>
}
