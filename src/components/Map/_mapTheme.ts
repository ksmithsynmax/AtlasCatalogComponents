import { getBrandColors, type BrandId } from '../../theme'

/**
 * Bridges the map subsystem (ported from the Atlas starter template, which used
 * an `atlasPalette`/`AtlasToken` model) to the catalog's `--color-*` tokens and
 * per-brand palettes. Deck.gl needs real RGB values, so colors resolve to exact
 * hex for the active brand + scheme; CSS keeps using `var(--color-*)` via the
 * `--atlas-*` aliases emitted by the theme's cssVariablesResolver.
 */

export type AtlasScheme = 'light' | 'dark'

export type AtlasToken =
  | 'background'
  | 'card'
  | 'primary'
  | 'secondary'
  | 'accent1'
  | 'accent2'
  | 'accent3'
  | 'success'
  | 'warning'
  | 'error'
  | 'text'
  | 'textSecondary'

/** Fully rounded shapes (pills, circles). */
export const ATLAS_RADIUS_FULL = 999

type Rgb = [number, number, number]

export function hexToRgb(hex: string): Rgb {
  const value = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16)) as Rgb
}

/** Map an AtlasToken to its catalog CSS variable (accent3 is our maritime token). */
const CSS_VAR: Record<AtlasToken, string> = {
  background: '--color-background',
  card: '--color-card',
  primary: '--color-primary',
  secondary: '--color-secondary',
  accent1: '--color-accent-1',
  accent2: '--color-accent-2',
  accent3: '--color-maritime',
  success: '--color-success',
  warning: '--color-warning',
  error: '--color-error',
  text: '--color-text',
  textSecondary: '--color-text-secondary',
}

export const atlasVar = (token: AtlasToken) => `var(${CSS_VAR[token]})`

/** Exact hex palette for a brand + scheme, for deck.gl layers. */
export function brandAtlasPalette(brand: BrandId, scheme: AtlasScheme): Record<AtlasToken, string> {
  const c = getBrandColors(brand, scheme)
  return {
    background: c.background,
    card: c.card,
    primary: c.primary,
    secondary: c.secondary,
    accent1: c.accent1,
    accent2: c.accent2,
    accent3: c.maritime,
    success: c.success,
    warning: c.warning,
    error: c.error,
    text: c.text,
    textSecondary: c.textSecondary,
  }
}
