import { Bike, Globe2, House, Mountain, MountainSnow, Route, Star, Waves } from 'lucide-react'

const placeSymbols = {
  'Kontynent': Globe2, 'Kraj': Globe2, 'Region': Mountain, 'Szczyt': MountainSnow,
  'Wulkan': Mountain, 'Przełęcz': Route, 'Przejście grani': Route, 'Via ferrata': Route,
  'Schronisko': House, 'Wodospad': Waves,
}

export function atlasPlaceIcon(node) {
  if (node?.parent === 'romania') return Bike
  if (node?.status === 'planned') return Star
  return placeSymbols[node?.kind] || null
}
