const id = 'gerlach-zima-2026'
const frames = [
  'Sylwetka z plecakiem na tle pomarańczowego pasa nieba przed świtem',
  'Poranny postój na skałach ponad warstwą chmur',
  'Uśmiechnięty chłopak w pierwszych promieniach słońca',
  'Ścieżka w śniegu prowadząca w głąb doliny',
  'Podejście w głębokim śniegu pod rozświetloną granią Gerlacha',
  'Dwie osoby w kaskach pod ośnieżonymi turniami',
  'Wspinacz z czekanem na stromym śnieżnym zboczu',
  'Nawis śnieżny nad doliną w cieniu',
  'Szadź na skale i odległe grzbiety nad chmurami',
  'Profil chłopaka na tle ośnieżonych Tatr',
  'Przy krzyżu na Gerlachu z rozłożonymi rękami',
  'Panorama ośnieżonych grani ze szczytu Gerlacha',
  'Wspinacz w pomarańczowym kasku spoglądający w górę',
  'Zejście w rakach po skalnych stopniach z liną na plecaku',
  'Zbieg po stoku w obłoku śnieżnego pyłu',
  'Słońce nad morzem chmur i mgła przewalająca się przez zbocze',
  'Postać w kapturze na tle podświetlonej mgły',
  'Dwóch uczestników wyprawy w czerwonej i niebieskiej kurtce na zejściu',
  'Dwie postacie na śniegu w zacienionej dolinie',
  'Powrót ośnieżoną ścieżką między świerkami',
].map((alt, index) => {
  const base = `/assets/photos/galleries/${id}/gerlach-2026-${String(index + 1).padStart(2, '0')}`
  return {
    alt, width: 2560, height: 1440,
    src: `${base}-small.webp`, full: `${base}.webp`, mobileSrc: `${base}-480.webp`,
  }
})

const photos = [
  'Oświetlona stacja Vyšné Hágy przed świtem',
  'Sylwetka z plecakiem na tle pierwszego światła nad chmurami',
  'Trzy osoby idące po śladzie w głębokim śniegu',
  'Słońce nad chmurami i postać na skraju zbocza',
  'Dwie osoby pod ośnieżoną skalną ścianą',
  'Podejście w głębokim śniegu pod rozświetloną granią Gerlacha',
  'Wspinacz w pomarańczowym kasku i z czekanem na śnieżnym zboczu',
  'Przejście po klamrach między skałami',
  'Podejście w cieniu pod oświetloną ścianą żlebu',
  'Trzech wspinaczy odpoczywa na śniegu',
  'Szadź na skałach pod ciemnym niebem',
  'Dwóch wspinaczy w górnej części żlebu',
  'Przy krzyżu na Gerlachu z czekanem w dłoni',
  'Nasza czwórka przy krzyżu na Gerlachu na tle zaśnieżonych Tatr',
  'Ośnieżone granie widziane ze szczytu Gerlacha',
  'Zejście po stromym śniegu widziane z góry',
  'Morze chmur pomiędzy zboczami doliny',
  'Wspinacz z liną i czekanem schodzi wzdłuż skalnej ściany',
  'Dwie osoby schodzą śladem w stronę chmur',
  'Powrót przez zacienioną dolinę o zmierzchu',
  'Samotne drzewo na tle chmur ponad lasem',
].map((alt, index) => {
  const base = `/assets/photos/galleries/${id}/${id}-${String(index + 1).padStart(2, '0')}`
  const vertical = index === 4 || index === 11
  const group = index === 13
  return {
    alt, width: vertical ? 1333 : 2000, height: vertical ? 2000 : group ? 1125 : 1333,
    src: `${base}-small.webp`, full: `${base}.webp`, mobileSrc: `${base}-480.webp`,
    ...(group ? { credit: 'Zdjęcie udostępnił Marcin' } : {}),
  }
})

const cover = photos[5]
const trip = {
  id, title: 'Gerlach zimą', year: 2026, status: 'published',
  mapNodeId: 'gerlach', mapLabel: 'Gerlach', atlasNodeIds: ['europe', 'slovakia', 'tatry', 'gerlach'],
  relatedExpeditionIds: [id], films: [],
}
export const gerlach2026Gallery = {
  ...trip, photos, previewPhotoIndices: [3, 13, 17], sourceLabel: 'Sony A6700',
  coverImage: cover.src, coverAlt: cover.alt, coverWidth: cover.width, coverHeight: cover.height,
  frameGallery: { ...trip, mediaKind: 'video-frames', sourceLabel: 'Sony A6700', photos: frames },
}
