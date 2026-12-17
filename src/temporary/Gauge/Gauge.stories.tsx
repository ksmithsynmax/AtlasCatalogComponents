import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { Gauge } from './Gauge'

const meta = {
  title: 'Temporary/Gauge',
  component: Gauge,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={420}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof Gauge>

export default meta
type Story = StoryObj<typeof meta>

/** A half-circle gauge with the figure in the center. */
export const Default: Story = {}

/** Comfortably below the limit — blue fill, grey tick, "Limit 85%". */
export const InRange: Story = {
  args: { title: 'Capacity', value: 68, limit: 85, label: 'Utilization' },
}

/** Close to the limit — adds an orange square and a "points below" line. */
export const NearLimit: Story = {
  args: { title: 'Capacity', value: 81, limit: 85, label: 'Utilization' },
}

/** Past the limit — only the excess is red, with a red square and "points above". */
export const OverLimit: Story = {
  args: { title: 'Capacity', value: 92, limit: 85, label: 'Utilization' },
}

/** No reading — an empty track, a dash, and a context line. */
export const NoData: Story = {
  args: { title: 'Capacity', value: null, limit: 85, label: 'Utilization', noDataLabel: 'No reading since 12 Dec' },
}

/** The compact linear meter for lists and tight spaces. */
export const LinearMeter: Story = {
  args: { title: 'Capacity', value: 92, limit: 85, label: 'Utilization', variant: 'linear' },
}

/** Edit state: a pencil appears next to the title. */
export const Editable: Story = { args: { editable: true } }

/** A different scale and unit (primary color, like the rest). */
export const Score: Story = {
  args: { title: 'Confidence', value: 7.4, max: 10, unit: '', label: 'Score' },
}
