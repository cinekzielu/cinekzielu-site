import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { galleryData } from '../src/data/galleryData.js'
import { galleryItemCount, galleryCollectionCount } from '../src/data/galleryNavigation.js'
import { getAtlasMaterials, atlasYears } from '../src/data/atlasContent.js'
import { filterCollections } from '../src/data/collectionFilters.js'
import { searchSite } from '../src/data/siteSearch.js'
import { sitePages, legacyRedirects } from '../src/data/siteMetadata.js'
import { expeditionPages } from '../src/data/expeditionPages.js'
const gallery=galleryData.find(item=>item.id==='gerlach-zima-2025')
assert.equal(gallery.sourceLabel,'GoPro')
assert.equal(gallery.mediaKind,'video-frames')
assert.equal(gallery.photos.length,22)
assert.equal(galleryItemCount(gallery),'22 kadry')
assert.equal(galleryCollectionCount(galleryData),'377 zdjęć · 154 kadry')
assert.deepEqual(gallery.films,[], 'No unverified film association')
assert(gallery.photos.some(photo=>photo.src===gallery.coverImage))
assert.equal(expeditionPages.find(trip=>trip.id===gallery.id).date,'25 stycznia 2025')
for(const id of ['gerlach','tatry','slovakia','europe','world']) assert(getAtlasMaterials(id,'2025').galleries.some(item=>item.id===gallery.id),id)
assert(!getAtlasMaterials('poland').galleries.some(item=>item.id===gallery.id),'Gerlach is not in Poland')
assert(!getAtlasMaterials('morocco').galleries.some(item=>item.id===gallery.id))
const sony=galleryData.find(item=>item.id==='gerlach-zima-2026')
assert.equal(sony.sourceLabel,'Sony A6700')
assert.equal(sony.frameGallery.mediaKind,'video-frames')
assert.equal(sony.photos.length,21)
assert.equal(sony.frameGallery.photos.length,20)
assert.equal(sony.photos[13].full.split('/').pop(),'gerlach-zima-2026-14.webp')
assert(sony.photos[13].credit && sony.previewPhotoIndices.includes(13))
assert.equal(new Set([...sony.photos,...sony.frameGallery.photos].map(p=>p.full)).size,41)
assert.deepEqual(sony.films,[])
assert.deepEqual(getAtlasMaterials('gerlach','2026').galleries.map(g=>g.id),[sony.id])
assert.deepEqual(getAtlasMaterials('gerlach','2025').galleries.map(g=>g.id),[gallery.id])
assert.equal(getAtlasMaterials('gerlach','2026').photoCount,21)
assert.equal(expeditionPages.find(trip=>trip.id===sony.id).date,'27 grudnia 2026')
assert(sony.photos.some(photo=>photo.src===sony.coverImage))
assert.deepEqual(atlasYears('gerlach'),['2026','2025','2024'])
assert(filterCollections(galleryData,{place:'tatry',year:'2025'}).some(item=>item.id===gallery.id))
assert(searchSite('GoPro').some(item=>item.id==='expedition:'+gallery.id))
assert.equal(legacyRedirects['/wyprawy/gerlach-winter'],'/wyprawy/gerlach-zima-2025')
for(const prefix of ['/wyprawy/']) {
  const page=sitePages.find(item=>item.path===prefix+gallery.id)
  assert(page.description.includes('GoPro') && !page.description.includes('DJI'))
  assert(page.image.src.endsWith('gerlach-zima-2025.jpg'))
}
const hashes=new Set()
for(const photo of [...gallery.photos,...sony.frameGallery.photos,...sony.photos]) {
  if(sony.photos.includes(photo)) {
    assert.equal(Math.max(photo.width,photo.height),2000)
  } else assert.equal(photo.width / photo.height,16/9)
  for(const key of ['src','full','mobileSrc']) {
    const bytes=await readFile(new URL('../public'+photo[key],import.meta.url))
    assert.equal(bytes.toString('ascii',8,12),'WEBP')
    assert(bytes.length>1000 && bytes.length<1500000)
    if(key==='full') hashes.add(createHash('sha256').update(bytes).digest('hex'))
  }
}
assert.equal(hashes.size,63)
assert(!/"[A-Z]:|GX[0-9]|[.]MP4|native|private[/]/i.test(JSON.stringify(gallery)))
console.log('PASS: Gerlach 21 photos, 22 GoPro and 20 Sony frames, country/year membership, no invented film, legacy route, source-specific metadata and responsive files.')
