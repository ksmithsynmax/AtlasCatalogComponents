import { UnstyledButton } from '@mantine/core'
import { useBrand } from '../../../ThemeProvider'
import classes from './FilterPills.module.css'

export interface FilterPillsProps<T extends string> {
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string }[]
  /** `xs` for tight spaces such as side panels. */
  size?: 'sm' | 'xs'
  'aria-label'?: string
}

/** Quiet pill filters, e.g. All / Dark / Spoofing. The active pill gets an outlined hover fill. */
export function FilterPills<T extends string>({ value, onChange, options, size = 'sm', ...props }: FilterPillsProps<T>) {
  const { brand } = useBrand()
  // Editorial is boxy: square the pills instead of the soft default radius.
  const radius = brand === 'editorial' ? '0' : 'var(--atlas-pill-radius)'
  return (
    <div className={classes.root} role="radiogroup" aria-label={props['aria-label']} data-size={size}>
      {options.map((option) => (
        <UnstyledButton
          key={option.value}
          className={classes.pill}
          style={{ borderRadius: radius }}
          role="radio"
          aria-checked={option.value === value}
          data-active={option.value === value || undefined}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </UnstyledButton>
      ))}
    </div>
  )
}
