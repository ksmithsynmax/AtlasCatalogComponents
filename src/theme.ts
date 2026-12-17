import {
  colorsTuple,
  createTheme,
  virtualColor,
  type CSSVariablesResolver,
  type MantineColorsTuple,
} from '@mantine/core'

/**
 * A single color scheme (light or dark) for a brand.
 * Values map 1:1 to the design-system palette sheets.
 */
export interface BrandScheme {
  background: string
  card: string
  primary: string
  secondary: string
  accent1: string
  accent2: string
  maritime: string
  success: string
  warning: string
  error: string
  text: string
  textSecondary: string
}

export interface BrandPalette {
  light: BrandScheme
  dark: BrandScheme
}

/* ------------------------------------------------------------------ */
/* Brand palettes                                                      */
/* ------------------------------------------------------------------ */

export const atlasColors: BrandPalette = {
  light: {
    background: '#F0F1F2',
    card: '#FFFFFF',
    primary: '#047D95',
    secondary: '#9057D5',
    accent1: '#FA4A95',
    accent2: '#EB6330',
    maritime: '#006CD7',
    success: '#1C8522',
    warning: '#C78802',
    error: '#E5484D',
    text: '#0A0E19',
    textSecondary: '#424750',
  },
  dark: {
    background: '#0A0E19',
    card: '#1A2133',
    primary: '#059FBD',
    secondary: '#9057D5',
    accent1: '#FA4A95',
    accent2: '#EB6330',
    maritime: '#2994FF',
    success: '#25A72C',
    warning: '#F5B800',
    error: '#E5484D',
    text: '#F5F7FA',
    textSecondary: '#9AA1AD',
  },
}

export const editorialColors: BrandPalette = {
  light: {
    background: '#F3F4F6',
    card: '#FFFFFF',
    primary: '#3A72C4',
    secondary: '#8FB0E3',
    accent1: '#D9E2EF',
    accent2: '#97A1AE',
    maritime: '#1F4E9A',
    success: '#239B6E',
    warning: '#D46F12',
    error: '#F75348',
    text: '#0B0D10',
    textSecondary: '#566070',
  },
  dark: {
    background: '#0A0E19',
    card: '#121826',
    primary: '#3A72C4',
    secondary: '#2A4F8A',
    accent1: '#2A3A52',
    accent2: '#566070',
    maritime: '#5C92E0',
    success: '#239B6E',
    warning: '#D46F12',
    error: '#F75348',
    text: '#F3F4F6',
    textSecondary: '#9AA4B0',
  },
}

export type BrandId = 'atlas' | 'editorial'

/** How a brand styles the shared Header: a compact card vs a full-width hero. */
export type HeaderVariant = 'panel' | 'hero'

/** How a brand styles KPIs: separate cards vs a single inverted band. */
export type KpiVariant = 'card' | 'band'

/** How a brand styles the Table: an editable builder card vs an editorial report. */
export type TableVariant = 'builder' | 'report'

/** Per-brand border radii (px) applied to components via theme defaults. */
export interface BrandRadii {
  card: number
  button: number
}

export const brands: Record<
  BrandId,
  {
    label: string
    colors: BrandPalette
    headerVariant: HeaderVariant
    kpiVariant: KpiVariant
    tableVariant: TableVariant
    radii: BrandRadii
  }
> = {
  atlas: {
    label: 'Atlas',
    colors: atlasColors,
    headerVariant: 'panel',
    kpiVariant: 'card',
    tableVariant: 'builder',
    radii: { card: 8, button: 4 },
  },
  editorial: {
    label: 'Editorial',
    colors: editorialColors,
    headerVariant: 'hero',
    kpiVariant: 'band',
    tableVariant: 'report',
    // Editorial is sharp/boxy: square corners.
    radii: { card: 0, button: 0 },
  },
}

export const brandOrder: BrandId[] = ['atlas', 'editorial']
export const DEFAULT_BRAND: BrandId = 'atlas'

/** Convenience accessor for a brand's tokens in a given scheme. */
export function getBrandColors(brand: BrandId, scheme: 'light' | 'dark') {
  return brands[brand].colors[scheme]
}

