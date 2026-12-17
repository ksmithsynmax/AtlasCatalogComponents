import { type MantineSize } from '@mantine/core'
import { Button } from '../../components/Button'
import { useBrand } from '../../ThemeProvider'
import { SegmentedRow } from './SegmentedRow'

/**
 * TEMPORARY COMPONENT — kept so existing dashboards keep working while we
 * settle the long-term API.
 *
 * FilterGroup — a **multi-select** control (a set of filters) where any number
 * of options can be active at once, each toggled independently. Unlike the
 * single-select {@link SegmentedControl}, it tracks a list of values, so an
 * empty selection is valid.
 *
 * Presentation shares the segmented look (attached, shared borders, token
 * driven) but marks the *active* filters with the brand-blue `primary` token
 * (via the catalog {@link Button}'s `accent="primary"`) rather than the brand
 * accent — the design-system signal that distinguishes "applied filter" from
 * the single-select "current view".
 *
 * Accessibility: a `role="group"` of toggle buttons, each carrying
 * `aria-pressed`; every option is tabbable and toggles with Space / Enter.
 */
export interface FilterGroupOption {
  value: string
  label: string
}

export interface FilterGroupProps {
  /** Options — either plain strings (value === label) or `{ value, label }`. */
  options: (string | FilterGroupOption)[]
  /** The currently active values. */
  value?: string[]
  /** Called with the next active values (in option order) when one is toggled. */
  onChange?: (value: string[]) => void
  /** Control size, forwarded to each button. */
  size?: MantineSize
  /** Stretch the group to fill its container, each option sharing the width. */
  fullWidth?: boolean
  /** Accessible name for the group. */
  'aria-label'?: string
}

const normalize = (option: string | FilterGroupOption): FilterGroupOption =>
  typeof option === 'string' ? { value: option, label: option } : option

export function FilterGroup({
  options,
  value = [],
  onChange,
  size = 'sm',
  fullWidth = false,
  'aria-label': ariaLabel,
}: FilterGroupProps) {
  const { brand } = useBrand()
  // Inactive filters: Atlas shows an accent `outline` (its `subtle` rests
  // transparent); Editorial rests on the card surface behind a hairline border.
  const restVariant = brand === 'editorial' ? 'subtle' : 'outline'
  const items = options.map(normalize)

  const toggle = (optionValue: string) => {
    const active = new Set(value)
    if (active.has(optionValue)) active.delete(optionValue)
    else active.add(optionValue)
    // Emit in option order so the result is stable regardless of click order.
    onChange?.(items.map((it) => it.value).filter((v) => active.has(v)))
  }

  return (
    <SegmentedRow role="group" aria-label={ariaLabel} fullWidth={fullWidth}>
      {items.map(({ value: optionValue, label }) => {
        const selected = value.includes(optionValue)
        return (
          <Button
            key={optionValue}
            size={size}
            variant={selected ? 'filled' : restVariant}
            accent={selected ? 'primary' : 'brand'}
            aria-pressed={selected}
            onClick={() => toggle(optionValue)}
            style={fullWidth ? { flex: 1 } : undefined}
          >
            {label}
          </Button>
        )
      })}
    </SegmentedRow>
  )
}
