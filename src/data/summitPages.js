import { summits, summitYears, compareAscents, ascentFilms } from './summits.js'
import { expeditionPages } from './expeditionPages.js'
import { alpsStory } from './alpsStory.js'
import alpsPhotoStages from './alpsPhotoStages.json' with { type: 'json' }
import { alpsPhotoStory } from './storyPhotoGroups.js'
import { summitRoutes } from './relatedRoutes.js'
import { galleryHref, galleryLinkLabel } from './galleryNavigation.js'

// These pages collect existing ascent records; they do not add new ascents or
// infer summit dates from GPS recordings or trip photographs.
const yearDescriptions = {
  gerlach: {
    2024: 'We wrześniu 2024 wszedłem na Gerlach po raz pierwszy. Z tego dnia mam zapis trasy.',
    2025: 'Na pierwsze zimowe wejście w styczniu 2025 zabrałem pożyczoną kamerę GoPro.',
    2026: '27 grudnia 2026 wróciłem na Gerlach przez Dolinę Batyżowiecką. Tym razem nagrywałem aparatem Sony A6700.',
  },
  koscielec: {
    2024: 'Z sierpniowego wejścia na Kościelec w 2024 roku mam zapis trasy.',
    2026: 'W marcu 2026 wszedłem na Kościelec przez Żleb Zaruskiego.',
  },
  swinica: {
    2025: 'W lipcu 2025 wszedłem na Świnicę przez Zawrat. Dzień wcześniej byłem na Kasprowym Wierchu.',
    2026: 'W czerwcu 2026 wszedłem na Świnicę podczas przejścia Liptowskich Murów i Walentkowej Grani.',
  },
  'szpiglasowy-wierch': {
    2025: 'W sierpniu 2025 wybrałem się na Szpiglasowy Wierch. Z tego dnia mam zdjęcia i zapis trasy.',
    2026: 'W czerwcu 2026 przeszedłem ze Szpiglasowego Wierchu na Świnicę przez Liptowskie Mury i Walentkową Grań.',
  },
}
const descriptions = {
  gerlach: 'Pierwszy raz wszedłem na Gerlach we wrześniu 2024. Później wróciłem tu dwa razy zimą, w styczniu 2025 i w grudniu 2026.',
  'baranie-rogi': 'Baranie Rogi zimą w 2025 i latem w 2026 roku. Zdjęcia, filmy i trasy z obu wejść.',
  dufourspitze: 'Dufourspitze podczas Across the Alps 2026. Zdjęcia i trasa z trzech dni: podejścia, wejścia na szczyt i powrotu.',
  lomnica: 'Letnie wejście na Łomnicę podczas wyprawy na Durny Szczyt i Łomnicę w czerwcu 2025. Film, kadry z nagrań i trasa GPX.',
  wysoka: 'Letnie wejście na Wysoką z Gankiem i Rysami w 2026 roku oraz film z zimowego wejścia. Rok tego zimowego wejścia pozostaje nieustalony.',
  rysy: 'Rysy podczas wyprawy z Wysoką i Gankiem w sierpniu 2026. Zdjęcia z całej wyprawy i wspólny zapis GPX.',
  triglav: 'Od Triglavu w Słowenii zaczęliśmy Across the Alps. Po zejściu ruszyliśmy pod Grossglockner.',
  grossglockner: 'Po Triglavie pojechaliśmy na Grossglockner. Górną część trasy przeszliśmy we mgle.',
  krywan: 'Na Krywań wszedłem we wrześniu 2025. Z tego dnia wybrałem do galerii same krajobrazy.',
  koscielec: 'Na Kościelcu byłem w sierpniu 2024 i w marcu 2026. Zdjęcia i filmy są z zimowego wejścia przez Żleb Zaruskiego.',
  'zabi-kon': 'We wrześniu 2026 wszedłem na Żabiego Konia. Na zdjęciach widać, jak wąska jest ta grań.',
  grauspitz: 'Po Dufourspitze ruszyliśmy do Liechtensteinu. Vorder Grauspitz był naszym czwartym szczytem podczas Across the Alps.',
  zugspitze: 'Na Zugspitze zakończyliśmy Across the Alps. Ostatni odcinek szliśmy po skałach przy stalowych linach.',
  konczysta: 'W lutym 2026 na Kończystej fotografowałem oszronione skały i granie wystające z chmur.',
  swinica: 'W lipcu 2025 wszedłem na Świnicę przez Zawrat. W czerwcu 2026 wróciłem na nią od strony Walentkowej Grani.',
  'szpiglasowy-wierch': 'Na Szpiglasowym Wierchu byłem w sierpniu 2025 i w czerwcu 2026. Za drugim razem tego samego dnia wszedłem też na Świnicę.',
}
const tripById = new Map(expeditionPages.map(trip => [trip.id, trip]))
const dufour = alpsStory.find(chapter => chapter.id === 'dufourspitze')
const tripCover = (trip, id) => id === 'dufourspitze'
  ? dufour.days[1].photos[2]
  : trip.gallery.photos.find(photo => photo.src === trip.gallery.coverImage) || trip.gallery.photos[0]