/* ------------------------------------------------------------------ */
/* Design tokens as named CSS variables                               */
/* ------------------------------------------------------------------ */

/**
 * Our palette tokens exposed as `var(--color-*)`. Reference these in
 * components so the code reads in the design system's own token names
 * (e.g. `token.primary`, `token.textSecondary`). They resolve to the exact
 * hex for the active brand + color scheme (set by `cssVariablesResolver`).
 */
export const token = {
  background: 'var(--color-background)',
  card: 'var(--color-card)',
  primary: 'var(--color-primary)',
  secondary: 'var(--color-secondary)',
  accent1: 'var(--color-accent-1)',
  accent2: 'var(--color-accent-2)',
  maritime: 'var(--color-maritime)',
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  error: 'var(--color-error)',
  text: 'var(--color-text)',
  textSecondary: 'var(--color-text-secondary)',
} as const

export type TokenName = keyof typeof token

/** Maps a brand scheme's exact hex values to the `--color-*` variables. */
function tokenVars(s: BrandScheme): Record<string, string> {
  return {
    '--color-background': s.background,
    '--color-card': s.card,
    '--color-primary': s.primary,
    '--color-secondary': s.secondary,
    '--color-accent-1': s.accent1,
    '--color-accent-2': s.accent2,
    '--color-maritime': s.maritime,
    '--color-success': s.success,
    '--color-warning': s.warning,
    '--color-error': s.error,
    '--color-text': s.text,
    '--color-text-secondary': s.textSecondary,
  }
}

/**
 * `--atlas-*` aliases for the ported Map subsystem's CSS modules. They mirror
 * our palette tokens (atlas `accent3` is our `maritime`) plus a few derived
 * neutrals, so the map restyles per brand + scheme with no component changes.
 */
function atlasAliasVars(s: BrandScheme, scheme: 'light' | 'dark'): Record<string, string> {
  const mix = (pct: number, b = 'transparent') => `color-mix(in srgb, ${s.text} ${pct}%, ${b})`
  return {
    '--atlas-background': s.background,
    '--atlas-card': s.card,
    '--atlas-primary': s.primary,
    '--atlas-secondary': s.secondary,
    '--atlas-accent1': s.accent1,
    '--atlas-accent2': s.accent2,
    '--atlas-accent3': s.maritime,
    '--atlas-success': s.success,
    '--atlas-warning': s.warning,
    '--atlas-error': s.error,
    '--atlas-text': s.text,
    '--atlas-textSecondary': s.textSecondary,
    '--atlas-card-border': mix(8),
    '--atlas-border': mix(10),
    '--atlas-divider': mix(6),
    '--atlas-hover': scheme === 'dark' ? s.card : mix(8),
    '--atlas-primary-hover': `color-mix(in srgb, ${s.text} 15%, ${s.primary})`,
    '--atlas-tooltip-bg': scheme === 'light' ? s.text : s.card,
    '--atlas-tooltip-color': scheme === 'light' ? s.card : s.text,
    '--atlas-tooltip-border': scheme === 'light' ? 'transparent' : mix(10),
  }
}

/* ------------------------------------------------------------------ */
/* Theme construction                                                  */
/* ------------------------------------------------------------------ */

/**
 * Derive a neutral by mixing a palette color toward another palette color,
 * using CSS `color-mix` — the same approach the design system uses for shaded
 * series. This never invents a new hex; it only blends existing tokens.
 */
const mixToward = (base: string, toward: string, pct: number) =>
  `color-mix(in srgb, ${toward} ${pct}%, ${base})`

/**
 * Builds a Mantine `dark` scale entirely from a brand's exact dark tokens so
 * Mantine's semantic slots line up with the design: [0] text, [2] secondary
 * text, [6] card, [7] body background. The only non-verbatim slots are the
 * border/hover neutrals ([4]/[5]), which are blended from `card`→`text` via
 * color-mix since the palette provides no dedicated border token.
 */
