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

/** Edit state: the ChartCard pencil appears next to the title (Atlas). */
export const Editable: Story = { args: { editable: true } }

/** A real alert: a red-square warning line (Editorial). The change tag stays
 *  never-red — here it's a neutral zero. */
export const Warning: Story = {
  args: {
    title: 'Storage · 30 days',
    value: '3,214',
    unit: 'Bcf',
    delta: 0,
    deltaPercent: 0,
    high: '',
    low: '',
    warning: 'Below the 5-year minimum for this week',
    data: [30, 28, 26, 27, 24, 22, 23, 20, 21, 19, 18, 17],
  },
}

/** No-data state: a dash and a "since when" note, no sparkline (Editorial). */
export const NoData: Story = {
  args: {
    title: 'LNG feedgas · 30 days',
    noReadingSince: 'No reading since 12 Dec',
  },
}
