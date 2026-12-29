import React from 'react'
import { DestinationsIndex, CountryDestination } from './components/Destinations'
import { destinations } from './data/destinations'
import { restoreBrowsePosition } from './browseMemory'
import { SavedProvider } from './components/SavedItems'
import { SavedPage } from './components/SavedPage'
import { PageLocationProvider } from './PageLocation'
import { ClientContent } from './components/ClientContent'
import { MapPageOverview } from './components/AtlasOverview'
import { HomeAtlas } from './components/HomeAtlas'
import { Mountain, Play } from 'lucide-react'
import './styles.css'
import './homepage.css'
import { HeroLogo } from './components/HeroLogo'
import './headingTypography.css'
import './captionTypography.css'
import { SiteHeader } from './components/SiteHeader'
import { AlpsHomeFeature } from './components/AlpsHomeFeature'
import { HomeUpdates } from './components/HomeUpdates'
import { contentData } from './data/contentData'
import { filmsData } from './data/filmsData'
import { FilmIndex } from './components/Films'
import { SiteToolsProvider, FilmLink } from './components/SiteTools'
import { PhotographyPage, PhotographyPreview } from './components/Photography'
import { AlpsExhibitionPage } from './components/AlpsExhibitionPage'
import { AboutPage } from './components/About'
import { TatryDestination } from './components/TatryDestination'
import { AlpsDestination } from './components/AlpsDestination'
import { Alps2027Partnership } from './components/Alps2027Partnership'
import { FooterSupport } from './components/FooterSupport'
import { RouteCatalog } from './components/RouteCatalog'
import { SeasonsIndex, SeasonPage } from './components/Seasons'
import { SummitsPage } from './components/Summits'
import { SummitDetail } from './components/SummitDetail'
import { summitPages } from './data/summitPages'
import { getAtlasMaterials } from './data/atlasContent'
import { NotFound } from './components/NotFound'
import { expeditionCount, galleryCollectionCount } from './data/galleryNavigation'
import { GalleryCards, GalleryIndex, GalleryPage } from './components/Galleries'
import { ExpeditionIndex, ExpeditionPage, ExpeditionList } from './components/Expeditions'
import { expeditionPages, findExpeditionPage } from './data/expeditionPages'
import iconMap from './assets/icons/icon-map.svg'
import iconFilm from './assets/icons/icon-film.svg'
import iconLocationMark from './assets/icons/icon-location-mark.svg'
import './collectionRhythm.css'

const MapPage = React.lazy(() => import('./components/MapPage').then(module => ({ default: module.MapPage })))

const socials = {
  youtube: 'https://www.youtube.com/@cinek_zielu',
  instagram: 'https://www.instagram.com/cinek_zielu/',
  tiktok: 'https://www.tiktok.com/@cinek_zielu',
}

const img = (name) => `/images/${name}`

function CzIcon({ src, className = '' }) {
  return <img src={src} alt="" className={`cz-icon ${className}`.trim()} aria-hidden="true" />
}

const formatFilmCategory = (category = '') => category.replace(/[-_]/g, ' ').toUpperCase()

const formatFilmStatus = (status = '') => status.replace(/[-_]/g, ' ').toUpperCase()

const featuredFilms = filmsData
  .filter((film) => film.homepageFeatured || film.featured)
  .sort((a, b) => a.homepageOrder - b.homepageOrder)
  .slice(0, 3)

const homepageFilms = (featuredFilms.length ? featuredFilms : filmsData.slice(0, 3)).map((film) => {
  const ctaUrl = film.status === 'published' ? film.youtubeUrl?.trim() || null : null
  return {
    ...film,
    typeLabel: formatFilmCategory(film.category),
    statusLabel: ctaUrl ? 'Opublikowane' : 'Wkrótce',
    timelineLabel: film.year ? `Publikacja ${film.year}` : '',
    ctaUrl,
  }
})

