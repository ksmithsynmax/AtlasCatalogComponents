import type { ReactNode } from 'react'
import { Tabs as MantineTabs } from '@mantine/core'
import { useBrand } from '../../ThemeProvider'
import classes from './Tabs.module.css'

export interface TabItem {
  /** Stable value reported by `onChange`. */
  value: string
  /** Visible tab label. */
  label: ReactNode
  /** Optional left-aligned icon element. */
  icon?: ReactNode
}

export interface TabsProps {
  /** The tabs to render, left to right (or top to bottom when vertical). */
  items: TabItem[]
  /** Controlled active value. Omit for uncontrolled (see `defaultValue`). */
  value?: string | null
  /** Initial active value when uncontrolled. Defaults to the first item. */
  defaultValue?: string
  /** Fired with the newly-selected value. */
  onChange?: (value: string | null) => void
  /** Lay the tabs out in a row (default) or a column. */
  orientation?: 'horizontal' | 'vertical'
}

/**
 * Tabs — a thin wrapper over Mantine's `Tabs` that takes a simple `items` list,
 * styled per brand from our tokens (so toggling Brand / color scheme restyles
 * it):
 *
 * - **Atlas** renders outlined pill tabs: a neutral border + secondary text,
 *   with the active tab switching to the `primary` token for its border + text.
 * - **Editorial** renders boxed/segmented tabs: detached square boxes (card fill +
 *   hairline border), the active one a solid monochrome block with an inverted label.
 *
 * Pass `orientation="vertical"` to stack the tabs in a column instead of a row.
 * A starting point; the panel/content wiring can come later as we iterate.
 */
export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  orientation = 'horizontal',
}: TabsProps) {
  const { brand } = useBrand()
  const atlas = brand === 'atlas'

  return (
    <MantineTabs
      value={value}
      defaultValue={defaultValue ?? items[0]?.value}
      onChange={onChange}
      orientation={orientation}
      // Both brands use pill chips; the per-brand class drives the look (Atlas =
      // rounded outline, Editorial = boxed/segmented).
      variant="pills"
      classNames={{ tab: atlas ? classes.atlasTab : classes.editorialTab }}
    >
      <MantineTabs.List>
        {items.map((it) => (
          <MantineTabs.Tab key={it.value} value={it.value} leftSection={it.icon}>
            {it.label}
          </MantineTabs.Tab>
        ))}
      </MantineTabs.List>
    </MantineTabs>
  )
}
