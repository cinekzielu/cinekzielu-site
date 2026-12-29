// The same entry opens from a summit, the atlas and a matching GPX profile.
// A year filter must never silently open another ascent.
const models = {
  dufourspitze: {
    area: 'Monte Rosa · Dzień 2',
    description: 'Odtwórz nasz ślad GPS z okolic Monte Rosa Hütte na szczyt. Zobacz, jak ten sam fragment Alp wyglądał na mapie z 1900 roku.',
    poster: 'D', credit: '© swisstopo',
    visits: [{ year: '2026', route: 'dufourspitze', day: '2', caption: 'Dufourspitze · podejście drugiego dnia' }],
  },
  matterhorn: { visits: [] },
  triglav: {
    area: 'Alpy Julijskie · Słowenia',
    description: 'Pierwszy szczyt Across the Alps. Zobacz, którędy weszliśmy z doliny na Triglav.',
    visits: [{ year: '2026', route: 'triglav', caption: 'Triglav · podejście na szczyt' }],
  },
  grossglockner: {
    area: 'Wysokie Taury · Austria',
    description: 'Górną część trasy przeszliśmy we mgle. Na modelu widać całe podejście na Grossglockner.',
    visits: [{ year: '2026', route: 'grossglockner', caption: 'Grossglockner · podejście na szczyt' }],
  },
  gerlach: {
    area: 'Tatry Wysokie · Słowacja',
    description: 'Porównaj trzy podejścia na Gerlach. W modelu możesz przełączać się między wrześniem 2024, styczniem 2025 i grudniem 2026.',
    visits: [
      { year: '2026', route: 'gerlach-zima-2026', caption: 'Gerlach · grudzień 2026' },
      { year: '2025', route: 'gerlach-zima-2025', caption: 'Gerlach · zima 2025' },
      { year: '2024', route: 'gerlach-2024', caption: 'Gerlach · wrzesień 2024' },
    ],
  },
  rysy: {
    area: 'Tatry Wysokie · Polska i Słowacja',
    description: 'Z całego przejścia wybrałem odcinek od Ganku przez Wysoką na graniczny wierzchołek Rysów.',
    visits: [{ year: '2026', route: 'ganek-wysoka-rysy', caption: 'Odcinek od Ganku przez Wysoką na Rysy' }],
  },
}

export function terrainForSummit(id, year = 'all') {
  if (!Object.hasOwn(models, id)) return null
  const model = models[id]
  const visit = model.visits.find(item => year === 'all' || item.year === String(year))
  if (!visit && (id !== 'matterhorn' || year !== 'all')) return null
  const slug = id === 'gerlach' ? visit.route : id
  return {
    ...model,
    poster: '/alpy-3d/' + (id === 'gerlach' && slug !== 'gerlach-zima-2025' ? slug : model.poster || id) + '.jpg',
    credit: model.credit || 'Copernicus DEM · Sentinel-2',
    viewer: '/alpy-3d/index.html#' + slug,
    caption: visit?.caption,
  }
}

export function terrainForRoute(id, day) {
  for (const [summit, model] of Object.entries(models)) {
    const visit = model.visits.find(item => item.route === id)
    if (!visit) continue
    if (day && day !== 'all' && visit.day !== String(day)) return null
    return terrainForSummit(summit, visit.year)
  }
  return null
}
