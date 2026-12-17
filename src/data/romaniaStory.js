import { romaniaPlaces } from './romaniaPlaces.js'

export const packing = {
  title: 'Przed wyjazdem',
  photos: [{
    src: '/assets/photos/romania-pakowanie.webp', full: '/assets/photos/romania-pakowanie.webp',
    width: 1182, height: 1200, alt: 'Rower, sakwy i wyposażenie przygotowane do wyprawy po Rumunii',
  }],
}

// Rows use the one-based order of the existing trip collection. Photos show
// the day around each stop, not the exact positions of the map markers.
const chapters = [
  {
    id: 'cluj-napoca', day: 6, cover: null, rows: [],
    text: 'Przed wyjazdem rozłożyłem na podłodze rower, sakwy i cały bagaż. Jak widać, zmieściłem się obok. Ruszyliśmy z Klużu.',
  },
  {
    id: 'rimetea', day: 6, cover: 3, rows: [[1, 2], [3, 4]],
    text: 'Po drodze do Rimetei przeprowadziliśmy rowery przez wiszący most. Pod samą wsią jechaliśmy już wzdłuż wapiennych skał.',
  },
  {
    id: 'alba-iulia', day: 7, cover: 6, rows: [[5, 6]],
    text: 'Między tymi zdjęciami minęły niecałe dwie godziny. Pierwsze zrobiłem z namiotu, drugie przy bramie twierdzy Alba Carolina.',
  },
  {
    id: 'transalpina', day: 8, cover: 11, rows: [[7, 8, 9], [10, 11, 12], [13, 14]],
    text: 'Rano jechaliśmy przez las. Wyżej na Transalpinie zostały już tylko łąki, skały i kolejne zakręty.',
  },
  {
    id: 'pestera-polovragi', day: 9, cover: 15, rows: [[15, 16]],
    text: 'Po Transalpinie zrobiliśmy postój przy wejściu do jaskini Polovragi.',
  },
  {
    id: 'curtea-de-arges', day: 10, cover: 19, rows: [[17, 18, 19]],
    text: 'Rano zajrzeliśmy do cerkwi, a później podjechaliśmy pod klasztor. Na ostatnim zdjęciu widać jego dwie skręcone wieże.',
  },
  {
    id: 'vidraru', day: 10, cover: 21, rows: [[20, 21]],
    text: '„Deschis”, czyli otwarte. Od znaku przy wjeździe na Transfăgărășan pojechaliśmy dalej na zaporę Vidraru.',
  },
  {
    id: 'transfagarasan', day: 11, cover: 25, rows: [[22, 23], [24, 25, 26]],
    text: 'Na górze zatrzymaliśmy się nad serpentynami. To właśnie stąd jest zdjęcie z rowerem i czerwonymi sakwami na początku tej relacji.',
  },
  {
    id: 'sibiu', day: 12, cover: 28, rows: [[27, 28], [29, 30]],
    text: 'W Sibiu zajrzeliśmy na rynek. Ostatnie zdjęcie z tego dnia zrobiłem już na polnej drodze.',
  },
]

export const romaniaAtlasHref = (id = 'romania') => `/mapa?atlas=${id}&warstwy=rowery`

export const romaniaStory = chapters.map((chapter, i) => ({
  ...chapter,
  title: romaniaPlaces.find(place => place.id === chapter.id).name,
  number: String(i + 1).padStart(2, '0'),
  date: `2024-07-${String(chapter.day).padStart(2, '0')}`,
  href: `#rumunia-${chapter.id}`,
}))
