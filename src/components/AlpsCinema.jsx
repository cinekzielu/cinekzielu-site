import React, { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Play } from 'lucide-react'
import { alpsStory, alpsStoryGallery, alpsStoryHash } from '../data/alpsStory'
import stages from '../data/alpsPhotoStages.json'
import { tripRoutes } from '../data/tripRoutes'
import { comparisonPaths } from '../data/routeAtlas'
import { FilmLink } from './SiteTools'
import { ResponsivePhoto } from './ResponsivePhoto'

// Use the trip's photographs, including the summit day in the three-day chapter.
const scenes = alpsStory.map(chapter => {
  const photos = chapter.days ? chapter.days[1].photos : chapter.photos
  const photo = photos.find(image => image.width > image.height)
  const number = alpsStoryGallery.photos.indexOf(photo) + 1
  const stage = stages.find(item => item.routeId === chapter.id && item.photos.includes(number))
  return { chapter, photo, stage, route: tripRoutes[chapter.id] }
})

// Only fetch the selected track when the panorama is near the viewport. The full
// profile uses this same cached request and preserves the same gaps in the GPS.
function StageProfile({ route }) {
  const link = useRef(null)
  const [paths, setPaths] = useState([])
  useEffect(() => {
    let active = true
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      route.load().then(({ default: track }) => {
        if (active) setPaths(comparisonPaths(track, {
          low: track.minElevation, high: track.maxElevation, distance: track.distance,
        }))
      }).catch(() => { /* Keep the link to the full profile and its retry control. */ })
    }, { rootMargin: '250px' })
    observer.observe(link.current)
    return () => { active = false; observer.disconnect() }
  }, [route])

  return <a className="cz-alps-cinema-profile" ref={link} href={`#${route.anchor}`} aria-label={`Trasa i profil wysokości – ${route.title}`}>
    <svg aria-hidden="true" viewBox="50 25 634 200" preserveAspectRatio="none" fill="none" stroke="currentColor">
      {paths.map((path, i) => <path key={i} d={path} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />)}
    </svg>
    <span>Trasa i profil <ArrowDown size={15} aria-hidden="true" /></span>
  </a>
}

export function AlpsCinema() {
  const [selected, setSelected] = useState(scenes[0])
  const { chapter, photo, stage, route } = selected
  const { episode } = chapter
  return <section className="cz-alps-cinema" id="alpy-seria" aria-label="Across the Alps – pięć rozdziałów">
    <div className="cz-alps-cinema-heading">
      <p className="cz-alps-kicker" id="alps-cinema-picker">Wybierz rozdział</p>
      <span>{route.dates}</span>
    </div>
    <div className="cz-alps-cinema-picks" role="group" aria-labelledby="alps-cinema-picker">
      {scenes.map(scene => <button type="button" key={scene.chapter.id}
        aria-label={`Rozdział ${scene.chapter.number} – ${scene.chapter.title}`}
        aria-pressed={scene === selected} aria-controls="alps-cinema-scene" onClick={() => setSelected(scene)}>
        <ResponsivePhoto photo={scene.photo} alt="" sizes="(max-width:1448px) 20vw, 270px" loading="lazy" />
        <span>{scene.chapter.number}</span><strong>{scene.chapter.title}</strong>
      </button>)}
    </div>
    <div className="cz-alps-cinema-scene" id="alps-cinema-scene">
      <ResponsivePhoto key={photo.src} photo={photo} full sizes="(max-width:1448px) 100vw, 1360px" loading="lazy" />
      <div className="cz-alps-cinema-copy">
        <div aria-live="polite" aria-atomic="true">
          <p className="cz-alps-kicker">{chapter.country} · {chapter.altitude} m</p>
          <h3>{chapter.title}</h3>
        </div>
        <div className="cz-alps-cinema-links">
          {episode ? <FilmLink className="cz-alps-cinema-watch" href={episode.youtubeUrl} aria-label={`Obejrzyj odcinek ${chapter.number} – ${chapter.title} · ${episode.duration}`}>
            <Play size={16} aria-hidden="true" /> Odcinek {chapter.number} · {episode.duration}
          </FilmLink> : <span>Film w przygotowaniu</span>}
          <a href={alpsStoryHash(chapter)}>Opis etapu <ArrowDown size={15} aria-hidden="true" /></a>
          {stage && <a href={`/galerie/${alpsStoryGallery.id}?etap=${stage.id}`} aria-label={`Zdjęcia – ${stage.title}`}>Zdjęcia <ArrowUpRight size={15} aria-hidden="true" /></a>}
        </div>
      </div>
      <StageProfile key={route.id} route={route} />
    </div>
  </section>
}
