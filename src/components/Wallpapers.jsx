import React, { useEffect, useRef, useState } from 'react'
import { Download, Monitor, Smartphone } from 'lucide-react'
import { wallpaperById, wallpaperFormats, wallpaperSets } from '../data/wallpapers'
import { galleryHref } from '../data/galleryNavigation'
import { photoViewId } from '../data/photoView'
import { ResponsivePhoto } from './ResponsivePhoto'
import logo from '../assets/brand/cinek-zielu-logo-biale.svg'
import '../wallpapers.css'

const devices = [
  { id: 'telefon', name: 'Telefon', Icon: Smartphone },
  { id: 'komputer', name: 'Komputer', Icon: Monitor },
]

export function Wallpapers() {
  const section = useRef(null)
  const [device, setDevice] = useState('komputer')
  const [theme, setTheme] = useState(wallpaperSets[0])
  const [branded, setBranded] = useState(false)
  const [status, setStatus] = useState('')
  const shot = theme[device], format = wallpaperFormats[device]
  const busy = status === 'busy'
  const phone = device === 'telefon'

  useEffect(() => {
    const sync = () => {
      const requested = wallpaperById(new URLSearchParams(window.location.search).get('tapeta'))
      setDevice(requested?.device || (window.matchMedia('(max-width: 700px)').matches ? 'telefon' : 'komputer'))
      setTheme(requested?.theme || wallpaperSets[0])
      setStatus('')
    }
    sync()
    window.addEventListener('popstate', sync)
    // The portfolio above switches to one column after hydration on phones.
    const frame = window.requestAnimationFrame(() => {
      if (window.location.hash === '#tapety') section.current?.scrollIntoView({ behavior: 'instant' })
    })
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  const select = (next, variant) => {
    setTheme(next)
    setDevice(variant)
    setStatus('')
    const url = new URL(window.location.href)
    url.searchParams.set('tapeta', photoViewId(next[variant].photo))
    url.hash = 'tapety'
    window.history.replaceState(window.history.state, '', url.href)
  }

  const download = async () => {
    setStatus('busy')
    try {
      const { makeWallpaper, saveWallpaper } = await import('../exportWallpaper')
      const file = await makeWallpaper(shot, format, branded ? logo : null)
      if (!section.current) return
      saveWallpaper(file, `cinek-zielu-${photoViewId(shot.photo)}-${device}${branded ? '-logo' : ''}.jpg`)
      setStatus('ready')
    } catch { setStatus('error') }
  }

  return <section className="cz-wallpapers" id="tapety" ref={section} aria-labelledby="wallpapers-title">
    <div className="cz-wallpaper-header">
      <h2 id="wallpapers-title">Tapety</h2>
      <div role="group" aria-label="Format tapety">
        {devices.map(({ id, name, Icon }) =>
          <button type="button" key={id} aria-pressed={device === id} disabled={busy}
            onClick={() => select(theme, id)}>
            <Icon size={16} aria-hidden="true" />{name}
          </button>)}
      </div>
    </div>

    <div className="cz-wallpaper-stage" data-device={device}>
      <div className="cz-wallpaper-device">
        <div className="cz-wallpaper-screen">
          <ResponsivePhoto key={shot.photo.full} photo={shot.photo} loading="lazy"
            sizes={phone ? '260px' : '(max-width: 800px) 85vw, 720px'}
            style={{ objectPosition: shot.position + '% ' + shot.position + '%' }} />
          {phone && <span className="cz-wallpaper-clock" aria-hidden="true">07:24</span>}
          {branded && <img className="cz-wallpaper-logo" src={logo} alt="Cinek Zielu" style={{ width: format.logo * 100 + '%' }} />}
        </div>
      </div>
    </div>

    <div className="cz-wallpaper-options">
      <div className="cz-wallpaper-source" aria-live="polite">
        <h3>{shot.label}</h3>
        <a href={galleryHref(theme.gallery) + '?zdjecie=' + photoViewId(shot.photo)}>
          {theme.gallery.title} · {theme.gallery.year} <span aria-hidden="true">↗</span>
        </a>
      </div>
      <div role="group" aria-label="Wybierz tapetę" className="cz-wallpaper-choices">
        {wallpaperSets.map(item => <button key={item.title} type="button" disabled={busy} aria-label={item[device].label}
          title={item[device].label} aria-pressed={theme === item} onClick={() => select(item, device)}>
          <ResponsivePhoto photo={item[device].photo} alt="" sizes="84px" loading="lazy" />
        </button>)}
      </div>
      <label><input type="checkbox" checked={branded} disabled={busy}
        onChange={event => { setBranded(event.target.checked); setStatus('') }} />Dodaj logo Cinek Zielu</label>
      <button type="button" className="cz-wallpaper-save" disabled={busy} onClick={download}>
        <Download size={17} aria-hidden="true" />{busy ? 'Przygotowuję…' : 'Pobierz tapetę'}
      </button>
      <span role="status">{status === 'error' ? 'Nie udało się przygotować tapety. Spróbuj ponownie.' :
        `${status === 'ready' ? 'Gotowe · ' : ''}JPG · ${format.width} × ${format.height} px${phone ? ' · Bez zegara' : ''}`}</span>
    </div>
  </section>
}
