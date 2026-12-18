import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { photoGalleries } from '../src/data/galleryData.js'
import { galleryOpening, galleryContext } from '../src/data/galleryOpening.js'
import { galleryMapLinks, galleryHref } from '../src/data/galleryNavigation.js'
import { filterAtlasLayers } from '../src/data/atlasLayers.js'
import { getSummitPageContent } from '../src/data/summitPages.js'
import catalog from '../src/data/routeCatalog.json' with { type: 'json' }
import stages from '../src/data/alpsPhotoStages.json' with { type: 'json' }

const layer = filterAtlasLayers(['zdjecia'])
let routes = 0, pages = 0
for (const gallery of photoGalleries) {
  const { photo, related } = galleryOpening(gallery)
  assert.ok(gallery.photos.includes(photo) && photo.width > photo.height, gallery.id)
  for (const src of [photo.src, photo.full, photo.mobileSrc]) assert.ok(existsSync('public' + src), src)
  assert.equal(related.length, 3, gallery.id)
  assert.equal(new Set([gallery, ...related].map(galleryHref)).size, 4)
  assert.ok(related.every(g => galleryHref(g) === '/galerie/' + g.id))
  for (const place of galleryMapLinks(gallery)) assert.ok(layer.includes(place.id), place.id)
  const context = galleryContext(gallery)
  assert.ok(context.date.includes(String(gallery.year)) && context.region, gallery.id)
  for (const route of context.routes) {
    const url = new URL(route.href, 'https://example.org')
    assert.equal(url.pathname, '/trasy')
    assert.equal(url.hash, '#profil')
    assert.equal(catalog.find(r => r.id === url.searchParams.get('trasa'))?.trip, gallery.id)
    routes++
  }
  for (const link of context.pages) {
    const url = new URL(link.href, 'https://example.org')
    assert.equal(url.searchParams.get('rok'), String(gallery.year))
    assert.ok(getSummitPageContent(url.pathname.split('/').pop(), String(gallery.year)))
    pages++
  }
}
for (const id of ['krywan-2025','koscielec-2026','zabi-kon-2026']) {
  const context = galleryContext(photoGalleries.find(g => g.id === id))
  assert.equal(context.pages[0].href, '/szczyty/' + id.slice(0,-5) + '?rok=' + id.slice(-4))
  assert.equal(context.routes[0].href, '/trasy?trasa=' + id + '#profil')
  assert.ok(context.altitude)
}
const alps = photoGalleries.find(g => g.id === 'alpy-2026')
for (const stage of stages) {
  const gallery = { ...alps, photos: stage.photos.map(n => alps.photos[n - 1]) }
  const { photo } = galleryOpening(gallery, stage)
  const context = galleryContext(gallery, stage)
  assert.ok(gallery.photos.includes(photo) && photo.width > photo.height)
  assert.equal(context.date, stage.date + ' 2026')
  assert.equal(context.film?.id, ({ triglav: 'C8weHwRNLiE', grossglockner: '6PYhYehoKeA' })[stage.id])
  if (stage.routeId) {
    assert.equal(context.routes[0].href, '/trasy?trasa=' + stage.routeId + '#profil')
    assert.equal(context.tripHref, '/wyprawy/alpy-2026#alpy-' + stage.routeId)
    assert.ok(layer.includes(stage.routeId))
  } else {
    assert.equal(context.pages.length + context.routes.length, 0)
    assert.equal(context.altitude, undefined)
  }
}
console.log('Gallery openings:', photoGalleries.length, 'Alps stages:', stages.length, 'GPX:', routes, 'summit links:', pages)