function buildDarkTuple(d: BrandScheme): MantineColorsTuple {
  return [
    d.text, // 0 text
    d.text, // 1
    d.textSecondary, // 2 secondary text / dimmed
    d.textSecondary, // 3
    mixToward(d.card, d.text, 15), // 4 border (blend of existing tokens)
    mixToward(d.card, d.text, 8), // 5 surface hover (blend of existing tokens)
    d.card, // 6 card / default surface
    d.background, // 7 body background
    d.background, // 8
    d.background, // 9
  ]
}

export interface BrandTheme {
  theme: ReturnType<typeof createTheme>
  cssVariablesResolver: CSSVariablesResolver
}

const themeCache = new Map<BrandId, BrandTheme>()

/**
 * Creates (and caches) the Mantine theme + CSS variables resolver for a brand.
 *
 * Every brand color is applied **verbatim** via `colorsTuple`, which repeats the
 * exact hex across all 10 shades — no new colors are generated. Colors that
 * differ between light and dark (primary, maritime, success, warning) use
 * `virtualColor` to swap the exact value per scheme.
 */
/**
 * Font stacks, shared with the Atlas prototype so text renders the same in both:
 * Inter for text in both brands, JetBrains Mono for labels/dates/IDs/rail text.
 * Both are bundled web fonts (loaded in ThemeProvider), so every OS shows the same faces.
 */
const ATLAS_SANS = "'Inter Variable', Inter, system-ui, -apple-system, sans-serif"
const EDITORIAL_SANS = ATLAS_SANS
const SKILL_MONO = "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace"

