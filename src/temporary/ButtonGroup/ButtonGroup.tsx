import { Button as MantineButton, type MantineSize } from '@mantine/core'
import { Button } from '../../components/Button'
import { useBrand } from '../../ThemeProvider'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * button group don't break. Some of these may not be part of the long-term system.
 *
 * A single-select segmented control where exactly one option is active. Built on
 * the catalog {@link Button} (so it inherits the brand accent, radius, and hover).
 *
 * The presentation is brand-aware:
 * - **Atlas** — attached buttons (`Button.Group`); active = `filled`, rest = `outline`.
 * - **Editorial** — detached buttons with a gap; active = `filled` (solid monochrome),
 *   rest = `subtle` (card fill + hairline neutral border).
 */
export interface ButtonGroupOption {
  value: string
  label: string
}

export interface ButtonGroupProps {
  /** Options — either plain strings (value === label) or `{ value, label }`. */
  options: (string | ButtonGroupOption)[]
  /** The currently selected value. */
  value?: string
  /** Called with the option's value when a button is pressed. */
  onChange?: (value: string) => void
  /** Control size, forwarded to each button. */
  size?: MantineSize
  /** Stretch the group to fill its container, each option sharing the width. */
  fullWidth?: boolean
}

const normalize = (option: string | ButtonGroupOption): ButtonGroupOption =>
  typeof option === 'string' ? { value: option, label: option } : option

export function ButtonGroup({ options, value, onChange, size = 'sm', fullWidth = false }: ButtonGroupProps) {
  const { brand } = useBrand()
  const editorial = brand === 'editorial'

  const buttons = options.map((option) => {
    const { value: optionValue, label } = normalize(option)
    const selected = optionValue === value
    // Editorial: unselected uses `subtle` (card + hairline border); Atlas: `outline`.
    const restVariant = editorial ? 'subtle' : 'outline'
    return (
      <Button
        key={optionValue}
        size={size}
        variant={selected ? 'filled' : restVariant}
        aria-pressed={selected}
        onClick={() => onChange?.(optionValue)}
        style={fullWidth ? { flex: 1 } : undefined}
      >
        {label}
      </Button>
    )
  })

  // Editorial shows detached buttons with a gap; Atlas keeps them attached.
  if (editorial) {
    return (
      <div style={{ display: 'flex', gap: 8, width: fullWidth ? '100%' : undefined }}>{buttons}</div>
    )
  }

  return (
    <MantineButton.Group style={fullWidth ? { display: 'flex', width: '100%' } : undefined}>
      {buttons}
    </MantineButton.Group>
  )
}
