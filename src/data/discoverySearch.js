import { photoGalleries } from './galleryData.js'
import { galleryHref } from './galleryNavigation.js'
import { photoViewId } from './photoView.js'
import { photoSettings, photoEdits } from './photoSettings.js'
import { photographyCollections, photographyCollectionHref } from './portfolioData.js'
import { wallpaperForPhoto } from './wallpapers.js'
import { photoContext } from './photoContext.js'
import { atlasContentNodes, atlasHref } from './atlasContent.js'
import { terrainForSummit } from './summitTerrains.js'
import { summitPageHref } from './summitPages.js'
import { alpsExhibition, alpsExhibitionHref } from './alpsExhibition.js'

const thumb = photo => photo.mobileSrc || photo.src

export const shortcuts = [
  { id:'portfolio', title:'Portfolio', subtitle:'Wybrane zdjęcia i kolekcje', href:'/fotografia', keywords:'fotografia zdjęcia' },
  { id:'exhibition', title:'Across the Alps', subtitle:'Wystawa 3D · pięć etapów', href:alpsExhibitionHref(), keywords:'wystawa fotografii wirtualny spacer alpy 2026' },
  { id:'before', title:'Przed i po obróbce', subtitle:'Zdjęcia z aparatu i z Lightrooma', href:'/fotografia#obrobka', keywords:'obróbka porównanie zdjęć zdjęcia kolory Lightroom suwak parametry aparatu EXIF' },
  { id:'wallpapers', title:'Tapety', subtitle:'Na telefon i komputer', href:'/fotografia#tapety', keywords:'tapeta pulpit pobierz zdjęcia tła' },
  { id:'stats', title:'Moje góry w liczbach', subtitle:'Szczyty, wejścia i trasy według lat', href:'/szczyty#liczby', keywords:'statystyki dystans przewyższenia podejścia rekordy GPX' },
  { id:'tracks', title:'Atlas tras', subtitle:'Mapa, lista i porównanie tras', href:'/trasy', keywords:'GPX profil porównaj trasy' },
  { id:'atlas-photos', title:'Zdjęcia na mapie', subtitle:'Atlas fotograficzny', href:'/mapa?warstwy=zdjecia', keywords:'fotografie mapa zdjęć' },
  { id:'saved', title:'Zapisane', subtitle:'Zdjęcia, trasy i własne zestawy', href:'/zapisane', keywords:'ulubione zakładki zestaw' },
  ...photographyCollections.map(collection => ({
    id:'collection-' + collection.id, title:collection.title, subtitle:'Portfolio · ' + collection.description,
    href:photographyCollectionHref(collection), image:thumb(collection.photos[0]), keywords:'kolekcja fotografii',
  })),
  ...alpsExhibition.map(wall => ({
    id:'exhibition-' + wall.id, title:wall.title + ' · wystawa', subtitle:'Across the Alps · ' + wall.stage.country,
    href:alpsExhibitionHref(wall.id), image:thumb(wall.pictures[1].photo), keywords:'alpy 2026 spacer',
  })),
]

export const searchModels = atlasContentNodes.flatMap(place => {
  const model = terrainForSummit(place.id)
  if (!model) return []
  const page = summitPageHref(place.id)
  return [{
    id: 'model:' + place.id, summitId:place.id, kind:'model', title: place.name + ' 3D',
    subtitle: model.area || 'Alpy · w planach', viewer: model.viewer,
    href: page ? page + '#model-3d' : atlasHref(place.id),
    keywords: 'modele model szczytów góry w 3D teren relief mapa trójwymiarowa ' + model.visits.map(v=>v.year).join(' '),
  }]
})

// The index is loaded with the search panel. Only published gallery images have
// stable, directly openable viewer URLs. A trip name alone is not photo evidence.
export const searchPhotos = photoGalleries.flatMap(gallery => gallery.photos.map((photo, i) => {
  const id = photoViewId(photo)
  const camera = photoSettings(photo)
  const edit = photoEdits.find(item => item.id === id)
  const wallpaper = wallpaperForPhoto(photo)
  const context = photoContext(photo)
  const caption = context?.label || gallery.title + ' · ' + gallery.year
  const actions = []
  if (camera?.comparison) actions.push({label:'Przed i po', href:camera.comparison})
  if (wallpaper) actions.push({label:'Tapeta',href:wallpaper.href})
  const keywords = [
    'zdjęcia zdjęcie fotografia fotografie', gallery.title, edit?.title,
    camera && 'parametry EXIF ' + camera.camera.replace('α','a') + ' ' + camera.lens,
    edit && 'przed i po obróbce obróbka Lightroom',
    wallpaper && 'tapety tapeta ' + wallpaper.theme[wallpaper.device].label + ' ' + wallpaper.device,
    gallery.id === 'hungaroring-2026' && 'formuła 1 F1 motorsport',
  ].filter(Boolean).join(' ')
  return {
    id:'photo:' + id, kind:'photo', title:photo.alt, subtitle:caption + ' · ' + (i + 1) + '/' + gallery.photos.length,
    image:thumb(photo), href:galleryHref(gallery) + '?zdjecie=' + encodeURIComponent(id), keywords, actions,
  }
}))
