import { Button as MantineButton } from '@mantine/core'
import { forwardRef, type HTMLAttributes } from 'react'

/**
 * Shared presentation for the segmented controls — the *look* that both the
 * single-select {@link SegmentedControl} and the multi-select {@link FilterGroup}
 * have in common: an attached row of buttons that share borders (via Mantine's
 * `Button.Group`), optionally stretched full width.
 *
 * It is purely visual: it carries no selection logic and no ARIA role of its
 * own, so each consumer can apply the correct semantics (a radiogroup for
 * single-select, a toggle-button group for multi-select). Forwards a ref and
 * passes through DOM props (`role`, `aria-label`, `onKeyDown`, …) to the outer
 * element so consumers can wire keyboard handling.
 */
export interface SegmentedRowProps extends HTMLAttributes<HTMLDivElement> {
  /** Stretch the row to fill its container, each option sharing the width. */
  fullWidth?: boolean
}

export const SegmentedRow = forwardRef<HTMLDivElement, SegmentedRowProps>(function SegmentedRow(
  { fullWidth, children, style, ...rest },
  ref,
) {
  return (
    <div ref={ref} style={{ display: 'inline-flex', width: fullWidth ? '100%' : undefined, ...style }} {...rest}>
      <MantineButton.Group style={fullWidth ? { display: 'flex', width: '100%' } : undefined}>
        {children}
      </MantineButton.Group>
    </div>
  )
})
