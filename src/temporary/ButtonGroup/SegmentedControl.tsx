import { useRef, type KeyboardEvent } from 'react'
import { type MantineSize } from '@mantine/core'
import { Button } from '../../components/Button'
import { useBrand } from '../../ThemeProvider'
import { SegmentedRow } from './SegmentedRow'

/**
 * TEMPORARY COMPONENT — kept so existing dashboards keep working while we
 * settle the long-term API.
 *
 * SegmentedControl — a **single-select** control where exactly one option is
 * always active (a time range, unit, or view). It's a radio group: you can
 * switch the selection but never clear it, so it tracks a single `value`.
 *
 * Presentation is brand-aware and entirely token-driven, built on the catalog
 * {@link Button}: the selected option takes the solid brand-accent fill
 * (`filled` — Editorial ink, Atlas teal), the rest rest on the card surface
 * behind a hairline border (`subtle`). Options are attached and share borders.
 *
 * Accessibility: `role="radiogroup"` with `role="radio"` + `aria-checked`
 * children, roving `tabIndex`, and Arrow-key navigation between options.
 */
export interface SegmentedControlOption {
  value: string
  label: string
}

export interface SegmentedControlProps {
  /** Options — either plain strings (value === label) or `{ value, label }`. */
  options: (string | SegmentedControlOption)[]
  /** The currently selected value. */
  value?: string
  /** Called with the option's value when a different option is chosen. */
  onChange?: (value: string) => void
  /** Control size, forwarded to each button. */
  size?: MantineSize
  /** Stretch the group to fill its container, each option sharing the width. */
  fullWidth?: boolean
  /** Accessible name for the group. */
  'aria-label'?: string
}

const normalize = (option: string | SegmentedControlOption): SegmentedControlOption =>
  typeof option === 'string' ? { value: option, label: option } : option

export function SegmentedControl({
  options,
  value,
  onChange,
  size = 'sm',
  fullWidth = false,
  'aria-label': ariaLabel,
}: SegmentedControlProps) {
  const { brand } = useBrand()
  // Unselected options: Atlas shows an accent `outline` (its `subtle` rests
  // transparent); Editorial rests on the card surface behind a hairline border.
  const restVariant = brand === 'editorial' ? 'subtle' : 'outline'
  const items = options.map(normalize)
  const groupRef = useRef<HTMLDivElement>(null)

  // Arrow keys move the selection to the adjacent option and focus it, wrapping
  // at the ends — the expected radiogroup keyboard model.
  const move = (dir: 1 | -1) => {
    const idx = items.findIndex((it) => it.value === value)
    if (idx < 0) return
    const next = (idx + dir + items.length) % items.length
    onChange?.(items[next].value)
    groupRef.current?.querySelectorAll<HTMLButtonElement>('button')[next]?.focus()
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      move(1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      move(-1)
    }
  }

  return (
    <SegmentedRow
      ref={groupRef}
      role="radiogroup"
      aria-label={ariaLabel}
      fullWidth={fullWidth}
      onKeyDown={onKeyDown}
    >
      {items.map(({ value: optionValue, label }) => {
        const selected = optionValue === value
        return (
          <Button
            key={optionValue}
            size={size}
            variant={selected ? 'filled' : restVariant}
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange?.(optionValue)}
            style={fullWidth ? { flex: 1 } : undefined}
          >
            {label}
          </Button>
        )
      })}
    </SegmentedRow>
  )
}
