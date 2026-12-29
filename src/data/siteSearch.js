import { destinations } from './destinations.js'
import { searchContext } from './materialContext.js'
import { plannedSummits } from './plannedSummits.js'
import { atlasContentNodes, atlasAncestry, atlasHref, getAtlasMaterials, hasAtlasMaterials } from './atlasContent.js'
import { expeditionPages, expeditionHref } from './expeditionPages.js'
import { galleryData, photoGalleries } from './galleryData.js'
import { galleryHref, galleryItemCount } from './galleryNavigation.js'
import { filmCatalog, filmRegionLabel, normalizeFilmSearch } from './filmCatalog.js'
import { galleryAtlasIds } from './tripGeography.js'

import routeCatalog from './routeCatalog.json' with { type: 'json' }
import { routeHref } from './routeAtlas.js'
import { tripRoutes } from './tripRoutes.js'
import { seasonYears } from './seasons.js'
import { findSummitPage, summitPageHref } from './summitPages.js'
import { shortcuts, searchModels, searchPhotos } from './discoverySearch.js'
import { terrainForSummit } from './summitTerrains.js'

export const searchKinds = [
  { id:'all', label:'Wszystko' }, { id:'place', label:'Miejsca' }, { id:'route', label:'Trasy' },
  { id:'expedition', label:'Wyprawy' }, { id:'gallery', label:'Galerie' }, { id:'film', label:'Filmy' },
  { id:'season', label:'Sezony' }, { id:'feature', label:'Na stronie' },
  { id:'model', label:'Modele 3D' }, { id:'photo', label:'Zdjęcia' },
]
export const normalizeSearch = value => normalizeFilmSearch(value || '').replaceAll('ß','ss')
  .replace(/[^a-z0-9]+/g,' ').trim().replace(/\b3 d\b/g, '3d')
const placeWords = ids => ids.flatMap(id => atlasAncestry(id).map(place => place.name)).join(' ')
const filmPlaces = film => atlasContentNodes.filter(place => place.filmIds?.includes(film.youtubeId))
const filmTripWords = film => {
  const gallery = galleryData.find(item => item.id === film.expeditionId)
  return gallery ? `${gallery.year} ${placeWords(film.atlasNodeIds || galleryAtlasIds(gallery))}` : ''
}
const entry = data => {
  const { badges, actions, contextWords } = searchContext(data)
  return { ...data, badges, actions:data.actions || actions, normalizedTitle:normalizeSearch(data.title), searchText:normalizeSearch(`${data.title} ${data.subtitle} ${data.keywords || ''} ${contextWords}`) }
}