const filmFallbackLabel = 'FILM'
const homepageFeaturedExpeditions = [
  { id: 'tatry', name: 'Tatry', location: 'Polska i Słowacja', continent: 'EUROPA', code: 'ATLS-TAT-001', description: 'Granie, zimowe wejścia i filmy ze szczytów.', tags: ['Tatry', 'granie', 'zima'] },
  { id: 'morocco', name: 'Maroko / Toubkal', location: 'Maroko', continent: 'AFRYKA', code: 'ATLS-MAR-002', description: 'Podróż po Maroku i wejście na Toubkal.', tags: ['Atlas Wysoki', 'podróż', 'film'] },
  { id: 'switzerland', name: 'Szwajcaria', location: 'Szwajcaria', continent: 'EUROPA', code: 'ATLS-CHE-003', description: 'Alpejskie jeziora, grzbiety i lodowce.', tags: ['Alpy', 'fotografia', 'filmy'] },
].map(direction => {
  const materials = getAtlasMaterials(direction.id)
  return { id: direction.id, featuredMapNodeId: direction.id, featuredDirectionTitle: direction.name,
    featuredDirectionLocation: direction.location, featuredDirectionDescription: direction.description, featuredDirectionTags: direction.tags,
    directionMeta: `${direction.continent} / ${direction.location}`, atlasCode: direction.code, routeAccent: 'rgba(221, 169, 92, 0.72)',
    statusLabel: `${materials.films.length} ${materials.films.length === 2 ? 'filmy' : 'filmów'}`,
    timelineLabel: materials.galleries.length ? expeditionCount(materials.galleries.length) : 'YouTube',
    elevationLabel: materials.photoCount ? galleryCollectionCount(materials.galleries) : '',
  }
})

const parseExpeditionSlugFromPath = (pathname) => {
  const match = pathname.match(/^\/wyprawy\/([^/]+)\/?$/)
  if (!match) return null
  try { return decodeURIComponent(match[1]) } catch { return null }
}

