import { Button as MantineButton, type ButtonProps as MantineButtonProps } from '@mantine/core'
import type { ComponentPropsWithoutRef, CSSProperties } from 'react'
import { useBrand } from '../../ThemeProvider'
import classes from './Button.module.css'

/**
 * Mantine's `Button` styling props (`variant`, `size`, `color`, `leftSection`,
 * …) plus the native `<button>` attributes (`onClick`, `type`, `disabled`, …),
 * so the wrapper stays a drop-in while we iterate on a narrower design-system API.
 */
export type ButtonProps = MantineButtonProps & ComponentPropsWithoutRef<'button'>

const BD = 'calc(0.0625rem * var(--mantine-scale)) solid'

/**
 * Button — a thin wrapper over Mantine's `Button`, styled per brand from our
 * tokens (so toggling Brand / color scheme restyles it):
 *
 * - **Atlas** drives all variants from the teal `primary` token. The filled
 *   label uses `--button-filled-label` (white in light, the page background in
 *   dark) for a crisp, high-contrast label on the bright fill.
 * - **Editorial** is monochrome, driven by the near-black / near-white `text`
 *   token: filled is a solid `text` block, outline is a hairline `default-border`
 *   with `text` label, and subtle is a faint `text`-tinted fill with `text` label.
 *
 * Colors are applied through Mantine's `--button-*` vars so hover states keep
 * working. A starting point; pass any Mantine `Button` prop and we'll iterate.
 */
export function Button({ className, ...props }: ButtonProps) {
  const { brand } = useBrand()
  const editorial = brand === 'editorial'
  // Default variant is `filled`; only that variant sits on a solid fill.
  const variant = props.variant ?? 'filled'
  const isFilled = variant === 'filled'
  const isOutline = variant === 'outline'
  const isSubtle = variant === 'subtle'

  const vars = () => {
    const root: Record<string, string> = {}
    // Subtle (both brands): no hover fill — only the text shifts (`.subtle:hover`).
    if (isSubtle) root['--button-hover'] = 'transparent'

    if (editorial) {
      if (isFilled) {
        // Solid `text` block; hover lifts slightly toward the page background.
        root['--button-bg'] = 'var(--color-text)'
        root['--button-hover'] = 'color-mix(in srgb, var(--color-text) 85%, var(--color-background))'
        root['--button-bd'] = `${BD} transparent`
      } else if (isOutline) {
        // Hairline neutral border with a `text` label (not the `primary` color).
        root['--button-color'] = 'var(--color-text)'
        root['--button-bd'] = `${BD} var(--mantine-color-default-border)`
      } else if (isSubtle) {
        root['--button-color'] = 'var(--color-text)'
      }
    }
    return { root } as {
      root: Partial<Record<'--button-bg' | '--button-hover' | '--button-color' | '--button-bd', string>>
    }
  }

  const styles: { root?: CSSProperties; label?: CSSProperties } = {}
  // Filled label: crisp on the bright fill (white / page background).
  if (isFilled) styles.label = { color: 'var(--button-filled-label)' }
  // Editorial subtle: a faint resting fill tinted from the `text` token.
  if (editorial && isSubtle) {
    styles.root = { backgroundColor: 'color-mix(in srgb, var(--color-text) 6%, var(--color-background))' }
  }

  return (
    <MantineButton
      autoContrast={false}
      vars={vars}
      styles={styles}
      // Atlas subtle gets the text-only hover shift; Editorial subtle keeps its
      // faint fill, so it opts out of the primary-tinted hover color.
      className={
        [isSubtle && !editorial ? classes.subtle : '', className ?? '']
          .filter(Boolean)
          .join(' ') || undefined
      }
      {...props}
    />
  )
}