export const siteSearchIndex = [
  ...shortcuts.map(item => entry({ ...item, id:'feature:' + item.id, kind:'feature' })),
  ...searchModels.map(entry),
  ...searchPhotos.map(entry),
  entry({ id:'destinations', kind:'place', title:'Kierunki — kraje i pasma', href:'/kierunki', subtitle:'Wyprawy i materiały według miejsc', keywords:'Szwajcaria Maroko Włochy Węgry Tatry Alpy' }),
  ...destinations.filter(item => !item.existing).map(item => entry({ id:`destination:${item.id}`, kind:'place', title:`${item.name} — wyprawy i materiały`, href:`/kierunki/${item.id}`, subtitle:item.description, keywords:item.area })),
  entry({ id:'destination:tatry', kind:'place', title:'Tatry — letnie i zimowe wyprawy', href:'/kierunki/tatry', subtitle:'Fotografie, filmy, szczyty i trasy GPX · wybór roku i sezonu', keywords:'Polska Słowacja lato zima' }),
  entry({ id:'destination:alpy', kind:'place', title:'Alpy — wyprawy i materiały', href:'/kierunki/alpy', subtitle:'Fotografie, filmy, szczyty i trasy GPX', keywords:'Szwajcaria Across the Alps 2025 2026' }),
  ...seasonYears.map(year => entry({ id:`season:${year}`, kind:'season', title:`Sezon ${year}`, href:`/sezony/${year}`, subtitle:'Wyprawy, szczyty, fotografie i filmy', keywords:`podsumowanie roku ${year} GPX` })),
  ...plannedSummits.map(peak => entry({ id:`planned:${peak.id}`, kind:'place', title:peak.name, href:atlasHref(peak.id), subtitle:`W planach · ${peak.altitude} · ${peak.countryLabel}`, keywords:`${peak.range} plan cel bucket list Monte Cervino Mont Cervin` })),
  ...routeCatalog.map(row => entry({ id:`route:${row.id}`, kind:'route', title:`${tripRoutes[row.id].title} — trasa`, href:routeHref(row, tripRoutes[row.id]), subtitle:`${row.region} · ${tripRoutes[row.id].dates}`, keywords:`GPX profil wysokości mapa trasy ${tripRoutes[row.id].intro} ${row.country} ${tripRoutes[row.id].peaks.map(peak => peak.name || '').join(' ')}` })),
  ...atlasContentNodes.filter(place => place.id !== 'world' && hasAtlasMaterials(place.id)).map(place => {
    if (place.note) return entry({
      id:'place:' + place.id, kind:'place', title:place.name, href:atlasHref(place.id, place.note.year),
      subtitle:[place.note.title, place.note.date.toLowerCase()].join(' · '),
      keywords:[placeWords([place.id]), place.aliases, place.note.address].join(' '),
    })
    const materials = getAtlasMaterials(place.id)
    const summitPage = findSummitPage(place.id)
    const result = entry({ id:`place:${place.id}`, kind:'place', title:place.name, href:summitPageHref(place.id) || atlasHref(place.id), subtitle:summitPage ? `${place.kind} · opisane wejścia, materiały i trasy` : [place.kind, materials.galleries.length && `${materials.galleries.length} wyp.`, materials.films.length && `${materials.films.length} film.`].filter(Boolean).join(' · '), keywords:`${placeWords([place.id])} ${place.description || ''}` })
    return summitPage ? { ...result, actions: [...result.actions, { href: atlasHref(place.id), label: 'Na mapie' }] } : result
  }),
  ...expeditionPages.map(trip => entry({ id:`expedition:${trip.id}`, kind:'expedition', title:`${trip.title} ${trip.year}`, href:expeditionHref(trip), subtitle:`${trip.region} · ${trip.kind}`, image:trip.gallery.coverImage, keywords:`${trip.description} ${trip.gallery.sourceLabel || ''} ${placeWords(galleryAtlasIds(trip.gallery))}` })),
  ...photoGalleries.map(gallery => entry({ id:`gallery:${gallery.id}`, kind:'gallery', title:`${gallery.title} ${gallery.year}`, href:galleryHref(gallery), subtitle:galleryItemCount(gallery), image:gallery.coverImage, keywords:`${placeWords(galleryAtlasIds(gallery))} ${gallery.sourceLabel || ''}` })),
  ...filmCatalog.map(film => entry({ id:`film:${film.youtubeId}`, kind:'film', title:film.title, href:film.youtubeUrl, film, subtitle:`${filmRegionLabel(film.region)} · ${film.format} · ${film.duration}`, image:film.thumbnail, keywords:`${film.searchTerms || ''} ${film.series || ''} ${filmTripWords(film)} ${filmPlaces(film).map(place => place.name).join(' ')}` })),
]

export function searchSite(query) {
  const normalized = normalizeSearch(query)
  if (!normalized) return []
  const terms = normalized.match(/\bprzed i po\b|\S+/g)
  const year = terms.find(term => /^20\d\d$/.test(term))
  return siteSearchIndex.filter(item => terms.every(term => item.searchText.includes(term))).map(item => {
    const score = item.normalizedTitle === normalized ? 100
      : item.normalizedTitle.startsWith(normalized) ? 90
      : item.normalizedTitle.includes(normalized) ? 80
      : terms.every(term => item.normalizedTitle.includes(term)) ? 60
      : item.kind === 'feature' && item.keywords && normalizeSearch(item.keywords).startsWith(normalized) ? 40
      : item.searchText.includes(normalized) ? 20 : 10
    if (item.kind === 'model' && year) {
      const terrain = terrainForSummit(item.summitId, year)
      const page = summitPageHref(item.summitId, year)
      if (terrain && page) return { ...item, score, viewer:terrain.viewer, href:page + '#model-3d', subtitle:terrain.caption }
    }
    if (item.kind !== 'film') return { ...item, score }
    // A place query may take the matching film straight to its verified chapter.
    const chapters = filmPlaces(item.film).filter(place => place.chapter && normalizeSearch(place.name).includes(normalized))
    const chapter = (chapters.find(place => normalizeSearch(place.name) === normalized) || chapters[0])?.chapter
    return { ...item, score, ...(chapter ? { href:`${item.film.youtubeUrl}&t=${chapter.seconds}s`, chapter } : {}) }
  }).sort((a,b) => b.score-a.score || a.title.localeCompare(b.title,'pl'))
}
