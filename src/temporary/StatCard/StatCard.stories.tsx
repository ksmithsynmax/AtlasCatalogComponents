import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { seriesColor } from '../../charts/chartTheme'
import { StatCard } from './StatCard'

const meta = {
  title: 'Temporary/Stat Card',
  component: StatCard,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={420}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof StatCard>

export default meta
type Story = StoryObj<typeof meta>

/** A headline metric with its trend line — no delta badge. */
export const Default: Story = {}

/** With a down delta badge (error token + down arrow). */
export const Down: Story = { args: { delta: -1.54, deltaPercent: -1.39 } }

/** Positive change: the delta chip and arrow flip to the success token. */
export const Up: Story = {
  args: {
    title: 'Throughput, 90 days',
    value: '2.41',
    unit: 'M bbl/d',
    delta: 0.08,
    deltaPercent: 3.42,
    high: '2.52',
    low: '2.18',
    sparklineColor: seriesColor(4),
    data: [20, 18, 22, 21, 24, 23, 26, 25, 28, 27, 30, 32],
  },
}

/** Edit state: the ChartCard pencil appears next to the title. */
export const Editable: Story = { args: { editable: true } }
