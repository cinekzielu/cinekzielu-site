import React, { useEffect, useRef, useState } from 'react'
import { ChevronsLeftRight, Maximize, Minimize } from 'lucide-react'
import { portfolioPhotos } from '../data/portfolioData'
import { photoViewId } from '../data/photoView'
import { photoEdits, photoSettings } from '../data/photoSettings'
import { ResponsivePhoto } from './ResponsivePhoto'
import { CameraSettings } from './CameraSettings'
import '../photoDevelop.css'

const subjects = photoEdits.map(edit => ({
  ...edit, photo: portfolioPhotos.find(photo => photoViewId(photo) === edit.id),
}))
const modes = [[100, 'Przed'], [50, 'Porównaj'], [0, 'Po']]

function SplitPhoto({ subject, expanded, toggle, position, setPosition, compact = false }) {
  const { id, photo } = subject
  const base = '/assets/photos/before/' + id
  const portrait = photo.height > photo.width
  const sizes = expanded ? '100vw' : compact ? '(max-width: 800px) 95vw, (max-width: 1490px) 53vw, 760px' : '(max-width: 860px) 94vw, (max-width: 1500px) 59vw, 980px'
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState({ before: false, after: false })
  const ready = loaded.before && loaded.after
  const track = useRef(null)
  const percent = position + '%'
  const mark = part => setLoaded(current => ({ ...current, [part]: true }))
  const checkImages = element => {
    // A cached image might already be visible when a prerendered page hydrates.
    if (!element) return
    const [after, before] = element.querySelectorAll('img')
    if (after?.complete && after.naturalWidth && before?.complete && before.naturalWidth && !ready) setLoaded({ before:true, after:true })
  }
  return <div className="cz-develop-figure">
    <div className="cz-develop-stage" style={compact ? { aspectRatio: photo.width / photo.height } : undefined}>
      <div className="cz-develop-image" data-portrait={portrait} style={{ '--ratio': photo.width / photo.height, '--split': percent }}
        ref={checkImages} data-ready={ready}>
        <ResponsivePhoto photo={photo} full sizes={sizes} loading={expanded ? 'eager' : 'lazy'}
          onLoad={() => mark('after')} onError={() => setFailed(true)} draggable={false} />
        <img className="cz-develop-before" src={base + '-800.jpg'} alt="" draggable={false}
          srcSet={base + '-800.jpg ' + (portrait ? 560 : 800) + 'w, ' + base + '-1600.jpg ' + (portrait ? 1121 : 1600) + 'w'}
          sizes={sizes} loading={expanded ? 'eager' : 'lazy'} decoding="async" onLoad={() => mark('before')} onError={() => setFailed(true)} />
        {ready && <>
          {position > 21 && <span className="cz-develop-side is-before">Przed</span>}
          {position < 79 && <span className="cz-develop-side is-after">Po</span>}
          {position > 0 && position < 100 && <span className="cz-develop-line" aria-hidden="true"><ChevronsLeftRight size={22} /></span>}
          <input ref={track} type="range" min="0" max="100" step="1" value={position}
            aria-label={'Przed i po obróbce — ' + subject.title}
            aria-valuetext={position === 100 ? 'Tylko zdjęcie z aparatu' : position === 0 ? 'Tylko zdjęcie po obróbce' : percent + ' przed obróbką'}
            onChange={event => setPosition(Number(event.currentTarget.value))} />
        </>}
        {failed && <span className="cz-develop-error" role="status">Nie udało się wczytać porównania.</span>}
      </div>
    </div>
    {!compact && <div className="cz-develop-tools">
      <div role="group" aria-label="Widok zdjęcia">
        {modes.map(([value, name]) => <button key={name} type="button" disabled={!ready}
          aria-pressed={value === 50 ? position > 0 && position < 100 : position === value}
          onClick={() => { setPosition(value); if (value === 50) track.current?.focus({ preventScroll:true }) }}>{name}</button>)}
      </div>
      <button type="button" aria-label={expanded ? 'Zamknij powiększenie' : 'Powiększ porównanie'}
        title={expanded ? 'Zamknij' : 'Powiększ'} onClick={toggle}>
        {expanded ? <Minimize size={18} /> : <Maximize size={18} />}
      </button>
    </div>}
  </div>
}

// Keep the interactive preview independent of the full section's URL and dialog.
export function PhotoDevelopPreview({ id }) {
  const [position, setPosition] = useState(50)
  const subject = subjects.find(item => item.id === id)
  return subject ? <SplitPhoto subject={subject} compact position={position} setPosition={setPosition} /> : null
}

export function PhotoDevelop() {
  const [selected, setSelected] = useState(subjects[0])
  const [position, setPosition] = useState(50)
  const [expanded, setExpanded] = useState(false)
  const section = useRef(null)
  const modal = useRef(null)
  const { photo } = selected

  useEffect(() => {
    const sync = () => {
      const id = new URLSearchParams(window.location.search).get('obrobka')
      setSelected(subjects.find(item => item.id === id) || subjects[0])
      setPosition(50)
    }
    sync()
    const frame = requestAnimationFrame(() => {
      if (window.location.hash === '#obrobka') section.current?.scrollIntoView({ behavior:'instant' })
    })
    window.addEventListener('popstate', sync)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('popstate', sync) }
  }, [])

  useEffect(() => {
    if (!expanded) return
    const node = modal.current
    node.showModal()
    return () => node.close()
  }, [expanded])

  const choose = next => {
    setSelected(next)
    setPosition(50)
    const url = new URL(window.location.href)
    url.searchParams.set('obrobka', next.id)
    url.hash = 'obrobka'
    window.history.replaceState(window.history.state, '', url.href)
  }
  const split = { subject:selected, position, setPosition }
  return <section id="obrobka" className="cz-develop" ref={section} tabIndex={-1} aria-labelledby="develop-heading">
    <div className="cz-develop-heading">
      <h2 id="develop-heading">Przed i po obróbce</h2>
      <p>Po lewej JPEG z aparatu, po prawej moja wersja z Lightrooma. Oba zdjęcia w tym samym kadrze.</p>
    </div>
    <SplitPhoto key={selected.id} {...split} toggle={() => setExpanded(true)} />
    <div className="cz-develop-details">
      <div className="cz-develop-picks" role="group" aria-label="Zdjęcie do porównania">
        {subjects.map(item => <button type="button" key={item.id} aria-label={item.title}
          title={item.title} aria-pressed={item === selected} onClick={() => choose(item)}>
          <ResponsivePhoto photo={item.photo} alt="" sizes="80px" loading="lazy" />
        </button>)}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="cz-develop-source">
          <h3>{selected.title}</h3>
          <a href={photo.sourceHref + '?zdjecie=' + selected.id}>{photo.sourceLabel} ↗</a>
        </div>
        <CameraSettings settings={photoSettings(photo)} />
      </div>
    </div>
    {expanded && <dialog ref={modal} className="cz-develop-dialog" onCancel={() => setExpanded(false)}
        aria-label={'Porównanie — ' + selected.title}>
      <SplitPhoto {...split} expanded toggle={() => setExpanded(false)} />
    </dialog>}
  </section>
}
