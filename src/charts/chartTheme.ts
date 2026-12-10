import { token, type TokenName } from '../theme'

/**
 * The chart color system, straight from the Atlas "chart marks" spec.
 *
 * Charts never hardcode hex: every mark resolves to a `--color-*` design token,
 * so the Brand/Scheme toolbar restyles them for free (Atlas vs Editorial, light
 * vs dark). Colors are kept as `var(--color-*)` / `color-mix(...)` strings, which
 * Recharts applies to SVG `fill`/`stroke` and modern browsers resolve live.
 */

/** The 7 base series colors, in order. */
export const SERIES_TOKENS: TokenName[] = [
  'primary',
  'secondary',
  'accent1',
  'accent2',
  'maritime',
  'success',
  'warning',
]

const seriesBase: string[] = SERIES_TOKENS.map((name) => token[name])

/**
 * Color for the Nth series (0-based). The first 7 use the base palette; past that,
 * charts reuse the same 7 mixed toward Text instead of inventing new hues —
 * series 8–14 mix in 35% Text, series 15–21 mix in 60% Text (per the spec).
 */
export function seriesColor(index: number): string {
  const base = seriesBase[index % SERIES_TOKENS.length]
  const tier = Math.floor(index / SERIES_TOKENS.length)
  if (tier <= 0) return base
  const amount = tier === 1 ? 35 : 60
  return `color-mix(in srgb, ${token.text} ${amount}%, ${base})`
}

/** Semantic marks: energy/up green and alert/down red, from the spec. */
export const chartUp = token.success
export const chartDown = token.error

/** Axis ticks: secondary text on card, 12px (WCAG "axis labels, captions, notes"). */
export const AXIS_TICK = { fill: token.textSecondary, fontSize: 12 } as const
/** Axis/base line: a faint Text tint so it reads on the card without a hard rule. */
export const AXIS_LINE_COLOR = 'color-mix(in srgb, var(--color-text) 14%, transparent)'
/** Gridlines: fainter still — present but never competing with the marks. */
export const GRID_STROKE = 'color-mix(in srgb, var(--color-text) 8%, transparent)'
/** Gridlines are dashed (per the Atlas chart grid style). */
export const GRID_DASH = '4 4'
/**
 * The category-axis baseline. It reads as just another gridline — same faint
 * stroke and dash — so the bottom line matches the rest of the grid.
 */
export const AXIS_LINE = { stroke: GRID_STROKE, strokeDasharray: GRID_DASH } as const

/**
 * Tooltip surface, shared by every chart: a Card-colored popover with Text values
 * ("Tooltip values = Text on card"), the default border, and the brand radius.
 */
export const TOOLTIP_PROPS = {
  cursor: { stroke: 'color-mix(in srgb, var(--color-text) 20%, transparent)', strokeWidth: 1 },
  contentStyle: {
    background: token.card,
    border: '1px solid var(--mantine-color-default-border)',
    borderRadius: 'var(--atlas-radius)',
    color: token.text,
    fontSize: 12,
    padding: '8px 10px',
    boxShadow: 'var(--mantine-shadow-md)',
  },
  labelStyle: { color: token.textSecondary, fontSize: 12, marginBottom: 4 },
  itemStyle: { color: token.text, fontSize: 12, padding: 0 },
} as const
