import React, { useEffect, useState } from 'react'
import { CollectionShell } from './CollectionShell'
import { PhotoExhibition } from './PhotoExhibition'
import { alpsExhibition, alpsExhibitionHref, alpsExhibitionIndex } from '../data/alpsExhibition'
import { wallIndex } from '../data/photoExhibition'

// The old studio address now goes straight to the exhibition. Leave saved
// arrangements alone so the editor can be restored without losing any work.
export function AlpsExhibitionPage() {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const sync = () => setStep(alpsExhibitionIndex(new URLSearchParams(window.location.search)) ?? 0)
    sync()
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const select = next => {
    const wall = alpsExhibition[wallIndex(next, alpsExhibition.length)]
    setStep(next)
    window.history.replaceState(window.history.state, '', alpsExhibitionHref(wall.id))
  }

  return <CollectionShell section="fotografia" detail className="cz-galleries cz-alps-exhibition">
    <header className="cz-gallery-intro">
      <h1>Across the Alps</h1>
      <span className="cz-gallery-count">Wystawa fotografii · Alpy 2026</span>
    </header>
    <noscript><p>Do spaceru włącz JavaScript. <a href="/galerie/alpy-2026">Otwórz galerię z wyprawy ↗</a></p></noscript>
    <PhotoExhibition collection={alpsExhibition} step={step} setStep={select} />
  </CollectionShell>
}