export const summitPages = Object.entries(descriptions).map(([id, description]) => {
  const summit = summits.find(peak => peak.id === id)
  // Prefer a gallery dedicated to this summit over one shared by a longer traverse.
  const coverAscent = summit.ascents.find(ascent => ascent.tripTitle === summit.name) ?? summit.ascents.find(ascent => ascent.tripId)
  const trip = tripById.get(coverAscent.tripId)
  const chapter = alpsStory.find(chapter => chapter.id === id)
  const photoStages = chapter ? alpsPhotoStages.filter(stage => stage.routeId === id) : []
  const stageGalleryHref = photoStage => `/galerie/${trip.gallery.id}?etap=${photoStage.id}`
  // Multi-day stages reuse the fuller photo story, including its dates and assets.
  // A published episode is optional and never controls access to these materials.
  const days = chapter?.days ? photoStages.map((photoStage, index) => ({
    ...alpsPhotoStory[photoStage.id],
    title: chapter.days[index].title,
    description: chapter.days[index].description,
    galleryHref: stageGalleryHref(photoStage),
  })) : []
  const stage = photoStages.length > 0 ? {
    country: chapter.country,
    number: chapter.number,
    episode: chapter.episode,
    routeId: id,
    galleryHref: days.length ? `/szczyty/${id}#materialy` : stageGalleryHref(photoStages[0]),
    days,
    stats: { distance: chapter.distance, ascent: chapter.ascent, movingTime: chapter.movingTime, note: chapter.statsNote },
    gallery: {
      ...trip.gallery,
      title: chapter.title,
      photos: days.length ? days.flatMap(day => day.photos) : photoStages.flatMap(photoStage => photoStage.photos.map(number => trip.gallery.photos[number - 1])),
    },
  } : null
  // Use the walkers on the ridge for Grauspitz without changing gallery order.
  const stageCover = stage?.gallery.photos[id === 'grauspitz' ? 1 : 0]
  return {
    id, path: `/szczyty/${id}`, summit,
    title: `${summit.name} — wejścia i materiały | Cinek Zielu`, description,
    stage,
    cover: id === 'dufourspitze' ? tripCover(trip, id) : stageCover ?? tripCover(trip, id),
    coverTripId: trip.id,
    coverMediaKind: trip.gallery.mediaKind,
    coverLabel: stage || id === 'dufourspitze' ? `${summit.name} · etap Across the Alps 2026` : `${trip.title} · ${trip.year}`,
    coverHref: stage?.galleryHref ?? galleryHref(trip.gallery),
  }
})

