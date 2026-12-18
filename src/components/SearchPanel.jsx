import React, { useEffect, useMemo, useState } from 'react'
import { Search, MapPin, Camera, Mountain, Play, CalendarDays, ArrowUpRight, Box, Compass } from 'lucide-react'
import { resolveFilmLink } from '../data/videoPlayer'
import { searchKinds, searchSite, siteSearchIndex } from '../data/siteSearch'
import { photoViewId } from '../data/photoView'
import { portfolioPhotos } from '../data/portfolioData'
import { alpsExhibition } from '../data/alpsExhibition'
import { wallpaperSets } from '../data/wallpapers'
import './SearchPanel.css'

const resultIcons = { route:MapPin, place:MapPin, gallery:Camera, expedition:Mountain, film:Play, season:CalendarDays, photo:Camera, feature:Compass, model:Box }
const preview = id => portfolioPhotos.find(p => photoViewId(p) === id)
const suggestions = [
  ['exhibition', alpsExhibition[0].pictures[1].photo],
  ['before', preview('hungaroring-29')],
  ['stats', preview('alpy-2026-25')],
  ['wallpapers', wallpaperSets[0].komputer.photo],
].map(([key,photo]) => ({
  ...siteSearchIndex.find(entry => entry.id === 'feature:' + key),
  image:photo.mobileSrc || photo.src,
}))

export default function SearchPanel({ query, filter, setFilter, play, suggest, openModel }) {
  const [expanded, setExpanded] = useState({})
  useEffect(() => setExpanded({}), [query,filter])
  const results = useMemo(() => searchSite(query), [query])
  const groups = searchKinds.slice(1)
    .map(kind => ({...kind, items:results.filter(result => result.kind === kind.id)}))
    .filter(group => group.items.length)
    .sort((a,b) => b.items[0].score - a.items[0].score)
  const limit = filter === 'all' ? 3 : 10
  const total = filter === 'all' ? results.length : groups.find(group => group.id === filter)?.items.length || 0
  if (!query.trim()) return <div className="cz-search-intro">
    <div className="cz-search-suggestions" role="group" aria-label="Przykładowe wyszukiwania">
      {['Dufourspitze 3D','Koziorożec','Baranie zima 2025','Bolid'].map(term =>
        <button key={term} type="button" onClick={() => suggest(term)}>{term} <Search aria-hidden="true" size={13} /></button>)}
    </div>
    <nav aria-label="Na skróty" className="cz-search-jumps">
      {suggestions.map(({id, title, href, subtitle, image}) => <a key={id} href={href}>
        <img src={image} alt="" width="68" height="52" decoding="async" />
        <span><strong>{title}</strong><small>{subtitle}</small></span><ArrowUpRight size={16} aria-hidden="true" />
      </a>)}
    </nav>
  </div>
  return <>
    {groups.length > 0 && <div className="cz-search-filters" role="group" aria-label="Rodzaj wyników">
      {[{id:'all', label:'Wszystko', items:results}, ...groups].map(kind =>
        <button key={kind.id} type="button" aria-pressed={filter === kind.id} onClick={() => setFilter(kind.id)}>
          {kind.label}<span>{kind.items.length}</span>
        </button>)}
    </div>}
    <p className="cz-search-count" role="status" aria-live="polite">{total ? `Wyniki: ${total}` : 'Brak wyników. Spróbuj innej nazwy lub zmień rodzaj wyników.'}</p>
    <div className={`cz-search-results${filter !== 'all' || groups.length === 1 ? ' is-single-kind' : ''}`}>
      {groups.filter(group => filter === 'all' || group.id === filter).map(group => <section key={group.id} aria-label={`Wyniki: ${group.label}`}>
        <h3>{group.label}<span>{group.items.length}</span></h3>
        <ul>{group.items.slice(0,expanded[group.id] || limit).map(item => {
          const Icon = resultIcons[item.kind] || MapPin
          return <li key={item.id}><a className="cz-search-result" href={item.href} aria-haspopup={item.kind === 'film' || item.viewer ? 'dialog' : undefined} onClick={event => {
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
            if (item.viewer) {
              event.preventDefault()
              openModel(item.viewer)
            } else if (item.kind === 'film' && play(item.href,event.currentTarget)) event.preventDefault()
          }}>
            <span className={`cz-search-thumb is-${item.kind}`}><Icon size={18} aria-hidden="true" />{item.image && <img src={item.image} alt="" loading="lazy" onError={event => { event.currentTarget.style.display='none' }} />}</span>
            <span className="cz-search-result-text"><strong>{item.title}</strong><small>{item.chapter ? `Oglądaj od ${item.chapter.time} · ${item.subtitle}` : item.subtitle}</small></span>
            {item.kind === 'film' ? <Play size={14} aria-hidden="true" /> : <ArrowUpRight size={14} aria-hidden="true" />}
          </a>
            {item.badges?.length > 0 && <div className="cz-search-badges" aria-label="Informacje o materiale">{item.badges.map(badge => <span key={badge}>{badge}</span>)}</div>}
            {item.actions?.length > 0 && <nav className="cz-search-actions" aria-label={`Materiały: ${item.title}`}>{item.actions.map(action => <a key={action.href} href={action.href} aria-label={`${action.label}: ${item.title}`} aria-haspopup={resolveFilmLink(action.href) ? 'dialog' : undefined} onClick={event => {
              if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
              if (play(action.href,event.currentTarget)) event.preventDefault()
            }}>{action.label} ↗</a>)}</nav>}
          </li>
        })}</ul>
        {group.items.length > (expanded[group.id] || limit) && <button type="button" className="cz-search-more" onClick={() => setExpanded(current => ({...current, [group.id]:(current[group.id] || limit) + 10}))}>Pokaż więcej ({group.items.length-(expanded[group.id] || limit)}) ↓</button>}
      </section>)}
    </div>
  </>
}
