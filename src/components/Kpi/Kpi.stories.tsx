import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { Kpi } from './Kpi'
import { KpiGroup } from './KpiGroup'

const meta = {
  title: 'Components/KPI',
  component: Kpi,
  tags: ['autodocs'],
  // Fill the preview with the themed page background; the band cells invert
  // against it (dark band on a light page, white band on a dark page).
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <Box bg="var(--color-background)" p={24}>
        <Story />
      </Box>
    ),
  ],
  args: {
    label: 'Metric 1',
    value: '20',
  },
} satisfies Meta<typeof Kpi>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/**
 * A row of KPIs. Layout follows the active brand: Atlas renders cards, Editorial
 * renders a single inverted band. Flip the Brand toolbar to compare.
 */
export const Row: Story = {
  render: () => (
    <KpiGroup
      items={[
        { label: 'Higher · 15%', value: '345' },
        { label: 'Medium · 24%', value: '536' },
        { label: 'Low, single source · 61%', value: '1,369' },
      ]}
    />
  ),
}

/** The four-metric vessel overview row. */
export const VesselOverview: Story = {
  render: () => (
    <KpiGroup
      items={[
        { label: 'Metric 1', value: '20' },
        { label: 'Metric 2', value: '10' },
        { label: 'Metric 3', value: '8' },
        { label: 'Metric 4', value: '133' },
      ]}
    />
  ),
}