export const findSummitPage = id => summitPages.find(page => page.id === id)
const validYear = year => year === 'undated' ? 'unknown' : [...summitYears, 'unknown'].includes(year) ? year : 'all'
export const readSummitPageYear = search => validYear(new URLSearchParams(search).get('rok'))
export const summitPageHref = (id, year = 'all') => {
  const page = findSummitPage(id)
  if (!page) return null
  const selected = validYear(year)
  return page.path + (selected === 'all' ? '' : `?rok=${selected}`)
}
export const summitPageMapHref = (id, year = 'all') => {
  const selected = validYear(year)
  const params = new URLSearchParams({ atlas: id })
  if (selected !== 'all') params.set('rok', selected === 'unknown' ? 'undated' : selected)
  return `/mapa?${params}`
}
export const summitPageListHref = (id, year = 'all') => {
  const selected = validYear(year)
  const hasRow = findSummitPage(id)?.summit.ascents.some(ascent => selected === 'all' || (ascent.year || 'unknown') === selected)
  return `/szczyty${selected === 'all' ? '' : `?rok=${selected}`}${hasRow ? `#szczyt-${id}` : ''}`
}

export function getSummitPageContent(id, year = 'all') {
  const page = findSummitPage(id)
  if (!page) return null
  const selected = validYear(year)
  const ascents = page.summit.ascents.filter(ascent => selected === 'all' || (ascent.year || 'unknown') === selected).sort(compareAscents)
  const trips = [...new Set(ascents.map(ascent => ascent.tripId).filter(Boolean))].map(tripId => {
    const trip = tripById.get(tripId)
    let scope = `Zdjęcia z całej wyprawy: ${trip.title}.`
    if (id === 'dufourspitze') scope = 'Zdjęcia etapu Dufourspitze; pełna galeria i zwiastun obejmują całą wyprawę Across the Alps.'
    else if (page.stage) scope = `Zdjęcia z etapu ${page.summit.name} w ramach Across the Alps.`
    else if (tripId === 'liptowskie-mury-2026') scope = 'Zdjęcia z całego przejścia od Szpiglasowego Wierchu po Świnicę.'
    else if (tripId === 'swinica-2025') scope = 'Zdjęcia z lipcowego wyjazdu na Kasprowy Wierch i Świnicę.'
    else if (tripId === 'szpiglasowy-wierch-2025') scope = 'Tatrzańskie stawy i panorama ze Szpiglasowego Wierchu.'
    else if (id === 'konczysta') scope = 'Podejście po śniegu i przejście granią we mgle.'
    else if (trip.gallery.mediaKind === 'video-frames') scope = trip.gallery.sourceLabel
      ? `Kadry z nagrań · ${trip.gallery.sourceLabel}`
      : 'Kadry z nagrań wyprawy.'
    else if (id === 'baranie-rogi') scope = 'Fotografie z całej wyprawy, obejmującej także Lodowy Szczyt.'
    else if (id === 'krywan') scope = 'Skaliste granie, doliny i niskie słońce między drzewami.'
    else if (id === 'koscielec') scope = 'Podejście po śniegu, wspinaczka w żlebie i powrót w stronę lasu.'
    else if (id === 'zabi-kon') scope = 'Od porannego światła nad doliną po zdjęcie przy skrzynce na szczycie.'
    return {
      ...trip,
      photo: page.stage ? page.cover : tripCover(trip, id),
      href: id === 'dufourspitze' ? '/wyprawy/alpy-2026#alpy-dufourspitze' : page.stage?.galleryHref ?? galleryHref(trip.gallery),
      linkLabel: id === 'dufourspitze' ? 'Zdjęcia i opis etapu' : page.stage ? 'Galeria etapu' : galleryLinkLabel(trip.gallery),
      scope,
    }
  })
  const films = [...new Map(ascents.flatMap(ascentFilms).map(film => [film.youtubeId, film])).values()]
    .filter(film => !page.stage?.episode || film.youtubeId === page.stage.episode.youtubeId)
  const routes = summitRoutes(id, { year: selected })
  const years = [...new Set([...page.summit.ascents.map(ascent => ascent.year || 'unknown'), ...summitRoutes(id).map(route => route.sortDate.slice(0, 4))])].sort().reverse()
  const description = yearDescriptions[id]?.[selected] ?? page.description
  return { ...page, stage: trips.length ? page.stage : null, description, year: selected, ascents, trips, films, routes, years }
}
