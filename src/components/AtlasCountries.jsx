import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Map as MapIcon, Mountain, Images } from 'lucide-react'
import { atlasHref } from '../data/atlasContent'
import { countriesHref, countryPeakHref, countryPreview, countryView, visitedCountries } from '../data/atlasCountries'
import { expeditionCount, frameCount, photoCount } from '../data/galleryNavigation'
import { summitCountLabel } from '../data/summits'
import { europeMapLabels } from '../data/europeMapLabels'
import africaMap from '../data/africaMapPaths.json'
import './AtlasCountries.css'

// Label positions in the original artwork, for the closer crop. All outlines
// and anchoring points are shared with the regular atlas.
const labels = {
  poland: [234, 134, 'PL'], germany: [184, 125, 'DE'], austria: [203, 157, 'AT'],
  slovakia: [268, 147, 'SK'], slovenia: [232, 209, 'SI'], italy: [184, 220, 'IT'],
  switzerland: [128, 183, 'CH'], liechtenstein: [133, 158, 'LI'],
  hungary: [266, 168, 'HU'], romania: [279, 191, 'RO'],
}
const morocco = africaMap.countries.find(country => country.atlasId === 'morocco')
const countryCountLabel = n => n + ' ' + (n === 1 ? 'kraj' :
  n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'kraje' : 'krajów')

function CountryMap({ overlay, background, countries, active, onSelect, hover, setHover }) {
  const europe = countries.filter(country => labels[country.id])
  const inset = countries.find(country => country.id === morocco.atlasId)
  const pointer = id => ({
    className: 'cz-country-target' + (hover === id ? ' is-hovered' : ''),
    'data-active': active === id,
    onMouseEnter: () => setHover(id), onMouseLeave: () => setHover(null),
    onClick: () => onSelect(id),
  })
  const target = ({ id, name }) => ({
    ...pointer(id),
    role: 'button', tabIndex: 0, 'aria-pressed': active === id,
    'aria-label': 'Wybierz kraj: ' + name, 'data-visited': id,
    onKeyDown: event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(id) }
    },
  })
  return <figure className="cz-country-map">
    <svg viewBox="90 92 233 156" role="group" aria-label="Odwiedzone kraje na mapie">
      <svg width="442.38332" height="248.97292" viewBox={overlay?.viewBox}>
        <image href={background} width="100%" height="100%" preserveAspectRatio="none" />
        {europe.map(country => {
          const shape = overlay?.countryOverlayShapes.find(item => item.id === country.id)
          return <g key={country.id} {...pointer(country.id)} aria-hidden="true">
            {shape?.paths.map((d, i) => <path key={i} className="cz-country-land" d={d} />)}
          </g>
        })}
        {europe.map(country => {
          const [x, y, code] = labels[country.id]
          const { point: [px, py], width } = europeMapLabels[country.id]
          return <g key={country.id} {...target(country)} onFocus={() => setHover(country.id)} onBlur={() => setHover(null)}>
            <line x1={x} y1={y} x2={px} y2={py} />
            <circle cx={px} cy={py} r="1.4" />
            <g className="cz-country-name">
              <rect x={x - width / 2 - 2} y={y - 5.5} width={width + 4} height="11" rx="1" />
              <text x={x} y={y}>{country.name}</text>
            </g>
            <g className="cz-country-code">
              <rect x={x - 11} y={y - 8} width="22" height="16" rx="1" />
              <text x={x} y={y}>{code}</text>
            </g>
          </g>
        })}
      </svg>
      {inset && <g {...target(inset)}>
        <rect x="95" y="194" width="57" height="49" rx="1" />
        <svg x="100" y="196" width="47" height="33" viewBox="53 51 92 81">
          {morocco.paths.map((d, i) => <path key={i} className="cz-country-land" d={d} />)}
        </svg>
        <text x="123.5" y="235">{inset.name}</text>
      </g>}
    </svg>
    <figcaption>
      <span>Odwiedzone kraje</span>
      {inset && <span>Maroko w osobnej skali · <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth ↗</a></span>}
    </figcaption>
  </figure>
}

