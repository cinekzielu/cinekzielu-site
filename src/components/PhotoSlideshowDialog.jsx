import React, { useEffect, useRef, useState } from 'react'
import { PhotoThumbnails, usePhotoFullscreen } from './PhotoControls'
import { slideshowChapters } from '../data/slideshowNavigation'

export default function PhotoSlideshow({ photos, stage, title, tripHref, chapters, trigger, onClose }) {
  const dialog = useRef(null), gesture = useRef(null)
  const [index, setIndex] = useState(0), [playing, setPlaying] = useState(false)
  const [seconds, setSeconds] = useState(8), [loaded, setLoaded] = useState(''), [failed, setFailed] = useState('')
  const [fullscreen, toggleFullscreen] = usePhotoFullscreen()
  const [thumbnails,setThumbnails] = useState(false)
  const jumps = slideshowChapters(photos,chapters)
  const activeChapter = jumps.find(chapter=>chapter.indices.includes(index))
  const jump = target => {setPlaying(false);setIndex(target)}
  const photo = photos[index], last = index === photos.length - 1
  const move = delta => { setPlaying(false); setIndex(value => (value + delta + photos.length) % photos.length) }
  const play = () => {
    if (photos.length < 2) return
    if (playing) setPlaying(false)
    else { if (last) setIndex(0); setPlaying(true) }
  }
  useEffect(() => {
    const element = dialog.current
    const overflow = document.body.style.overflow, rootOverflow = document.documentElement.style.overflow
    document.body.style.overflow = document.documentElement.style.overflow = 'hidden'
    element.showModal()
    const visibility = () => { if (document.hidden) setPlaying(false) }
    document.addEventListener('visibilitychange', visibility)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      element.close()
      document.body.style.overflow = overflow; document.documentElement.style.overflow = rootOverflow
      trigger.current?.focus({ preventScroll: true })
    }
  }, [])
  useEffect(() => {
    if (!playing || loaded !== photo.full || failed === photo.full) return
    const timer = window.setTimeout(() => {
      if (last) setPlaying(false)
      else setIndex(value => value + 1)
    }, seconds * 1000)
    return () => window.clearTimeout(timer)
  }, [playing, index, loaded, failed, seconds, photo.full, last])
  useEffect(() => {
    if (loaded !== photo.full || last) return
    const next = new Image(); next.src = photos[index + 1].full
  }, [index, loaded, photo.full, last, photos])
  const keyDown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('select, input')) return
    if (event.key.toLowerCase() === 'f') { event.preventDefault(); if (!event.repeat) toggleFullscreen() }
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1) }
    if (event.code === 'Space' && !event.target.closest('button, a')) { event.preventDefault(); play() }
  }
  return <dialog ref={dialog} className="cz-slideshow" data-immersive={fullscreen} aria-label={`${title} — pokaz fotografii`} onCancel={event => { event.preventDefault(); fullscreen ? toggleFullscreen() : onClose() }} onKeyDown={keyDown}>
    <header className="cz-slideshow-top"><div><strong>{title}</strong>{stage && <span>{stage}</span>}</div><div className="cz-slideshow-top-actions"><button type="button" onClick={toggleFullscreen}>Pełny ekran</button><button type="button" autoFocus onClick={onClose} aria-label="Zamknij pokaz fotografii">Zamknij ×</button></div></header>
    {fullscreen && <button className="cz-photo-restore" type="button" autoFocus onClick={toggleFullscreen}>Pokaż sterowanie</button>}
    <div className="cz-slideshow-stage" tabIndex={0} aria-label="Fotografia. Strzałki zmieniają zdjęcia, spacja uruchamia lub zatrzymuje pokaz." onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return
      gesture.current = { id:event.pointerId, x:event.clientX, y:event.clientY }
    }} onPointerUp={event => {
      const start = gesture.current; gesture.current = null
      if (!start || start.id !== event.pointerId || (window.visualViewport?.scale || 1) > 1) return
      const dx = event.clientX - start.x, dy = event.clientY - start.y
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1)
    }} onPointerCancel={() => { gesture.current = null }}>
      {failed === photo.full ? <div className="cz-slideshow-message" role="status"><p>Nie udało się wczytać zdjęcia.</p><button type="button" onClick={() => { setFailed(''); setLoaded('') }}>Spróbuj ponownie</button></div> : <>
        <img key={photo.full} src={photo.full} alt={photo.alt} width={photo.width} height={photo.height} draggable="false" decoding="async" onLoad={() => setLoaded(photo.full)} onError={() => { setFailed(photo.full); setPlaying(false) }} />
        {loaded !== photo.full && <span className="cz-slideshow-loading" role="status">Wczytywanie zdjęcia…</span>}
      </>}
    </div>
    {thumbnails && <nav className="cz-slideshow-drawer" id="slideshow-thumbnails" aria-label="Miniatury fotografii">
      {jumps.length > 1 && <label>Etap<select aria-label="Przejdź do etapu" value={activeChapter?.id || ''} onChange={event=>{const chapter=jumps.find(item=>item.id===event.target.value);if(chapter)jump(chapter.indices[0])}}><option value="" disabled>Wybierz etap</option>{jumps.map(chapter=><option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}</select></label>}
      <PhotoThumbnails photos={photos} current={index} onPick={jump} />
    </nav>}
    <footer className="cz-slideshow-bottom"><div className="cz-slideshow-controls"><button type="button" aria-label="Poprzednie zdjęcie" disabled={photos.length < 2} onClick={() => move(-1)}>←</button><span className="cz-slideshow-count" aria-live={playing ? 'off' : 'polite'}>{String(index + 1).padStart(2,'0')} / {photos.length}</span><button type="button" aria-label="Następne zdjęcie" disabled={photos.length < 2} onClick={() => move(1)}>→</button><button className="cz-slideshow-play" type="button" disabled={failed === photo.full || photos.length < 2} onClick={play}>{playing ? 'Ⅱ Pauza' : last ? '▷ Od początku' : '▷ Odtwórz'}</button><button type="button" aria-expanded={thumbnails} aria-controls="slideshow-thumbnails" onClick={()=>setThumbnails(value=>!value)}>{thumbnails ? 'Schowaj miniatury' : 'Miniatury'}</button><label>Tempo<select aria-label="Czas wyświetlania zdjęcia" disabled={photos.length < 2} value={seconds} onChange={event => setSeconds(Number(event.target.value))}><option value={5}>5 s</option><option value={8}>8 s</option><option value={12}>12 s</option></select></label></div>{tripHref ? <a href={tripHref}>O wyprawie ↗</a> : photo.sourceHref ? <a href={photo.sourceHref}>Otwórz zdjęcie ↗</a> : null}</footer>
  </dialog>
}
