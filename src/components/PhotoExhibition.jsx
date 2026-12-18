import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize, Minimize, Play, ZoomIn, ZoomOut } from 'lucide-react'
import { exhibition, nearestStep, personalWall, roomGeometry, wallIndex } from '../data/photoExhibition'
import { ResponsivePhoto } from './ResponsivePhoto'
import { PhotoViewer } from './PhotoViewer'
import { FilmLink } from './SiteTools'
import '../photoExhibition.css'

const number = n => String(n).padStart(2, '0')

function ExhibitionWall({ wall, front, rotation, focus, onOpen, onTurn }) {
  return <div className={'cz-room-wall' + (wall.dark ? ' is-dark' : '')} aria-hidden={!front}
    style={{ '--surface': wall.color, '--trim': wall.frame, '--bearing': rotation + 'deg' }}
    onClick={front ? undefined : onTurn}>
    <div className="cz-room-rail" aria-hidden="true"><i /><i /><i /></div>
    <div className={'cz-room-display' + (wall.personal ? ' is-personal' : '')}>
      {wall.pictures.map(({ photo, x, y, width, height, mat }, i) =>
        <button type="button" className="cz-room-print" key={i} tabIndex={front && (focus === null || focus === i) ? 0 : -1}
          aria-hidden={focus !== null && focus !== i}
          aria-label={'Powiększ zdjęcie ' + (i + 1) + '. ' + photo.alt}
          onClick={front && (focus === null || focus === i) ? event => onOpen(event, i) : undefined}
          style={{ left: x + '%', top: y + '%', width: width + '%', aspectRatio: width + ' / ' + height,
            '--mount': (mat * 100 / (width - 0.66)) + '%' }}>
          <span><ResponsivePhoto photo={photo} alt="" draggable={false} fetchPriority={wall.stage && !front ? 'low' : 'auto'}
            sizes={wall.stage && !(front && focus === i) ? '(max-width: 760px) 45vw, 420px' : '(max-width: 540px) 82vw, 760px'} /></span>
        </button>
      )}
    </div>
    {wall.stage && <div className="cz-room-sign" aria-hidden="true">{wall.title} · {wall.stage.altitude} m</div>}
    <div className="cz-room-plinth" aria-hidden="true" />
  </div>
}

function StageLinks({ wall }) {
  const { episode, gallery, trip } = wall.stage
  return <nav className="cz-tour-links" aria-label={'Materiały z etapu – ' + wall.title}>
    {episode && <FilmLink href={episode.youtubeUrl} aria-label={'Obejrzyj odcinek – ' + wall.title + ' · ' + episode.duration}>
      <Play size={15} aria-hidden="true" /> Obejrzyj odcinek · {episode.duration}
    </FilmLink>}
    <a href={gallery}>Zdjęcia z etapu <ArrowUpRight size={15} aria-hidden="true" /></a>
    <a href={trip}>Opis etapu <ArrowUpRight size={15} aria-hidden="true" /></a>
  </nav>
}

