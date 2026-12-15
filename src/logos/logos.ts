import type { FC, SVGProps } from 'react'
import { SynMaxLogo } from './SynMax'
import { TheiaLogo } from './Theia'
import { VulcanLogo } from './Vulcan'
import { HyperionLogo } from './Hyperion'
import { BasinIQLogo } from './BasinIQ'
import { AtlasLogo } from './Atlas'

/** One catalog logo: a display name plus the logo as an SVG React component. */
export interface LogoEntry {
  /** Name shown under the logo in the gallery. */
  name: string
  /** The logo as a React component. Should accept standard SVG props. */
  Component: FC<SVGProps<SVGSVGElement>>
}

/**
 * Every logo in the catalog. Add each new logo component here and it shows up in
 * the Logos section automatically. Logos are kept monochrome-friendly (currentColor)
 * where possible so they restyle with the brand like the rest of the catalog.
 */
export const logos: LogoEntry[] = [
  { name: 'SynMax', Component: SynMaxLogo },
  { name: 'Theia', Component: TheiaLogo },
  { name: 'Vulcan', Component: VulcanLogo },
  { name: 'Hyperion', Component: HyperionLogo },
  { name: 'BasinIQ', Component: BasinIQLogo },
  { name: 'Atlas', Component: AtlasLogo },
]
