import gibraltar from './gibraltar.jpg'
import hormuzQeshm from './hormuz-qeshm.jpg'
import rotterdam from './rotterdam.jpg'
import singapore from './singapore.jpg'

export interface HeaderImage {
  /** Library id; uploads have none. */
  id?: string
  label: string
  src: string
  credit?: string
}

/** Wide satellite images for report headers — ESA / Copernicus Sentinel via Wikimedia Commons. */
export const headerImages = {
  hormuz: {
    id: 'hormuz',
    label: 'Strait of Hormuz',
    src: hormuzQeshm,
    credit: 'Contains modified Copernicus Sentinel data (2021), processed by ESA',
  },
  gibraltar: {
    id: 'gibraltar',
    label: 'Strait of Gibraltar (infrared)',
    src: gibraltar,
    credit: 'Contains modified Copernicus Sentinel data (2021), processed by ESA',
  },
  singapore: {
    id: 'singapore',
    label: 'Singapore Strait (radar)',
    src: singapore,
    credit: 'Contains modified Copernicus Sentinel data (2022), processed by ESA',
  },
  rotterdam: {
    id: 'rotterdam',
    label: 'Port of Rotterdam',
    src: rotterdam,
    credit: 'Contains modified Copernicus Sentinel data (2018), processed by ESA',
  },
} satisfies Record<string, HeaderImage>

export const headerImageLibrary: HeaderImage[] = Object.values(headerImages)