function CountryDetails({ country, year, onBack }) {
  const { trips, peaks } = country
  const preview = countryPreview(trips)
  const singleGallery = preview.images.every(image => image.href === preview.images[0].href)
  const thumbnails = preview.images.map(({ photo, href }) => {
    const img = <img src={photo.mobileSrc || photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" />
    return singleGallery ? <span key={photo.full}>{img}</span> : <a key={photo.full} href={href}>{img}</a>
  })
  const count = frames => new Set(trips.filter(trip => trip.frames === frames)
    .flatMap(trip => trip.groups.flatMap(group => group.photos.map(photo => photo.full)))).size
  const photos = count(false), frames = count(true)
  const [moreTrips, setMoreTrips] = useState(false)
  const [morePeaks, setMorePeaks] = useState(false)
  return <>
    <button className="cz-country-reset" type="button" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" />Wszystkie kraje</button>
    <h3>{country.name}</h3>
    <div className="cz-country-summary">
      {trips.length > 0 && <span>{expeditionCount(trips.length)}</span>}
      {peaks.length > 0 && <span>{summitCountLabel(peaks.length)}</span>}
      {photos > 0 && <span>{photoCount(photos)}</span>}
      {frames > 0 && <span>{frameCount(frames)}</span>}
    </div>
    {preview.images.length > 0 && <figure className="cz-country-images">
      <figcaption>{preview.frames ? 'Kadry z nagrań' : 'Zdjęcia z wypraw'}</figcaption>
      {singleGallery ? <a href={preview.images[0].href}>{thumbnails}</a> : <div>{thumbnails}</div>}
    </figure>}
    <a className="cz-country-map-link" href={atlasHref(country.id, year)}><MapIcon size={16} aria-hidden="true" />Pokaż miejsca na mapie ↗</a>
    {country.notes.map(place => <article key={place.id}>
      <a href={atlasHref(place.id, place.note.year)}>{place.name} · {place.note.title} · {place.note.date.toLowerCase()} ↗</a>
    </article>)}
    {trips.length > 0 && <section>
      <h4><Images size={17} aria-hidden="true" />Wyprawy</h4>
      {trips.slice(0, moreTrips ? undefined : 3).map(trip => <article key={trip.id}>
        <a href={trip.href}>{trip.title} · {trip.year} ↗</a>
        {trip.groups.map(group => <a className="cz-country-gallery" key={group.href} href={group.href}>
          {group.label} · {trip.frames ? frameCount(group.photos.length) : photoCount(group.photos.length)} ↗
        </a>)}
      </article>)}
      {trips.length > 3 && <button className="cz-country-more" type="button" aria-expanded={moreTrips} onClick={() => setMoreTrips(!moreTrips)}>
        {moreTrips ? 'Zwiń wyprawy' : 'Wszystkie wyprawy (' + trips.length + ')'}
      </button>}
    </section>}
    {peaks.length > 0 && <section>
      <h4><Mountain size={17} aria-hidden="true" />Zdobyte szczyty</h4>
      {peaks.slice(0, morePeaks ? undefined : 4).map(peak => <a className="cz-country-peak" key={peak.id} href={countryPeakHref(peak, year)}>
        <span>{peak.name}</span><small>{peak.altitude} m ↗</small>
      </a>)}
      {peaks.length > 4 && <button className="cz-country-more" type="button" aria-expanded={morePeaks} onClick={() => setMorePeaks(!morePeaks)}>
        {morePeaks ? 'Zwiń szczyty' : 'Wszystkie szczyty (' + peaks.length + ')'}
      </button>}
    </section>}
  </>
}

export function AtlasCountries({ overlay, background }) {
  const index = useMemo(visitedCountries, [])
  const [search, setSearch] = useState(window.location.search)
  const [hover, setHover] = useState(null)
  const panel = useRef(null)
  const { countries, year, selected, peakCount, tripCount } = countryView(index, search)
  const summary = [countryCountLabel(countries.length), expeditionCount(tripCount), summitCountLabel(peakCount)].join(' · ')
  useEffect(() => {
    const restore = () => { setSearch(window.location.search); setHover(null) }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  const navigate = (id, nextYear) => {
    const next = countryView(index, { kraj: id || '', rok: nextYear })
    const href = countriesHref(next.selected?.id, next.year)
    if (href !== window.location.pathname + window.location.search) window.history.pushState({}, '', href)
    setSearch(window.location.search)
    setHover(null)
  }
  const choose = id => {
    navigate(id, year)
    requestAnimationFrame(() => {
      const current = panel.current
      const previous = !id && current?.querySelector('[data-pick="' + selected?.id + '"]')
      const target = previous || current
      target?.focus({ preventScroll: true })
      if (target && (target.getBoundingClientRect().top < 0 || target.getBoundingClientRect().top > window.innerHeight * .42)) {
        target.scrollIntoView({ block: 'start', behavior: 'instant' })
      }
    })
  }
  return <div className="cz-atlas is-standalone cz-countries">
    <div className="cz-country-toolbar">
      <a href="/mapa"><ArrowLeft size={16} aria-hidden="true" />Wróć do atlasu</a>
      <label className="cz-atlas-year">Rok podróży
        <select value={year} onChange={event => navigate(selected?.id, event.target.value)}>
          <option value="all">Wszystkie lata</option>
          {index.years.map(value => <option key={value} value={value}>{value === 'undated' ? 'Rok nieustalony' : value}</option>)}
        </select>
      </label>
    </div>
    <div className="cz-country-layout">
      <div>
        <header><h2>Odwiedzone kraje</h2><p role="status">{summary}</p></header>
        <CountryMap overlay={overlay} background={background} countries={countries} active={selected?.id}
          onSelect={choose} hover={hover} setHover={setHover} />
        <p className="cz-country-note">W podsumowaniu każdą wyprawę i każdy szczyt liczę raz, także na granicy dwóch krajów.</p>
      </div>
      <aside className="cz-country-panel" tabIndex={-1} ref={panel} aria-label={selected?.name || 'Wybór kraju'}>
        {selected ? <CountryDetails key={selected.id + year} country={selected} year={year} onBack={() => choose(null)} />
          : <>
            <h3>Wybierz kraj</h3>
            <div className="cz-country-list">{countries.map(country =>
              <button key={country.id} type="button" data-pick={country.id} className={hover === country.id ? 'is-hovered' : ''}
                onClick={() => choose(country.id)} onMouseEnter={() => setHover(country.id)} onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(country.id)} onBlur={() => setHover(null)}>
                {country.name}<ArrowUpRight size={16} aria-hidden="true" />
              </button>)}</div>
          </>}
      </aside>
    </div>
  </div>
}
