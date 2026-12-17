// The absence of a parameter is the original all-places view.
export const layerKeys = ['szczyty', 'rowery', 'trasy', 'zdjecia', 'plany', '3d']

export function readAtlasLayers(search) {
  const values = new URLSearchParams(search).get('warstwy')?.split(',') || []
  return layerKeys.filter(key => values.includes(key))
}

export function setAtlasLayers(params, values) {
  const ordered = layerKeys.filter(key => values.includes(key))
  if (ordered.length) params.set('warstwy', ordered.join(','))
  else params.delete('warstwy')
  return params
}
