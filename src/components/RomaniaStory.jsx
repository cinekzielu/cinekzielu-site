import React, { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Bike, MapPin } from 'lucide-react'
import { atlasTerrainProfile } from '../data/atlasTerrain'
import { galleryItemCount } from '../data/galleryNavigation'
import { packing, romaniaAtlasHref, romaniaStory } from '../data/romaniaStory'
import { PhotoViewer } from './PhotoViewer'
import { ResponsivePhoto } from './ResponsivePhoto'
import { StoryStageNav } from './StoryStageNav'
import '../romaniaStory.css'

const TerrainMap = lazy(() => import('./TatryTerrainMap').then(module => ({ default: module.TatryTerrainMap })))
const { locations, locationById } = atlasTerrainProfile('romania')
const chapterElement = stop => document.getElementById(stop.href.slice(1))

function RomaniaMap({ active, open, onToggle, onPick }) {
  const panel = useRef(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setNear(true)
        observer.disconnect()
      }
    }, { rootMargin: '320px' })
    observer.observe(panel.current)
    return () => observer.disconnect()
  }, [])

  const loading = <div className="cz-story-map-loading">Wczytywanie mapy…</div>
  return <aside className="cz-story-map" ref={panel} aria-label="Mapa i etapy wyprawy">
    <StoryStageNav stages={romaniaStory} activeId={active?.id} label="Etapy Rumunii" onNavigate={() => onToggle(false)} />
    <button className="cz-story-map-toggle" type="button" aria-expanded={open} aria-controls="cz-story-map-content" onClick={() => onToggle(!open)}>
      {open ? 'Zwiń mapę' : 'Pokaż mapę'}<span>{locations.length} miejsc {open ? '−' : '+'}</span>
    </button>
    <div id="cz-story-map-content" hidden={!open}>
      <div className="cz-story-map-heading">
        <span>{active ? `${active.number} / ${String(romaniaStory.length).padStart(2, '0')}` : 'Mapa wyprawy'}</span>
        <strong>{active?.title || 'Rumunia'}</strong>
      </div>
      {open && (near ? <Suspense fallback={loading}>
        <TerrainMap embedded points={locations} locations={locations} locationById={locationById}
          selectedId={active?.id || 'romania'} onSelect={onPick} regionId="romania" countryId="romania"
          overviewPoints={locations} resetLabel="Cała podróż" focusZoom={9} initialTone="dark"
          surfaceLabel="Rumunia na rowerze. Wybierz miejsce, aby zobaczyć zdjęcia z tego etapu. Strzałki przesuwają mapę, plus i minus zmieniają skalę." />
      </Suspense> : loading)}
      <div className="cz-story-map-footer">
        <span>Na mapie zaznaczyłem miejsca z wyjazdu.</span>
        <a href={romaniaAtlasHref()}>Cała Rumunia w atlasie ↗</a>
      </div>
    </div>
  </aside>
}

