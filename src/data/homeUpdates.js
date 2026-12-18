import { alpsEpisodes } from './alpsEpisodes.js'
import { photoGalleries } from './galleryData.js'
import { portfolioPhotos } from './portfolioData.js'
import { alpsExhibition, alpsExhibitionHref } from './alpsExhibition.js'
import { editHref } from './photoSettings.js'
import { wallpaperSets } from './wallpapers.js'

const hungaroring = photoGalleries.find(gallery => gallery.id === 'hungaroring-2026')

// Dates describe film publication on YouTube or photo updates on the site, not the trip date.
// Keep this a short editorial selection of material updates; copy fixes are omitted.
const previewId = 'hungaroring-29'
export const comparisonPreview = {
  label: 'Hungaroring',
  title: 'Przed i po obróbce',
  photoId: previewId,
  href: editHref(previewId),
}

export const homeUpdates = [
  {
    id: 'alps-exhibition',
    publishedAt: '2026-12-18',
    kind: 'photography',
    label: 'Wystawa fotografii',
    title: 'Across the Alps',
    description: '14 zdjęć z pięciu etapów, od Triglavu po Zugspitze.',
    href: alpsExhibitionHref(),
    photo: alpsExhibition[0].pictures[1].photo,
  },
  {
    id: 'wallpapers',
    publishedAt: '2026-12-18',
    kind: 'photography',
    label: 'Do pobrania',
    title: 'Tapety',
    description: 'Pięć zdjęć na telefon i pięć na komputer.',
    href: '/fotografia#tapety',
    photo: wallpaperSets[0].komputer.photo,
  },
  {
    id: 'grossglockner-episode-two',
    publishedAt: alpsEpisodes.grossglockner.publishedAt,
    kind: 'film',
    label: 'Nowy film',
    title: 'Grossglockner — odcinek 2',
    description: `Across the Alps · ${alpsEpisodes.grossglockner.duration}`,
    href: alpsEpisodes.grossglockner.youtubeUrl,
    action: 'Obejrzyj odcinek',
    thumbnail: alpsEpisodes.grossglockner.thumbnail,
  },
  {
    id: 'triglav-episode-one',
    publishedAt: alpsEpisodes.triglav.publishedAt,
    kind: 'film',
    label: 'Nowy film',
    title: 'Triglav — odcinek 1',
    description: `Across the Alps · ${alpsEpisodes.triglav.duration}`,
    href: alpsEpisodes.triglav.youtubeUrl,
    action: 'Obejrzyj odcinek',
    thumbnail: alpsEpisodes.triglav.thumbnail,
  },
  {
    id: 'hungaroring-edited-photos',
    publishedAt: '2026-11-02',
    kind: 'gallery',
    label: 'Nowe fotografie',
    title: 'Hungaroring 2026',
    description: '16 obrobionych fotografii dodanych do galerii.',
    href: '/galerie/hungaroring-2026',
    action: 'Zobacz galerię',
    photo: hungaroring.photos.find(photo => photo.src === hungaroring.coverImage),
    photoPosition: '50% 70%',
  },
  {
    id: 'portfolio-november',
    publishedAt: '2026-11-02',
    kind: 'photography',
    label: 'Uzupełnione portfolio',
    title: 'Fotografia',
    description: 'Nowe fotografie z Alp, Sycylii i Hungaroringu.',
    href: '/fotografia',
    action: 'Zobacz portfolio',
    photo: portfolioPhotos.find(photo => photo.sourceHref === '/galerie/katania-2026'),
  },
].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3)
