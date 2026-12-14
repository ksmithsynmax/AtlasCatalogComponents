import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '@mantine/core'
import { fn } from 'storybook/test'
import { KpiGroup } from '../Kpi/KpiGroup'
import { Section } from './Section'

/** Editor affordances (title / subtitle pencils + ⋯ menu). Grouped so only the
 *  Editable story opts into them; the rest stay clean read views. */
const editHandlers = {
  onEditTitle: fn(),
  onEditSubtitle: fn(),
  onOpenMenu: fn(),
}

const meta = {
  title: 'Components/Section',
  component: Section,
  tags: ['autodocs'],
  args: {
    title: 'The underlying data',
    subtitle: 'What this section covers',
    showTitle: true,
    showSubtitle: true,
    // Optional right-aligned header action.
    action: (
      <Button variant="default" size="sm">
        Export all as CSV
      </Button>
    ),
  },
} satisfies Meta<typeof Section>

export default meta
type Story = StoryObj<typeof meta>

/** Empty section: the dashed "Drop a component" placeholder, as in the editor. */
export const Default: Story = {}

/** A section holding a component — here a KPI group. Any component can go inside. */
export const WithContent: Story = {
  args: {
    children: (
      <KpiGroup
        items={[
          { label: 'Label 1', value: 'Value 1' },
          { label: 'Label 2', value: 'Value 2' },
          { label: 'Label 3', value: 'Value 3' },
          { label: 'Label 4', value: 'Value 4' },
        ]}
      />
    ),
  },
}

/**
 * Edit state: supplying the editor handlers reveals the title / subtitle pencils
 * and the ⋯ options menu. Works in both brands — Atlas card and Editorial header.
 */
export const Editable: Story = {
  args: { ...editHandlers },
}

/** Title and subtitle toggled off (the editor hides them); just the content area. */
export const TitlesOff: Story = {
  args: {
    showTitle: false,
    showSubtitle: false,
  },
}
