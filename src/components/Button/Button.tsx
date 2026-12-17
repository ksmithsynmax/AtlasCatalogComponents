import { Button as MantineButton, type ButtonProps as MantineButtonProps } from '@mantine/core'
import type { ComponentPropsWithoutRef, CSSProperties, ElementType } from 'react'
import { useBrand } from '../../ThemeProvider'

/**
 * Mantine's `Button` styling props (`variant`, `size`, `color`, `leftSection`,
 * …) plus the native `<button>` attributes (`onClick`, `type`, `disabled`, …),
 * so the wrapper stays a drop-in while we iterate on a narrower design-system API.
 * Also supports Mantine's polymorphic `component` (e.g. `component="a"` for a
 * download link) so the whole app can route buttons through this one wrapper.
 */
export type ButtonProps = MantineButtonProps &
  Omit<ComponentPropsWithoutRef<'button'>, 'color'> & {
    component?: ElementType
    href?: string
    download?: string | boolean
    target?: string
    rel?: string
    /**
     * Which accent the variant paints with. `'brand'` (default) uses the brand
     * accent — Atlas teal `primary`, Editorial monochrome `text`. `'primary'`
     * forces the `primary` token in **any** brand (e.g. the brand-blue fill on
     * an active filter chip), so the label flips to `--button-on-primary`.
     */
    accent?: 'brand' | 'primary'
  }

const BD = 'calc(0.0625rem * var(--mantine-scale)) solid'
/** Hover feedback: overlay this much of a tint color on the resting fill. */
const HOVER_TINT = '8%'

/**
 * Button — a thin wrapper over Mantine's `Button`, styled per brand from our
 * tokens (so toggling Brand / color scheme restyles it). Both brands follow one
 * pattern, driven by a brand **accent** — Atlas = the teal `primary` token,
 * Editorial = the monochrome `text` token:
 *
 * - **filled** — a solid accent block; the label uses `--button-filled-label`
 *   (white in light, the page background in dark) for crisp contrast.
 * - **outline** — an accent border + label over a transparent fill.
 * - **subtle** — an accent label; Atlas rests transparent, Editorial rests on a
 *   white (`card`) fill behind a hairline neutral border.
 *
 * Every variant uses the same hover: an 8% tint overlaid on its resting fill
 * (toward the label on the dark filled surface, toward the accent elsewhere),
 * so all six brand × variant states feel identical in light and dark. Applied
 * through Mantine's `--button-*` vars so the `:hover` rule keeps working.
 */
export function Button({ className, accent: accentProp = 'brand', ...props }: ButtonProps) {
  const { brand } = useBrand()
  const editorial = brand === 'editorial'
  // Default variant is `filled`; only that variant sits on a solid fill.
  const variant = props.variant ?? 'filled'
  const isFilled = variant === 'filled'
  const isOutline = variant === 'outline'
  const isSubtle = variant === 'subtle'

  // Accent: `primary` forces the primary token in any brand; otherwise the
  // brand accent — Atlas teal `primary`, Editorial monochrome `text`.
  const accent =
    accentProp === 'primary' ? 'var(--color-primary)' : editorial ? 'var(--color-text)' : 'var(--color-primary)'
  // The crisp label/icon color on a solid fill. `primary` fills use the
  // dedicated on-primary token (legible on the brand-blue in both schemes).
  const filledLabel = accentProp === 'primary' ? 'var(--button-on-primary)' : 'var(--button-filled-label)'

  const vars = () => {
    const root: Record<string, string> = {}

    if (isFilled) {
      // Solid accent block; hover overlays the tint toward the (light) label,
      // lightening the fill a touch since it's already dark/saturated.
      root['--button-bg'] = accent
      root['--button-bd'] = `${BD} transparent`
      root['--button-hover'] = `color-mix(in srgb, ${filledLabel} ${HOVER_TINT}, ${accent})`
    } else if (isOutline) {
      // Accent border + label; hover overlays the accent tint on the transparent fill.
      root['--button-color'] = accent
      root['--button-bd'] = `${BD} ${accent}`
      root['--button-hover'] = `color-mix(in srgb, ${accent} ${HOVER_TINT}, transparent)`
    } else if (isSubtle) {
      // Subtle: accent label, no accent border. Atlas rests transparent;
      // Editorial rests on a white `card` fill behind a hairline neutral border.
      // Hover overlays the same accent tint on whichever resting fill applies.
      const rest = editorial ? 'var(--color-card)' : 'transparent'
      root['--button-color'] = accent
      root['--button-bg'] = rest
      root['--button-bd'] = `${BD} ${editorial ? 'var(--mantine-color-default-border)' : 'transparent'}`
      root['--button-hover'] = `color-mix(in srgb, ${accent} ${HOVER_TINT}, ${rest})`
    }

    return { root } as {
      root: Partial<Record<'--button-bg' | '--button-hover' | '--button-color' | '--button-bd', string>>
    }
  }

  const styles: { label?: CSSProperties; section?: CSSProperties } = {}
  // Filled label + icons: crisp on the bright fill (white / page background).
  // The section slot (left/right icons) needs the color too, or icons keep the
  // default light color and clash with the dark label.
  if (isFilled) {
    const filledLabelStyle = { color: filledLabel }
    styles.label = filledLabelStyle
    styles.section = filledLabelStyle
  }

  // Cast for the polymorphic spread: Mantine's default (button) call signature
  // rejects `component`/`href`, but the runtime handles them correctly.
  const Poly = MantineButton as ElementType
  return <Poly autoContrast={false} vars={vars} styles={styles} className={className} {...props} />
}