function App() {
  const [activeExpeditionSlug, setActiveExpeditionSlug] = React.useState(null)
  const [isExpeditionNotFound, setIsExpeditionNotFound] = React.useState(false)
  const activeExpedition = React.useMemo(
    () => contentData.expeditionsBySlug[activeExpeditionSlug] ?? null,
    [activeExpeditionSlug]
  )
  const activeExpeditionCollection = React.useMemo(() => {
    if (!activeExpedition?.galleryCollectionSlug) return null
    return contentData.galleriesBySlug[activeExpedition.galleryCollectionSlug] ?? null
  }, [activeExpedition])
  const randomRelatedExpedition = React.useMemo(() => {
    if (!activeExpedition) return null

    const candidates = contentData.expeditions.filter((expedition) => expedition.slug !== activeExpedition.slug)
    if (!candidates.length) return null

    const randomIndex = Math.floor(Math.random() * candidates.length)
    return candidates[randomIndex] ?? null
  }, [activeExpedition])

    React.useEffect(() => {
    const elements = document.querySelectorAll('.reveal')

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('isVisible')
            observer.unobserve(entry.target)
          }
        })
      },
      {
        threshold: 0,
        rootMargin: '120px 0px',
      }
    )

    elements.forEach((element) => observer.observe(element))

    return () => {
      elements.forEach((element) => observer.unobserve(element))
    }
  }, [])

  React.useEffect(() => {
    const syncExpeditionFromUrl = () => {
      const slugFromPath = parseExpeditionSlugFromPath(window.location.pathname)

      if (!slugFromPath) {
        setActiveExpeditionSlug(null)
        setIsExpeditionNotFound(false)
        return
      }

      const matchedExpedition = contentData.expeditionsBySlug[slugFromPath]
      if (matchedExpedition) {
        setActiveExpeditionSlug(matchedExpedition.slug)
        setIsExpeditionNotFound(false)
        return
      }

      setActiveExpeditionSlug(null)
      setIsExpeditionNotFound(true)
    }

    syncExpeditionFromUrl()
    window.addEventListener('popstate', syncExpeditionFromUrl)

    return () => window.removeEventListener('popstate', syncExpeditionFromUrl)
  }, [])

  React.useEffect(() => {
    if (!activeExpeditionSlug && !isExpeditionNotFound) return

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const detailEl = document.getElementById('expedition-detail')
        if (detailEl) {
          detailEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
          return
        }
        document.getElementById('expeditions')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    })
  }, [activeExpeditionSlug, isExpeditionNotFound])

  const openExpedition = (slug) => {
    const nextUrl = `/wyprawy/${slug}`
    if (window.location.pathname !== nextUrl) {
      window.history.pushState({}, '', nextUrl)
    }
    setActiveExpeditionSlug(slug)
    setIsExpeditionNotFound(false)
  }

  const goBackToExpeditions = () => {
    window.history.pushState({}, '', '/#expeditions')
    setActiveExpeditionSlug(null)
    setIsExpeditionNotFound(false)

    window.requestAnimationFrame(() => {
      document.getElementById('expeditions')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return (
    <main className="homepage">
      <a className="cz-skip-link" href="#home-content">Przejdź do treści</a>
      <section className="cz-home-hero">
        <div className="cz-gallery-wrap cz-home-header"><SiteHeader /></div>

        <div className="cz-home-intro container" id="home-content" tabIndex={-1}>
          <div className="cz-home-copy">
            <HeroLogo />
            <div className="cz-home-kicker">Marcin Zieliński / Cinek Zielu</div>
            <h1>Moje wyprawy,<br /> zdjęcia i filmy.</h1>
            <p>
              Najwięcej jest tu Tatr,<br />
              Ale ciągnie mnie również do Alp.<br />
              A kiedy góry mi się znudzą,<br />
              To pora na inne podróże.
            </p>
            <div className="cz-home-actions">
              <a className="cz-home-action is-primary" href="#films">
                <Play size={16} aria-hidden="true" /> Obejrzyj filmy
              </a>
              <a className="cz-home-action" href="/fotografia">
                Zobacz fotografie
              </a>
              <a className="cz-home-youtube" href={socials.youtube} target="_blank" rel="noreferrer">
                YouTube <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <figure className="cz-home-portrait">
            <img src="/images/optimized/hero-720.webp" srcSet="/images/optimized/hero-720.webp 720w, /images/optimized/hero-1280.webp 1280w" sizes="(max-width:600px) calc(100vw - 28px), (max-width:760px) min(520px, calc(100vw - 40px)), (max-width:1200px) 44vw, 520px" width="1760" height="2048" fetchPriority="high" decoding="async" alt="Marcin Zieliński na górskim szczycie" />
            <figcaption><span>Marcin Zieliński</span><a href="/o-mnie">O mnie <span aria-hidden="true">↗</span></a></figcaption>
          </figure>
        </div>
      </section>

      <HomeUpdates />

      <section id="map" className="section sectionDarker reveal"><div className="container"><SectionHeader icon={iconMap} label="MAPA WYPRAW" title="Mapa wypraw" text="Wybierz miejsce, aby zobaczyć zdjęcia i filmy z wypraw." /><HomeAtlas /></div></section>

      <div className="container"><a className="cz-gallery-text-link" href="/szczyty">Moje szczyty →</a></div>
      <AlpsHomeFeature />

      <section id="films" className="section sectionDark reveal">
        <div className="container">
          <SectionHeader
            icon={iconFilm}
            label="WYBRANE FILMY"
            title="Wybrane filmy"
            text="Na początek trzy filmy z moich wyjazdów. Pozostałe znajdziesz w zakładce Filmy."
          />
          <div className="filmGrid">
            {homepageFilms.map((film) => (
              <article className="filmCard" key={film.id}>
                <FilmLink className="filmImageWrap" href={film.ctaUrl || undefined} tabIndex={-1} aria-hidden="true">
                  {film.thumbnail ? (
                    <img
                      src={film.thumbnail}
                      srcSet={film.homepageThumbnail ? `${film.homepageThumbnail.replace('-960.webp', '-640.webp')} 640w, ${film.homepageThumbnail} 960w` : undefined}
                      sizes="(max-width:900px) calc(100vw - 40px), (max-width:1400px) 31vw, 400px"
                      width="960"
                      height="540"
                      decoding="async"
                      alt={`Miniatura filmu ${film.title}`}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none'
                        event.currentTarget.parentElement?.classList.add('filmImageWrapFallback')
                      }}
                    />
                  ) : null}
                  <div className="filmImageFallback" aria-hidden="true">
                    <span>{filmFallbackLabel}</span>
                  </div>
                  <div className="filmImageBadges">
                    <span className="filmImageBadge filmImageBadgeType">{film.typeLabel}</span>
                    {film.ctaUrl ? (
                      <span className="filmImageBadge filmImageBadgeYoutube"><Play size={13} /> YouTube</span>
                    ) : (
                      <span className="filmImageBadge filmImageBadgeSoon">Wkrótce</span>
                    )}
                  </div>
                  {film.duration ? <span className="filmDuration">{film.duration}</span> : null}
                </FilmLink>
                <div className="filmMetaRow">
                  <span className={`cardType${film.ctaUrl ? '' : ' contentStatus'}`}>{film.statusLabel}</span>
                  <span className="filmHelperLabel">{film.timelineLabel}</span>
                </div>
                <h3>{film.title}</h3>
                <div className="filmLocation">{film.location}</div>
                <p>{film.shortDescription}</p>
                {film.tags?.length ? (
                  <div className="filmTags">
                    {film.tags.slice(0, 3).map((tag) => (
                      <span key={`${film.id}-${tag}`}>{tag}</span>
                    ))}
                  </div>
                ) : null}
                {film.ctaUrl ? (
                  <FilmLink className="smallButton filmCta" href={film.ctaUrl} target="_blank" rel="noreferrer">
                    <Play size={14} /> Obejrzyj film
                  </FilmLink>
                ) : (
                  <div className="filmStatusSoon">Wkrótce</div>
                )}
              </article>
            ))}
          </div>
          <a className="cz-gallery-text-link" href="/filmy">Biblioteka filmów →</a>
        </div>
      </section>

      <section id="featured-expeditions" className="section sectionDarker reveal">
        <div className="container">
          <SectionHeader
            icon={iconLocationMark}
            label="WYBRANE KIERUNKI"
            title="Tatry, Maroko i Szwajcaria"
            text="Wybierz kierunek i zobacz zdjęcia, filmy oraz wyprawy."
          />
          <div className="featuredExpeditionsGrid">
            {homepageFeaturedExpeditions.map((expedition) => (
              <article className="featuredExpeditionCard" key={expedition.id} style={{ '--route-accent': expedition.routeAccent }}>
                <div className="featuredExpeditionTopLine">
                  <span className="featuredExpeditionDirection">{expedition.directionMeta}</span>
                  <span className="featuredExpeditionCode">{expedition.atlasCode}</span>
                </div>
                <div className="featuredExpeditionRoute" aria-hidden="true">
                  <span className="featuredExpeditionRouteDot" />
                  <span className="featuredExpeditionRouteTrail" />
                  <Mountain size={14} />
                </div>
                <div className="featuredExpeditionMetaRow">
                  <div className="cardType">{expedition.statusLabel}</div>
                  <span className="filmHelperLabel">{expedition.timelineLabel}</span>
                </div>
                <h3>{expedition.featuredDirectionTitle}</h3>
                <div className="featuredExpeditionLocation"><CzIcon src={iconLocationMark} /> {expedition.featuredDirectionLocation}</div>
                <p>{expedition.featuredDirectionDescription}</p>
                <div className="featuredExpeditionExtraMeta">{expedition.elevationLabel}</div>
                {expedition.featuredDirectionTags?.length ? (
                  <div className="filmTags featuredExpeditionTags">
                    {expedition.featuredDirectionTags.slice(0, 3).map((tag) => (
                      <span key={`${expedition.id}-${tag}`}>{tag}</span>
                    ))}
                  </div>
                ) : null}
                <a className="smallButton featuredExpeditionCta" href={`/mapa?atlas=${expedition.featuredMapNodeId || expedition.mapNodeId || 'world'}`}>
                  Zobacz na mapie
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="expeditions" className="section sectionDark reveal">
        <div className="container">
          <SectionHeader
            icon={iconLocationMark}
            label="WYPRAWY"
            title="Wyprawy"
            text="Moje ostatnie wyjazdy."
          />
          {activeExpedition || isExpeditionNotFound ? (
            activeExpedition ? (
              <article id="expedition-detail" className="expeditionDetail">
              <div className="expeditionCinematicHero reveal">
                <img src={activeExpedition.heroImage} alt={activeExpedition.title} className="expeditionCinematicHeroImage" />
                <div className="expeditionCinematicHeroOverlay" />
                <div className="expeditionCinematicHeroContent">
                  <p className="galleryBreadcrumb">Historie z wypraw / {activeExpedition.title}</p>
                  <div className="cardType">{activeExpedition.type}</div>
                  <h3>{activeExpedition.title}</h3>
                  <p className="expeditionHeroSubtitle">{activeExpedition.subtitle}</p>
                  <div className="expeditionHeroMeta">
                    <span>{activeExpedition.location}</span>
                    <span>{activeExpedition.season}</span>
                    <span>{activeExpedition.mood}</span>
                  </div>
                  <div className="expeditionTags">
                    {activeExpedition.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <div className="expeditionHeroActions">
                    {activeExpedition.filmUrl && (
                      <a className="smallButton expeditionWatchButton" href={activeExpedition.filmUrl} target="_blank" rel="noreferrer">
                        <Play size={14} /> Obejrzyj film
                      </a>
                    )}
                    <button className="smallButton" type="button" onClick={goBackToExpeditions}>
                      Wróć do wypraw
                    </button>
                  </div>
                </div>
              </div>

              <div className="expeditionStatsBar reveal">
                <div><span>Wysokość</span><strong>{activeExpedition.stats.height}</strong></div>
                <div><span>Region</span><strong>{activeExpedition.stats.region}</strong></div>
                <div><span>Format filmu</span><strong>{activeExpedition.stats.filmFormat}</strong></div>
                <div><span>Sezon</span><strong>{activeExpedition.season}</strong></div>
                <div><span>Klimat</span><strong>{activeExpedition.mood}</strong></div>
              </div>

              <div className="expeditionStory reveal">
                <div className="expeditionStoryInner">
                  <p className="storyLabel">Historia wyprawy</p>
                  <p>{activeExpedition.longDescription}</p>
                </div>
              </div>


              {activeExpeditionCollection && <div className="expeditionPlaceholder reveal">
                <p className="storyLabel">Galeria wyprawy</p>
                <GalleryCards galleries={[activeExpeditionCollection]} />
              </div>}

              {randomRelatedExpedition && (
                <div className="expeditionNextStory reveal">
                  <div className="expeditionNextStoryHeader">
                    <p className="storyLabel">Zobacz też</p>
                    <p className="expeditionNextStoryHint">Zobacz też inną wyprawę.</p>
                  </div>
                  <article className="expeditionCard expeditionNextStoryCard">
                    <div className="expeditionImageWrap">
                      <img src={randomRelatedExpedition.heroImage} alt={randomRelatedExpedition.title} />
                    </div>
                    <div className="expeditionBody">
                      <div className="cardType">Inna wyprawa</div>
                      <h3>{randomRelatedExpedition.title}</h3>
                      <p className="expeditionLocation">{randomRelatedExpedition.location}</p>
                      <p>{randomRelatedExpedition.shortDescription}</p>
                      <button className="smallButton" type="button" onClick={() => openExpedition(randomRelatedExpedition.slug)}>
                        Zobacz wyprawę
                      </button>
                    </div>
                  </article>
                </div>
              )}
            </article>
            ) : (
              <article id="expedition-detail" className="expeditionDetail">
                <div className="expeditionDetailTop">
                  <p className="galleryBreadcrumb">Historie z wypraw / Nie znaleziono</p>
                  <button className="smallButton" type="button" onClick={goBackToExpeditions}>
                    Wróć do wypraw
                  </button>
                </div>
                <div className="expeditionDetailBody">
                  <div>
                    <div className="cardType">Spokojnie</div>
                    <h3>Nie znaleziono tej wyprawy</h3>
                    <p>Nie ma wyprawy pod tym adresem. Wróć do listy wyjazdów.</p>
                  </div>
                </div>
              </article>
            )
          ) : (
            <>
              <ExpeditionList expeditions={expeditionPages.slice(0, 3)} compact />
              <a className="cz-gallery-text-link" href="/wyprawy">Wszystkie wyprawy →</a>
            </>
          )}
        </div>
      </section>

      <PhotographyPreview />

      <footer id="footer" className="footerSignature">
        <div className="footerSeparator" aria-hidden="true" />
        <div className="container footerInner">
          <div className="footerBrand">
            <p className="footerEyebrow">Cinek Zielu</p>
            <p className="footerTagline">Zdjęcia, filmy i trasy z moich wyjazdów.</p>
          </div>

          <div className="footerLinksWrap">
            <div className="footerLinks">
              <a href={socials.instagram} target="_blank" rel="noreferrer">Instagram</a>
              <a href={socials.youtube} target="_blank" rel="noreferrer">YouTube</a>
              <a href={socials.tiktok} target="_blank" rel="noreferrer">TikTok</a>
              <FooterSupport />
            </div>
            <a className="footerAnchor" href="/wyprawy/alpy-2027">Alpy 2027 · Współpraca</a>
            <a className="footerAnchor" href="/o-mnie#kontakt">O mnie i kontakt</a>
            <p className="footerCopyright">© 2026 Cinek Zielu</p>
          </div>
        </div>
      </footer>
    </main>
  )
}


function SectionHeader({ icon, label, title, text }) {
  return (
    <header className="sectionHeader">
      <div className="sectionHeaderLabel">
        {icon ? <CzIcon src={icon} /> : null}
        <div className="cardType">{label}</div>
      </div>
      <h2>{title}</h2>
      <p>{text}</p>
    </header>
  )
}



export function SitePage({ location }) {
  React.useEffect(() => { restoreBrowsePosition() }, [])
  const { pathname } = location
  const pageRoute = pathname.match(/^\/(galerie|wyprawy)(?:\/(.*?))?$/)
  let pageSlug = null
  try { pageSlug = pageRoute?.[2] ? decodeURIComponent(pageRoute[2]) : null } catch { pageSlug = '__invalid__' }
  let page = pathname === '/' ? <App /> : <NotFound />
  if (pathname === '/mapa') page = <ClientContent fallback={<MapPageOverview />}><MapPage /></ClientContent>
  if (pathname === '/filmy') page = <FilmIndex />
  if (pathname === '/kierunki') page = <DestinationsIndex />
  const country = destinations.find(item => !item.existing && pathname === `/kierunki/${item.id}`)
  if (country) page = <CountryDestination id={country.id} />
  if (pathname === '/kierunki/tatry') page = <TatryDestination />
  else if (pathname === '/kierunki/alpy') page = <AlpsDestination />
  if (pathname === '/trasy') page = <RouteCatalog />
  if (pathname === '/sezony') page = <SeasonsIndex />
  if (/^\/sezony\/(2025|2026)$/.test(pathname)) page = <SeasonPage year={pathname.split('/')[2]} />
  if (pathname === '/zapisane') page = <SavedPage />
  if (pathname === '/szczyty') page = <SummitsPage />
  const summitPage = summitPages.find(item => pathname === item.path)
  if (summitPage) page = <SummitDetail id={summitPage.id} />
  if (pathname === '/fotografia') page = <PhotographyPage />
  if (pathname === '/fotografia/sciana') page = <AlpsExhibitionPage />
  if (pathname === '/o-mnie') page = <AboutPage />
  if (pageRoute?.[1] === 'galerie') page = pageSlug ? <GalleryPage slug={pageSlug} /> : <GalleryIndex />
  if (pathname === '/wyprawy/alpy-2027') page = <Alps2027Partnership />
  else if (pageRoute?.[1] === 'wyprawy') page = pageSlug ? <ExpeditionPage slug={pageSlug} /> : <ExpeditionIndex />
  return <PageLocationProvider value={location}><SavedProvider><SiteToolsProvider>{page}</SiteToolsProvider></SavedProvider></PageLocationProvider>
}
