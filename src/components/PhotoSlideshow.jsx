import React, { lazy, Suspense, useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { photoCount } from '../data/galleryNavigation'
import '../photoSlideshow.css'

const PhotoSlideshow = lazy(() => import('./PhotoSlideshowDialog'))

export function PhotoSlideshowButton({ photos, stage, title = 'Across the Alps', tripHref = '/wyprawy/alpy-2026', chapters = [] }) {
  const [open, setOpen] = useState(null)
  const trigger = useRef(null)
  return <div className="cz-slideshow-entry">
    <button ref={trigger} type="button" disabled={!photos.length} onClick={() => setOpen({photos:[...photos], title, stage, tripHref, chapters})}><Play size={16} aria-hidden="true" /> Pokaz fotografii</button>
    <span>{stage || title} · {photoCount(photos.length)}</span>
    {open && <Suspense fallback={<span role="status">Otwieram pokaz…</span>}>
      <PhotoSlideshow {...open} trigger={trigger} onClose={() => setOpen(null)} />
    </Suspense>}
  </div>
}
