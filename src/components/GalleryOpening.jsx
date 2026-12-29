import React, { useRef, useState } from 'react'
import { ArrowUpRight, CalendarDays, ChevronDown, Expand, Images, MapPinned, Mountain, Play, Route, Signpost } from 'lucide-react'
import { galleryOpening, galleryContext } from '../data/galleryOpening'
import { galleryHref, galleryItemCount, galleryMapLinks } from '../data/galleryNavigation'
import { ResponsivePhoto } from './ResponsivePhoto'
import { PhotoViewer } from './PhotoViewer'
import { FilmLink } from './SiteTools'
import { seasonYears } from '../data/seasons'
import '../galleryOpening.css'

function GalleryLinks({ links, icon: Icon, label, plural }) {
  if (!links.length) return null
  const mark = <Icon size={17} aria-hidden="true" />
  if (links.length === 1) return <a href={links[0].href}>{mark}{label || links[0].label}</a>
  return <details onBlur={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false
  }} onKeyDown={e => {
    if (e.key === 'Escape') {
      e.currentTarget.open = false
      e.currentTarget.querySelector('summary').focus()
    }
  }}>
    <summary>{mark}{plural} · {links.length}<ChevronDown size={14} aria-hidden="true" /></summary>
    <div>{links.map(link => <a href={link.href} key={link.href}>{link.label}<ArrowUpRight size={14} aria-hidden="true" /></a>)}</div>
  </details>
}

export function GalleryOpening({ gallery, stage }) {
  const { photo, position } = galleryOpening(gallery, stage)
  const { date, region, altitude, routes, pages, film, tripHref, map } = galleryContext(gallery, stage)
  const [current, setCurrent] = useState(null)
  const trigger = useRef(null)
  const places = (map ? [{ href: map }] : galleryMapLinks(gallery)).map(place => ({ ...place, href: place.href + '&warstwy=zdjecia' }))
  return <>
    <header className="cz-album-opening">
      <ResponsivePhoto photo={photo} full sizes="(max-width:600px) 630px, (max-width:1448px) 96vw, 1360px" loading="eager" fetchPriority="high" style={{ objectPosition: position }} />
      <div>
        <p>{region}{altitude && <span>{altitude} m n.p.m.</span>}</p>
        <h1>{gallery.title}</h1>
        <div className="cz-album-meta">
          <span><CalendarDays size={16} aria-hidden="true" />{date}</span>
          <span><Images size={16} aria-hidden="true" />{galleryItemCount(gallery)}</span>
          {gallery.sourceLabel && !gallery.frameGallery && <span>{gallery.sourceLabel}</span>}
        </div>
      </div>
      <button type="button" ref={trigger} aria-haspopup="dialog" aria-label="Powiększ zdjęcie otwierające galerię" onClick={() => setCurrent(gallery.photos.indexOf(photo))}>
        <Expand size={18} aria-hidden="true" />
      </button>
    </header>
    {current !== null && <PhotoViewer gallery={gallery} current={current} trigger={trigger} shareable
      onClose={() => setCurrent(null)} onStep={delta => setCurrent(i => (i + delta + gallery.photos.length) % gallery.photos.length)} />}
    <nav className="cz-album-links" aria-label="Materiały z wyprawy">
      {gallery.frameGallery && <a href={tripHref + '#kadry'}><Play size={16} aria-hidden="true" />Kadry z nagrań</a>}
      <a href={tripHref}><Signpost size={17} aria-hidden="true" />{stage?.routeId ? 'O etapie' : 'O wyprawie'}</a>
      <GalleryLinks links={routes} icon={Route} label="Trasa GPX" plural="Trasy GPX" />
      <GalleryLinks links={pages} icon={Mountain} label={stage || pages[0]?.label === gallery.title ? 'O szczycie' : undefined} plural="Szczyty" />
      <GalleryLinks links={places} icon={MapPinned} label="Na mapie" plural="Na mapie" />
      {film && <FilmLink href={film.url} target="_blank" rel="noreferrer"><Play size={16} aria-hidden="true" />{film.label === 'Zwiastun' ? 'Obejrzyj zwiastun' : 'Obejrzyj film'}</FilmLink>}
      {gallery.films.length > 1 && <a href="#filmy">Wszystkie filmy <span aria-hidden="true">↓</span></a>}
    </nav>
  </>
}

export function RelatedGalleries({ gallery }) {
  const { related } = galleryOpening(gallery)
  return <section className="cz-album-related" aria-labelledby="gallery-related-title">
    <header>
      <h2 id="gallery-related-title">Podobne galerie</h2>
      <nav aria-label="Więcej fotografii">
        {seasonYears.includes(String(gallery.year)) && <a href={`/sezony/${gallery.year}`}>Rok w kadrach · {gallery.year} <ArrowUpRight size={16} aria-hidden="true" /></a>}
        <a href="/galerie">Wszystkie galerie <ArrowUpRight size={16} aria-hidden="true" /></a>
      </nav>
    </header>
    <div>{related.map(item => {
      const { photo, position } = galleryOpening(item)
      return <a href={galleryHref(item)} key={item.id}>
        <div><ResponsivePhoto photo={photo} loading="lazy" sizes="(max-width:680px) 33vw, (max-width:1448px) 31vw, 440px" style={{ objectPosition: position }} alt="" /></div>
        <div>
          <span>{item.year} · {galleryItemCount(item)}</span>
          <h3>{item.title}</h3>
        </div>
        <ArrowUpRight size={18} aria-hidden="true" />
      </a>
    })}</div>
  </section>
}
