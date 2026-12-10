import { Select } from '@mantine/core'
import { ChevronDown } from '@untitledui/icons'
import type { ComponentProps } from 'react'
import { token } from '../../theme'

/**
 * Full Mantine `Select` prop surface (`data`, `label`, `placeholder`, `value`,
 * `onChange`, `searchable`, …), so the wrapper stays a drop-in while we iterate
 * on a narrower, design-system API.
 */
export type DropdownProps = ComponentProps<typeof Select>

/**
 * Dropdown — a thin wrapper over Mantine's `Select`. The control's corner radius
 * follows the brand `button` radius and its colors come from our tokens (both
 * applied via the theme), so toggling Brand / color scheme restyles it. The
 * default up/down indicator is replaced with a single chevron. A starting point;
 * pass any Mantine `Select` prop (including `rightSection`) and we'll iterate.
 */
export function Dropdown(props: DropdownProps) {
  return (
    <Select
      rightSection={<ChevronDown size={16} color={token.textSecondary} />}
      rightSectionPointerEvents="none"
      {...props}
    />
  )
}
