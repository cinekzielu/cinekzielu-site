import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Search, X, ArrowLeft } from 'lucide-react'
import { TerrainDialog } from './SummitTerrain'
import { resolveFilmLink } from '../data/videoPlayer'
import { VideoPlayer } from './VideoPlayer'
import '../siteTools.css'

const Tools = createContext(null)
const SearchPanel = React.lazy(() => import('./SearchPanel'))

export function SearchTrigger({ onOpen }) {
  const tools = useContext(Tools)
  return <button type="button" className="cz-search-trigger" aria-label="Szukaj na całej stronie" aria-haspopup="dialog" onClick={event => { onOpen?.(); tools.openSearch(event.currentTarget) }}><Search size={18} aria-hidden="true" /><span>Szukaj</span></button>
}

// Real links keep open-in-new-tab and no-JS behavior. Normal clicks open our player.
export function FilmLink({ href, children, onClick, ...props }) {
  const tools = useContext(Tools)
  return <a {...props} href={href} aria-haspopup={resolveFilmLink(href) ? 'dialog' : undefined} onClick={event => {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    if (tools?.play(href, event.currentTarget)) event.preventDefault()
  }}>{children}</a>
}

export function SiteToolsProvider({ children }) {
  const [overlay, setOverlay] = useState(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [model, setModel] = useState(null)
  const dialog = useRef(null), searchInput = useRef(null), closeButton = useRef(null), trigger = useRef(null)
  const overlayRef = useRef(overlay)
  overlayRef.current=overlay
  const remember = element => { if (!overlayRef.current) trigger.current=element || document.activeElement }
  const openSearch = element => { remember(element); setOverlay({type:'search'}) }
  const play = (href,element) => {
    const video = resolveFilmLink(href)
    if (!video) return false
    remember(element)
    setOverlay(current => ({type:'film',...video,fromSearch:current?.type === 'search' || Boolean(current?.fromSearch)}))
    return true
  }
  const close = () => { setModel(null); setOverlay(null) }
  const followSection = event => {
    const link = event.target.closest('a[href]')
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    if (link.origin === location.origin && link.pathname === location.pathname && link.search === location.search) {
      // An in-page anchor does not unmount the search dialog.
      close()
      if (link.hash) requestAnimationFrame(() => document.getElementById(link.hash.slice(1))?.scrollIntoView({ behavior:'instant' }))
    }
  }
  const isOpen = Boolean(overlay)
  useEffect(() => {
    const shortcut = event => {
      if (!model && (event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        if (document.querySelector('dialog[open]') && !dialog.current?.open) return
        event.preventDefault()
        const button = document.querySelector('.cz-search-trigger')
        if (button) button.click()
        else openSearch(document.activeElement)
      }
    }
    window.addEventListener('keydown',shortcut)
    return () => window.removeEventListener('keydown',shortcut)
  }, [model])
  useEffect(() => {
    if (!isOpen) return
    const element = dialog.current
    const oldBody = document.body.style.overflow, oldRoot = document.documentElement.style.overflow
    document.body.style.overflow='hidden'; document.documentElement.style.overflow='hidden'
    element.showModal()
    return () => {
      element.close()
      document.body.style.overflow=oldBody; document.documentElement.style.overflow=oldRoot
      if (trigger.current?.isConnected) trigger.current.focus({preventScroll:true})
    }
  }, [isOpen])
  useEffect(() => {
    if (!overlay) return
    const frame = requestAnimationFrame(() => {
      if (dialog.current) dialog.current.scrollTop=0
      ;(overlay.type === 'search' ? searchInput.current : closeButton.current)?.focus({preventScroll:true})
    })
    return () => cancelAnimationFrame(frame)
  }, [overlay?.type])
  return <Tools.Provider value={{openSearch,play}}>{children}{isOpen && createPortal(
    <dialog ref={dialog} className={`cz-site-dialog is-${overlay.type}`} aria-labelledby="site-tools-title" onKeyDown={event => {if (event.key === 'Escape') {event.preventDefault(); close()}}} onCancel={event => {event.preventDefault(); close()}} onClose={close} onClick={event => {
      if (event.target !== event.currentTarget) { followSection(event); return }
      const r=event.currentTarget.getBoundingClientRect()
      if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) close()
    }}>
      <div className="cz-site-dialog-heading"><div><p>{overlay.type === 'search' ? 'CINEK ZIELU' : 'FILMY Z DROGI'}</p><h2 id="site-tools-title">{overlay.type === 'search' ? 'Szukaj na stronie' : overlay.film.title}</h2></div><button ref={closeButton} type="button" className="cz-site-dialog-close" onClick={close} aria-label={overlay.type === 'search' ? 'Zamknij wyszukiwarkę' : 'Zamknij odtwarzacz'}><X size={20} aria-hidden="true" /></button></div>
      {overlay.type === 'search' ? <>
        <div className="cz-global-search-input"><Search size={21} aria-hidden="true" /><input ref={searchInput} type="search" aria-label="Szukaj miejsc, wypraw, zdjęć, filmów i funkcji" placeholder="Szczyt, zdjęcie, film…" autoComplete="off" value={query} maxLength={100} onChange={event => {setQuery(event.target.value); setFilter('all')}} />{query && <button type="button" aria-label="Wyczyść wyszukiwanie" onClick={() => {setQuery(''); setFilter('all'); searchInput.current?.focus()}}><X size={17} /></button>}</div>
        <React.Suspense fallback={<p role="status">Wczytuję wyszukiwarkę…</p>}>
          <SearchPanel query={query} filter={filter} setFilter={setFilter} play={play} openModel={setModel}
            suggest={term => {setQuery(term); setFilter('all'); searchInput.current?.focus()}} />
        </React.Suspense>
        <div className="cz-search-help"><span>Esc — zamknij</span><span>Ctrl / ⌘ + K — szukaj</span></div>
      </> : <>
        {overlay.fromSearch && <button className="cz-video-back" type="button" onClick={() => setOverlay({type:'search'})}><ArrowLeft size={14} aria-hidden="true" /> Wróć do wyników</button>}
        <VideoPlayer key={`${overlay.film.youtubeId}/${overlay.start}`} video={overlay} onRestart={() => {setOverlay(current => ({...current,start:0,href:current.film.youtubeUrl})); closeButton.current?.focus({preventScroll:true})}} />
      </>}
    </dialog>,document.body
  )}{model && <TerrainDialog src={model} onClose={() => setModel(null)} />}</Tools.Provider>
}
