import { MapIcon } from '../icons'
import type { MapFilterGroup, MapLayers } from '../types'
import type { AtlasProduct } from './products'
import { LEGEND_SETTING, sampleMapKits, type MapKit } from './sampleKits'

/** Section names in the combined panel, where every product's own panel is just "Map filters". */
const SECTION_LABELS: Record<AtlasProduct, string> = {
  theia: 'Ship filters',
  hyperion: 'Wellpad filters',
  vulcan: 'Facility filters',
}

/** Wide enough for the Gulf of Oman and the US Gulf Coast together. */
const COMBINED_VIEW = { longitude: -20, latitude: 28, zoom: 1.6 }

function mergeLayers(kits: MapKit[]): MapLayers | undefined {
  const byId = new Map<string, MapFilterGroup>()
  for (const group of kits.flatMap((kit) => kit.layers?.groups ?? [])) {
    const seen = byId.get(group.id)
    byId.set(group.id, seen ? { ...seen, kinds: [...seen.kinds, ...group.kinds] } : group)
  }
  return byId.size ? { groups: [...byId.values()] } : undefined
}

/**
 * One map for every product the user has, built from each product's own kit.
 * With one product it is that product's map unchanged; with several, one
 * "Map filters" button holds each product's own panel as a section.
 */
export function combineMapKits(products: AtlasProduct[]): MapKit {
  const kits = products.map((product) => ({ product, kit: sampleMapKits[product] }))
  if (kits.length === 1) return kits[0].kit
  const sections = kits.flatMap(({ product, kit }) =>
    kit.filters
      ? [
          {
            id: product,
            label: SECTION_LABELS[product] ?? kit.filters.label,
            sources: kit.filters.sources,
            display: kit.filters.display?.filter((setting) => setting.id !== LEGEND_SETTING.id),
          },
        ]
      : [],
  )
  return {
    kinds: Object.assign({}, ...kits.map(({ kit }) => kit.kinds)),
    features: kits.flatMap(({ kit }) => kit.features),
    initialViewState: COMBINED_VIEW,
    layers: mergeLayers(kits.map(({ kit }) => kit)),
    filters: {
      label: 'Map filters',
      icon: MapIcon,
      sources: [],
      sections,
      display: [LEGEND_SETTING],
      showEmpty: kits.some(({ kit }) => kit.filters?.showEmpty),
    },
  }
}