export function PhotoExhibition({ config, step, setStep, collection = exhibition }) {
  const [stacked, setStacked] = useState(false)
  const walls = config ? [...collection, personalWall(config)] : stacked
    ? collection.map(item => ({ ...item, pictures: item.pictures.map(p => p.compact || p) }))
    : collection
  const count = walls.length
  const index = wallIndex(step, count)
  const wall = walls[index]
  const alpine = Boolean(wall.stage)
  const { angle, radius, height } = roomGeometry(count)
  const [focus, setFocus] = useState(null)
  const target = wall.pictures[focus]
  const closer = Boolean(target)
  const canStep = !closer || wall.pictures.length > 1
  const [large, setLarge] = useState(false)
  const [view, setView] = useState(null)
  const photos = [...new Set(wall.pictures.map(p => p.photo))]
  const trigger = useRef(null), dialog = useRef(null), drag = useRef(null), suppress = useRef(false)
  const viewport = useRef(null), enlarge = useRef(null)
  const restoreFocus = useRef(false)
  // Keep the 3D camera centered on the same print when the room changes
  // shape (phone rotation or expanded view). The wall geometry stays intact.
  useEffect(() => {
    if (!alpine) return
    const observer = new ResizeObserver(([{ contentRect }]) => {
      setStacked(contentRect.width <= contentRect.height * 1.1)
    })
    observer.observe(viewport.current)
    return () => observer.disconnect()
  }, [large, alpine])
  const turn = next => {
    if (viewport.current?.contains(document.activeElement)) viewport.current.focus({ preventScroll: true })
    setFocus(null)
    setStep(nearestStep(step, next, count))
  }
  const advance = delta => {
    if (!closer) return turn(index + delta)
    if (viewport.current?.contains(document.activeElement)) viewport.current.focus({ preventScroll: true })
    setFocus(wallIndex(focus + delta, wall.pictures.length))
  }
  useEffect(() => {
    if (!large) {
      if (restoreFocus.current) enlarge.current?.focus({ preventScroll: true })
      return
    }
    restoreFocus.current = true
    const node = dialog.current
    node.showModal()
    return () => node.close()
  }, [large])

  const begin = event => {
    if (!event.isPrimary || event.button !== 0) return
    suppress.current = false
    drag.current = { id: event.pointerId, x: event.clientX, width: event.currentTarget.clientWidth }
  }
  const motion = event => {
    const gesture = drag.current
    if (gesture?.id !== event.pointerId) return
    const dx = event.clientX - gesture.x
    if (!suppress.current && Math.abs(dx) < 7) return
    if (!suppress.current) {
      event.currentTarget.setPointerCapture(event.pointerId)
      event.currentTarget.classList.add('is-dragging')
      suppress.current = true
    }
    const offset = Math.min(1, Math.max(-1, -dx / (gesture.width * .55)))
    if (!closer) event.currentTarget.style.setProperty('--swivel', offset * angle + 'deg')
  }
  const end = event => {
    const gesture = drag.current
    if (gesture?.id !== event.pointerId) return
    drag.current = null
    event.currentTarget.classList.remove('is-dragging')
    event.currentTarget.style.removeProperty('--swivel')
    const dx = event.clientX - gesture.x
    if (event.type === 'pointerup' && Math.abs(dx) > Math.min(58, gesture.width * .12)) advance(-Math.sign(dx))
  }
  const keyDown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey || view !== null) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      advance(event.key === 'ArrowRight' ? 1 : -1)
    }
    if (event.key === 'Escape' && closer) { event.preventDefault(); setFocus(null) }
  }
  const room = <div className={'cz-tour' + (alpine ? ' is-alpine' : '')} onKeyDown={keyDown}>
    <div className={'cz-tour-room' + (closer ? ' is-close' : '')}>
      <div className="cz-room-window" ref={viewport} role="group" tabIndex={0}
        aria-label="Wystawa fotografii. Użyj strzałek w lewo i w prawo." style={{
          '--apothem': radius, '--heading': step * angle + 'deg',
          ...(closer && { '--frame-x': 50 - target.x, '--frame-y': (50 - target.y) * height / 100,
            '--frame-w': target.width, '--frame-h': target.height,
            '--display-unit': wall.personal ? 'var(--personal-unit)' : 'var(--unit)' }) }}
        onPointerDown={begin} onPointerMove={motion} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
        onClickCapture={e => { if (suppress.current && e.detail) e.stopPropagation() }}>
        <div className="cz-room-world">
          <div className="cz-room-floor" aria-hidden="true" />
          <div className="cz-room-ceiling" aria-hidden="true" />
          {walls.map((item, i) => <ExhibitionWall key={item.title} wall={item} rotation={-i * angle}
            front={index === i} focus={focus} onTurn={() => turn(i)}
            onOpen={(event, n) => { trigger.current = event.currentTarget; setView(photos.indexOf(wall.pictures[n].photo)) }} />)}
        </div>
      </div>
      <div className="cz-tour-tools">
        <button type="button" onClick={() => setFocus(closer ? null : Math.floor((wall.pictures.length - 1) / 2))} aria-label={closer ? 'Odsuń się' : 'Podejdź do zdjęć'}>
          {closer ? <ZoomOut size={18} /> : <ZoomIn size={18} />}<span>{closer ? 'Odsuń się' : 'Podejdź'}</span>
        </button>
        <button type="button" ref={enlarge} onClick={() => setLarge(!large)} aria-label={large ? 'Zamknij duży widok' : 'Powiększ salę'}>
          {large ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
      </div>
      {closer && <span className="cz-tour-counter" role="status">{number(focus + 1)} / {number(wall.pictures.length)}</span>}
      {canStep && <>
        <button type="button" className="cz-tour-prev" aria-label={closer ? 'Poprzednia fotografia' : 'Poprzednia ściana'} onClick={() => advance(-1)}><ArrowLeft size={20} /></button>
        <button type="button" className="cz-tour-next" aria-label={closer ? 'Następna fotografia' : 'Następna ściana'} onClick={() => advance(1)}><ArrowRight size={20} /></button>
      </>}
    </div>
    <div className="cz-tour-controls">
      <div className="cz-tour-caption" aria-live="polite" aria-atomic="true">
        <span>{number(index + 1)} / {number(count)}</span>
        {alpine ? <div>
          <h2>{wall.title} <small>{wall.stage.altitude} m</small></h2>
          <p>{wall.stage.country} · {wall.stage.date}</p>
        </div> : <h2>{wall.title}</h2>}
      </div>
      <div className="cz-tour-stops" role="group" aria-label={alpine ? 'Etapy Across the Alps' : 'Ściany wystawy'}>
        {walls.map((item, i) => <button type="button" key={item.title} aria-pressed={i === index}
          aria-label={alpine ? item.title : undefined} title={alpine ? item.title : undefined}
          onClick={() => turn(i)}>{alpine ? <><span>{number(i + 1)}</span><span>{item.title}</span></> : item.title}</button>)}
      </div>
      {alpine && <StageLinks wall={wall} />}
    </div>
    {view !== null && <PhotoViewer gallery={{ title: wall.title, photos, id: wall.stage?.galleryId }} shareable={alpine}
      current={view} onStep={d => setView(i => wallIndex(i + d, photos.length))}
      trigger={trigger} onClose={() => setView(null)} />}
  </div>
  return <section className="cz-exhibition" aria-label={alpine ? 'Across the Alps · spacer 3D' : 'Spacer 3D'}>
    {large ? <dialog className="cz-tour-dialog" ref={dialog} aria-label="Wystawa fotografii" onCancel={() => setLarge(false)}>{room}</dialog> : room}
    <p>{canStep && 'Przeciągnij w bok lub użyj strzałek. '}Wybierz zdjęcie, żeby je powiększyć.</p>
  </section>
}
