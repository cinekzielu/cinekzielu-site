import React, { useEffect, useRef, useState } from 'react'
import { ResponsivePhoto } from './ResponsivePhoto'
import '../photoSlideshow.css'

// A native dialog cannot itself request fullscreen. Keep it in the top layer
// above the page, and only exit fullscreen if this viewer requested it.
export function usePhotoFullscreen() {
  const [fullscreen, setFullscreen] = useState(false)
  const requested = useRef(false)
  useEffect(() => {
    const changed = () => {
      if (requested.current && !document.fullscreenElement) {
        requested.current = false
        setFullscreen(false)
      }
    }
    document.addEventListener('fullscreenchange', changed)
    return () => {
      document.removeEventListener('fullscreenchange', changed)
      if (requested.current && document.fullscreenElement === document.documentElement) document.exitFullscreen().catch(() => {})
      requested.current = false
    }
  }, [])
  const toggle = () => {
    setFullscreen(!fullscreen)
    if (fullscreen) {
      if (requested.current && document.fullscreenElement === document.documentElement) document.exitFullscreen().catch(() => {})
      requested.current = false
    } else if (document.fullscreenEnabled && !document.fullscreenElement) {
      requested.current = true
      document.documentElement.requestFullscreen().then(() => {
        if (!requested.current && document.fullscreenElement === document.documentElement) document.exitFullscreen().catch(() => {})
      }).catch(() => { requested.current = false }) // Stay in the edge-to-edge view on unsupported devices.
    }
  }
  return [fullscreen, toggle]
}

export function PhotoThumbnails({ photos, current, onPick }) {
  const strip = useRef(null)
  useEffect(() => {
    const row = strip.current
    const active = row.children[current]
    if (!active) return
    const center = () => { row.scrollLeft = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2 }
    const observer = new ResizeObserver(center)
    observer.observe(row)
    observer.observe(active)
    center()
    if (row.contains(document.activeElement)) active.focus({ preventScroll: true })
    return () => observer.disconnect()
  }, [current])
  return <div ref={strip} className="cz-slideshow-thumbs">{photos.map((item, i) =>
    <button type="button" key={item.full} tabIndex={current === i ? 0 : -1}
      aria-current={current === i ? 'true' : undefined} aria-label={`Przejdź do zdjęcia ${i + 1}: ${item.alt}`} onClick={() => onPick(i)}>
      <ResponsivePhoto photo={item} sizes="96px" loading="lazy" alt="" />
      <span>{String(i + 1).padStart(2, '0')}</span>
    </button>)}</div>
}