export function RomaniaStory({ expedition }) {
  const { gallery } = expedition
  const cover = gallery.photos.find(photo => photo.src === gallery.coverImage)
  const [active, setActive] = useState(null)
  const [mapOpen, setMapOpen] = useState(false)
  const [viewer, setViewer] = useState(null)
  const trigger = useRef(null)
  const openPhoto = (event, source, index) => {
    trigger.current = event.currentTarget
    setViewer({ gallery: source, current: index })
  }

  useEffect(() => {
    document.documentElement.classList.add('cz-story-page')
    const desktop = window.matchMedia('(min-width:901px)')
    const resize = () => setMapOpen(desktop.matches)
    resize()
    desktop.addEventListener('change', resize)

    // Use the reader's position to select the corresponding pin, without
    // modifying the URL or moving focus while they are scrolling.
    const sections = romaniaStory.map(chapterElement)
    let frame
    const update = () => {
      frame = null
      if (document.querySelector('dialog[open]')) return
      const inset = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) || 0
      const line = Math.max(window.innerHeight * .38, inset + 8)
      const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= line)
      setActive(romaniaStory[current] || null)
    }
    const scroll = () => { if (frame == null) frame = requestAnimationFrame(update) }
    const syncHash = () => {
      const stop = romaniaStory.find(item => item.href === window.location.hash)
      if (stop) {
        if (!desktop.matches) setMapOpen(false)
        chapterElement(stop).scrollIntoView({ block: 'start', behavior: 'instant' })
        setActive(stop)
      } else scroll()
    }
    syncHash()
    window.addEventListener('hashchange', syncHash)
    window.addEventListener('resize', scroll)
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      document.documentElement.classList.remove('cz-story-page')
      desktop.removeEventListener('change', resize)
      window.removeEventListener('hashchange', syncHash)
      window.removeEventListener('resize', scroll)
      window.removeEventListener('scroll', scroll)
      if (frame != null) cancelAnimationFrame(frame)
    }
  }, [])

  const pickPlace = id => {
    const stop = romaniaStory.find(item => item.id === id)
    if (!stop) return
    if (window.matchMedia('(max-width:900px)').matches) setMapOpen(false)
    if (window.location.hash !== stop.href) window.location.hash = stop.href
    else chapterElement(stop).scrollIntoView({ block: 'start', behavior: 'instant' })
    chapterElement(stop).focus({ preventScroll: true })
  }

  return <>
    <header className="cz-story-hero cz-ro-hero">
      <ResponsivePhoto photo={cover} full sizes="(max-width:1448px) 100vw, 1360px" loading="eager" fetchPriority="high" />
      <div className="cz-story-hero-content">
        <p className="cz-story-kicker"><Bike size={21} aria-hidden="true" />{expedition.date} · Karpaty</p>
        <h1>Rumunia<br /> na rowerze</h1>
        <p className="cz-ro-lead">Z sakwami przez Transalpinę i Transfăgărășan.</p>
        <nav aria-label="Materiały z wyprawy">
          <a className="cz-story-start" href="#zdjecia">Miejsca i zdjęcia <ArrowDown size={16} aria-hidden="true" /></a>
          <a href={romaniaAtlasHref()}>Otwórz atlas <ArrowUpRight size={16} aria-hidden="true" /></a>
        </nav>
      </div>
    </header>
    <section id="zdjecia" className="cz-story cz-ro-story" aria-labelledby="cz-ro-title">
      <div className="cz-story-intro">
        <p className="cz-story-kicker">{locations.length} miejsc · {galleryItemCount(gallery)} z telefonu</p>
        <h2 id="cz-ro-title">Po drodze</h2>
      </div>
      <nav className="cz-story-chapters" aria-label="Miejsca po drodze">{romaniaStory.map(stop =>
        <a key={stop.id} href={stop.href} aria-current={active === stop ? 'step' : undefined}><span>{stop.number}</span>{stop.title}</a>
      )}</nav>
      <div className="cz-story-layout">
        <RomaniaMap active={active} open={mapOpen} onToggle={setMapOpen} onPick={pickPlace} />
        <div className="cz-story-stops">
          {romaniaStory.map(stop => <section key={stop.id} id={stop.href.slice(1)} tabIndex={-1}
            className={`cz-story-stop${active === stop ? ' is-active' : ''}`} aria-labelledby={`ro-${stop.id}`}>
            <div className="cz-ro-date">
              <time dateTime={stop.date}>{stop.day} lipca 2024</time>
              <a href={romaniaAtlasHref(stop.id)} aria-label={`Pokaż w atlasie: ${stop.title}`}><MapPin size={15} aria-hidden="true" />W atlasie ↗</a>
            </div>
            <h3 id={`ro-${stop.id}`}>{stop.title}</h3>
            <p className="cz-story-description">{stop.text}</p>
            {stop.id === 'cluj-napoca' && <figure className="cz-ro-packing">
              <button type="button" className="cz-photo" onClick={event => openPhoto(event, packing, 0)} aria-label="Powiększ zdjęcie z pakowania">
                <img src={packing.photos[0].src} width={packing.photos[0].width} height={packing.photos[0].height} alt={packing.photos[0].alt} loading="lazy" decoding="async" />
              </button>
              <figcaption>Przed wyjazdem</figcaption>
            </figure>}
            {stop.rows.map(row => <div key={row[0]} className="cz-ro-row">
              {row.map(number => {
                const photo = gallery.photos[number - 1]
                return <button key={photo.src} type="button" className="cz-photo" style={{ '--ratio': photo.width / photo.height }}
                  aria-label={`Otwórz zdjęcie ${number} z ${gallery.photos.length} · ${photo.alt}`} onClick={event => openPhoto(event, gallery, number - 1)}>
                  <ResponsivePhoto photo={photo} loading="lazy" sizes="(max-width:900px) 65vw, 490px" />
                </button>
              })}
            </div>)}
          </section>)}
        </div>
      </div>
      {viewer && <div className={viewer.gallery === packing ? 'cz-ro-single' : undefined}><PhotoViewer {...viewer} trigger={trigger} onClose={() => setViewer(null)}
        onStep={delta => setViewer(previous => {
          const count = previous.gallery.photos.length
          return { ...previous, current: (previous.current + delta + count) % count }
        })} /></div>}
    </section>
  </>
}
