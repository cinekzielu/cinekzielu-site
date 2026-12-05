import React from 'react'
import { Play } from 'lucide-react'
import { PhotoGrid } from './PhotoGrid'
import { FilmLink } from './SiteTools'

export function SummitStagePhotos({ gallery, episode }) {
  return <section id="materialy" tabIndex={-1} className="cz-summit-detail-section" aria-labelledby="summit-materials-title">
    <div className="cz-summit-detail-section-heading">
      <h2 id="summit-materials-title">Zdjęcia z etapu</h2>
      <a className="cz-summit-detail-inline-link" href={episode.galleryHref}>Otwórz galerię etapu ↗</a>
    </div>
    <PhotoGrid gallery={gallery} previewLimit={3} eagerFirst={false} />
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
