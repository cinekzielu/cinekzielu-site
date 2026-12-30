import React, { useEffect } from 'react'
import { ArrowUpRight, Play, ChartNoAxesColumn, GalleryHorizontalEnd, MonitorSmartphone, Mountain } from 'lucide-react'
import { PhotoDevelopPreview } from './PhotoDevelop'
import { TerrainButton } from './SummitTerrain'
import { comparisonPreview, homeUpdates } from '../data/homeUpdates'
import { ResponsivePhoto } from './ResponsivePhoto'
import { FilmLink } from './SiteTools'
import '../homeUpdates.css'

const dateFormat = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export function HomeUpdates() {
  useEffect(() => {
    if (window.location.hash !== '#ostatnio-dodane') return
    const frame = requestAnimationFrame(() => document.getElementById('ostatnio-dodane')?.scrollIntoView({ behavior: 'instant' }))
    return () => cancelAnimationFrame(frame)
  }, [])
  return <section id="ostatnio-dodane" className="section cz-home-updates" aria-labelledby="home-updates-title">
    <div className="container cz-home-updates-layout">
      <header className="cz-home-updates-heading">
        <h2 id="home-updates-title">Ostatnio dodane</h2>
        <nav aria-label="Góry">
          <a href="/szczyty#liczby"><ChartNoAxesColumn size={17} aria-hidden="true" />Góry w liczbach</a>
          <TerrainButton summitId="dufourspitze" label="Modele 3D" />
        </nav>
      </header>
      <figure className="cz-home-split">
        <PhotoDevelopPreview id={comparisonPreview.photoId} />
        <figcaption>
          <a href={comparisonPreview.href}>
            <span>{comparisonPreview.label}</span>
            <strong>{comparisonPreview.title} <ArrowUpRight size={17} aria-hidden="true" /></strong>
          </a>
          <span>Przesuń suwak</span>
        </figcaption>
      </figure>
      <ol className="cz-home-updates-list">
        {homeUpdates.map(update => {
          const Icon = update.kind === 'expedition' ? Mountain
            : update.id === 'alps-exhibition' ? GalleryHorizontalEnd
            : update.id === 'wallpapers' ? MonitorSmartphone : null
          const Link = update.kind === 'film' ? FilmLink : 'a'
          return <li key={update.id}>
            <Link href={update.href} className="cz-home-update" aria-labelledby={`${update.id}-title`} aria-describedby={`${update.id}-meta ${update.id}-description`}>
              <div className={update.kind === 'film' ? 'cz-home-update-image is-film' : 'cz-home-update-image'}>
                {update.photo
                  ? <ResponsivePhoto photo={update.photo} sizes="(max-width:600px) 88px, 112px" loading="lazy" alt="" style={{ objectPosition: update.photoPosition }} />
                  : <img src={update.thumbnail} width="1280" height="720" loading="lazy" decoding="async" alt="" />}
                {update.kind === 'film' && <span className="cz-home-update-play" aria-hidden="true"><Play size={18} /></span>}
              </div>
              <div className="cz-home-update-copy">
                <div className="cz-home-update-meta" id={`${update.id}-meta`}><span>{Icon && <Icon size={15} aria-hidden="true" />}{update.label}</span><time dateTime={update.publishedAt}>{dateFormat.format(new Date(`${update.publishedAt}T12:00:00Z`))}</time></div>
                <h3 id={`${update.id}-title`}>{update.title} <ArrowUpRight size={16} aria-hidden="true" /></h3>
                <p id={`${update.id}-description`}>{update.description}</p>
              </div>
            </Link>
          </li>
        })}
      </ol>
    </div>
  </section>
}
