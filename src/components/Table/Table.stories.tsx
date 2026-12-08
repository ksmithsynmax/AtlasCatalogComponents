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

const meta = {
  title: 'Components/Table',
  component: Table,
  tags: ['autodocs'],
  args: {
    title: 'Table 7',
    columns,
    // Report (Editorial) fields.
    count: '12',
    caption: 'Optional caption describing the table.',
    rowRangeLabel: 'Rows 1–5 of 12',
    onPrevious: fn(),
    onNext: fn(),
    // Builder (Atlas) affordances — pencils/trash/add controls.
    onEditTitle: fn(),
    onOpenMenu: fn(),
    onAddRow: fn(),
    onAddColumn: fn(),
    onDuplicate: fn(),
    onEditColumn: fn(),
    onDeleteColumn: fn(),
    onDeleteRow: fn(),
  },
} satisfies Meta<typeof Table>

export default meta
type Story = StoryObj<typeof meta>

/**
 * One dataset, restyled by brand: Atlas renders the editable builder card,
 * Editorial renders the clean report layout.
 */
export const Default: Story = {
  args: {
    rows: [row(1), row(2), row(3), row(4), row(5)],
  },
}

/** Empty state — four blank rows with "—" placeholders. */
export const Empty: Story = {
  args: {
    rows: [{}, {}, {}, {}],
  },
}
