import { CollectionShell } from './CollectionShell'
import { CollectionFilters, useCollectionFilters } from './CollectionFilters'
import { findFilm } from '../data/filmCatalog'
import React from 'react'
import { Images, MapPinned } from 'lucide-react'
import { seasonYears } from '../data/seasons'
import { PhotoGrid } from './PhotoGrid'
import { AlpsGalleryStages } from './AlpsPhotoStages'
import { GalleryPhotoSelection } from './GalleryPhotoSelection'
import { photographyCollections, photographyCollectionHref } from '../data/portfolioData'
import { FilmLink } from './SiteTools'
import { ResponsivePhoto } from './ResponsivePhoto'
import { photoGalleries as galleryData } from '../data/galleryData'
import { PhotoSlideshowButton } from './PhotoSlideshow'
import { GalleryOpening, RelatedGalleries } from './GalleryOpening'
import { galleryHref, galleryItemCount, galleryCollectionCount, expeditionCount } from '../data/galleryNavigation'
import '../galleryStyles.css'

export function GalleryCards({ galleries = galleryData, compact = false }) {
  return (
    <div className={`cz-gallery-cards${compact ? ' cz-gallery-cards-compact' : ''}`}>
      {galleries.map((gallery, index) => (
        <a className="cz-gallery-card" key={gallery.id} href={galleryHref(gallery)} aria-label={`${gallery.title} ${gallery.year} — ${galleryItemCount(gallery)}`}>
          <div className="cz-gallery-cover"><ResponsivePhoto photo={gallery.photos.find(photo => photo.src === gallery.coverImage)} sizes={compact ? "(max-width:900px) calc(100vw - 40px), (max-width:1448px) 30vw, 440px" : "(max-width:600px) calc(100vw - 28px), (max-width:1448px) 46vw, 667px"} style={{ objectPosition: gallery.coverPosition }} loading={compact || index > 0 ? 'lazy' : 'eager'} /></div>
          <div className="cz-gallery-caption">
            <h2>{gallery.title} <span className="cz-gallery-year">{gallery.year}</span></h2>
            <span className="cz-gallery-count">{galleryItemCount(gallery)}</span>
            <span className="cz-gallery-arrow" aria-hidden="true">↗</span>
          </div>
        </a>
      ))}
    </div>
  )
}

function GalleryShell({ children, detail = false }) {
  return <CollectionShell section="galerie" className="cz-galleries" detail={detail}>{children}</CollectionShell>
}

export function GalleryIndex() {
  const view = useCollectionFilters(galleryData)
  return <GalleryShell>
    <div className="cz-gallery-intro">
      <h1>Galerie</h1>
      <span className="cz-gallery-count">{expeditionCount(galleryData.length)} · {galleryCollectionCount(galleryData)}</span>
      <nav className="cz-album-shortcuts" aria-label="Przeglądaj fotografie">
        <a href="/mapa?warstwy=zdjecia"><MapPinned size={16} aria-hidden="true" />Zdjęcia na mapie</a>
        <a href={`/sezony/${seasonYears[0]}`}><Images size={16} aria-hidden="true" />Rok w kadrach</a>
      </nav>
    </div>
    <nav className="cz-gallery-themes" aria-label="Fotografia według tematu"><span>Według tematu</span>{photographyCollections.map(collection => <a key={collection.id} href={photographyCollectionHref(collection)}>{collection.title} ↗</a>)}<a href="/fotografia">Całe portfolio ↗</a></nav>
    <CollectionFilters view={view} emptyLabel="Brak pasujących galerii" />
    <GalleryCards galleries={view.matches} />
  </GalleryShell>
}

export function GalleryPage({ slug }) {
  const gallery = galleryData.find(item => item.id === slug)
  if (!gallery) return <GalleryShell detail><div className="cz-gallery-intro"><h1>Nie znaleziono galerii</h1></div><a className="cz-gallery-text-link" href="/galerie">Zobacz wszystkie galerie →</a></GalleryShell>
  return <GalleryShell detail>
    {gallery.id === 'alpy-2026' ? <AlpsGalleryStages gallery={gallery} Opening={GalleryOpening} />
      : gallery.curatedPhotoIds?.length ? <GalleryPhotoSelection gallery={gallery} Opening={GalleryOpening} />
      : <><GalleryOpening gallery={gallery} /><PhotoSlideshowButton photos={gallery.photos} title={gallery.title} tripHref={`/wyprawy/${gallery.id}`} /><PhotoGrid gallery={gallery} eagerFirst={false} shareable selectable /></>}
    {gallery.films.length > 1 && <section id="filmy" className="cz-gallery-films" aria-labelledby="gallery-films-title"><h2 id="gallery-films-title">Filmy z wyprawy</h2><div>{gallery.films.map(film => <FilmLink key={film.id} href={film.url} target="_blank" rel="noreferrer"><span>{film.label} · {findFilm(film.id)?.duration}</span>{film.title}<span aria-hidden="true">▷</span></FilmLink>)}</div></section>}
    <RelatedGalleries gallery={gallery} />
  </GalleryShell>
}