export function createBrandTheme(brand: BrandId): BrandTheme {
  const cached = themeCache.get(brand)
  if (cached) return cached

  const { light, dark } = brands[brand].colors
  const { radii } = brands[brand]
  const isEditorial = brand === 'editorial'

  const theme = createTheme({
    primaryColor: 'primary',
    autoContrast: true,
    defaultRadius: 'md',
    // `xxs` isn't a Mantine default; the Map's pills and captions use it.
    fontSizes: { xxs: '0.625rem' },
    // Editorial pins the Briefing skill's sans; Atlas keeps its existing system
    // sans. Both brands share the skill's mono stack so `ff="monospace"` labels
    // (header category/date, rail text, table figures) render consistently.
    fontFamily: isEditorial ? EDITORIAL_SANS : ATLAS_SANS,
    fontFamilyMonospace: SKILL_MONO,
    components: {
      // Theme-driven radii: surfaces use `card`, buttons use `button`
      Paper: { defaultProps: { radius: radii.card } },
      Card: { defaultProps: { radius: radii.card } },
      Button: {
        defaultProps: { radius: radii.button },
        // Editorial uses a taller, Briefing-style control. Scale height/padding
        // per size (md keeps the 48px Briefing height) so xs/sm/md stay visually
        // distinct — a single fixed height made every size look identical.
        ...(isEditorial && {
          vars: (_theme: unknown, props: { size?: string }) => {
            const sizes: Record<string, { h: string; px: string }> = {
              xs: { h: '36px', px: '14px' },
              sm: { h: '42px', px: '18px' },
              md: { h: '48px', px: '20px' },
              lg: { h: '56px', px: '24px' },
              xl: { h: '64px', px: '28px' },
            }
            const s = sizes[props.size ?? 'sm'] ?? sizes.sm
            return { root: { '--button-height': s.h, '--button-padding-x': s.px } }
          },
        }),
      },
      // Inputs (Select, TextInput, …) follow the button radius: square in Editorial.
      Input: { defaultProps: { radius: radii.button } },
      // Controls follow the button radius too. Driven here (not via inline
      // `--sc-radius`/`--progress-radius`) because Mantine's own radius vars
      // would otherwise clobber an inline override.
      SegmentedControl: { defaultProps: { radius: radii.button } },
      Progress: { defaultProps: { radius: radii.button } },
      // Dropdown surfaces (menus) follow the card radius: square in Editorial.
      Menu: { defaultProps: { radius: radii.card } },
      // All tooltips follow the design tokens (the arrow inherits the bg).
      Tooltip: {
        styles: {
          tooltip: {
            '--tooltip-bg': 'var(--atlas-tooltip-bg)',
            '--tooltip-color': 'var(--atlas-tooltip-color)',
            border: '1px solid var(--atlas-tooltip-border)',
          } as React.CSSProperties,
        },
      },
    },
    colors: {
      dark: buildDarkTuple(dark),

      // Mode-dependent brand tokens — exact hex, swapped per scheme
      primaryLight: colorsTuple(light.primary),
      primaryDark: colorsTuple(dark.primary),
      primary: virtualColor({ name: 'primary', light: 'primaryLight', dark: 'primaryDark' }),

      maritimeLight: colorsTuple(light.maritime),
      maritimeDark: colorsTuple(dark.maritime),
      maritime: virtualColor({ name: 'maritime', light: 'maritimeLight', dark: 'maritimeDark' }),

      successLight: colorsTuple(light.success),
      successDark: colorsTuple(dark.success),
      success: virtualColor({ name: 'success', light: 'successLight', dark: 'successDark' }),

      warningLight: colorsTuple(light.warning),
      warningDark: colorsTuple(dark.warning),
      warning: virtualColor({ name: 'warning', light: 'warningLight', dark: 'warningDark' }),

      // Shared across modes — exact hex
      secondary: colorsTuple(light.secondary),
      accent1: colorsTuple(light.accent1),
      accent2: colorsTuple(light.accent2),
      error: colorsTuple(light.error),
    },
  })

  const cssVariablesResolver: CSSVariablesResolver = () => ({
    // Brand radii for the Map subsystem's CSS modules (Atlas rounded, Editorial
    // square): `--atlas-radius` for surfaces/cards, `--atlas-button-radius` for
    // controls. Scheme-independent, so they live in `variables`.
    variables: {
      '--atlas-radius': `${radii.card}px`,
      '--atlas-button-radius': `${radii.button}px`,
      // Pills and circular controls: fully round in rounded brands, a soft
      // square in boxy ones (so Editorial isn't razor-sharp).
      '--atlas-pill-radius': radii.card === 0 ? '6px' : '999px',
      // Eyebrow / kicker / meta-label font: Editorial keeps the Briefing mono
      // stack; Atlas uses its clean sans so those labels match the product UI.
      '--atlas-eyebrow-font': isEditorial ? SKILL_MONO : ATLAS_SANS,
    },
    light: {
      ...tokenVars(light),
      ...atlasAliasVars(light, 'light'),
      // Filled-button label: white in light mode (the white `card` token), the
      // page background in dark mode — a crisp high-contrast label on the
      // bright `primary` fill either way.
      '--button-filled-label': light.card,
      // Label/icon color on a `primary`-filled control (e.g. active filter
      // chips). White (`card`) in light mode reads crisply on the brand blue.
      '--button-on-primary': light.card,
      '--mantine-color-body': light.background,
      '--mantine-color-text': light.text,
      '--mantine-color-dimmed': light.textSecondary,
      '--mantine-color-default': light.card,
      '--mantine-color-default-border': mixToward(light.card, light.text, 15),
      '--mantine-color-default-hover': mixToward(light.card, light.text, 6),
    },
    dark: {
      ...tokenVars(dark),
      ...atlasAliasVars(dark, 'dark'),
      '--button-filled-label': dark.background,
      // On the darker Editorial blue, white stays legible; Atlas's lighter teal
      // keeps its dark (page-background) label, matching its filled buttons.
      '--button-on-primary': isEditorial ? light.card : dark.background,
      '--mantine-color-body': dark.background,
      '--mantine-color-text': dark.text,
      '--mantine-color-dimmed': dark.textSecondary,
      '--mantine-color-default': dark.card,
      '--mantine-color-default-border': mixToward(dark.card, dark.text, 15),
      '--mantine-color-default-hover': mixToward(dark.card, dark.text, 8),
    },
  })

  const result: BrandTheme = { theme, cssVariablesResolver }
  themeCache.set(brand, result)
  return result
}
