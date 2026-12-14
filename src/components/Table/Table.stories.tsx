import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Table } from './Table'

const columns = [
  { key: 'c1', label: 'Label 1', tone: 'mono' as const },
  { key: 'c2', label: 'Label 2', tone: 'strong' as const },
  { key: 'c3', label: 'Label 3', tone: 'link' as const },
  { key: 'c4', label: 'Label 4', align: 'right' as const, tone: 'strong' as const },
]

const row = (n: number): Record<string, string> => ({
  c1: `Value ${n}`,
  c2: `Value ${n}`,
  c3: `Value ${n}`,
  c4: `Value ${n}`,
})

const rows = [row(1), row(2), row(3), row(4), row(5)]

/** The builder/editor affordances — pencils, trash, add controls, and the
 *  per-cell quick edit. Grouped so only the Editable story opts into them. */
const editHandlers = {
  onEditTitle: fn(),
  onOpenMenu: fn(),
  onAddRow: fn(),
  onAddColumn: fn(),
  onDuplicate: fn(),
  onEditColumn: fn(),
  onDeleteColumn: fn(),
  onDeleteRow: fn(),
  onEditCell: fn(),
}

const meta = {
  title: 'Components/Table',
  component: Table,
  tags: ['autodocs'],
  args: {
    title: 'Table 7',
    columns,
    // Report (Editorial) display fields + paging (read-view features).
    count: '12',
    caption: 'Optional caption describing the table.',
    rowRangeLabel: 'Rows 1–5 of 12',
    onPrevious: fn(),
    onNext: fn(),
  },
} satisfies Meta<typeof Table>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Read view — one dataset, restyled by brand: Atlas renders the builder card,
 * Editorial the clean report layout. No editing affordances. Toggle Brand /
 * color scheme in the toolbar to compare.
 */
export const Default: Story = {
  args: { rows },
}

/**
 * Edit state: supplying the builder handlers reveals the title pencil, options
 * menu, add row / column, duplicate, per-column edit / delete, per-row delete,
 * and the per-cell quick-edit pencil (hover a cell). Works in both brands.
 */
export const Editable: Story = {
  args: { rows, ...editHandlers },
}

/** Empty state — four blank rows with "—" placeholders. */
export const Empty: Story = {
  args: {
    rows: [{}, {}, {}, {}],
  },
}
