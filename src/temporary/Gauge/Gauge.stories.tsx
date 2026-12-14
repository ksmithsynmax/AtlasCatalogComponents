import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { seriesColor } from '../../charts/chartTheme'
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

/** Edit state: a pencil appears next to the title. */
export const Editable: Story = { args: { editable: true } }

/** A different scale, unit, and series color. */
export const Score: Story = {
  args: { title: 'Confidence', value: 7.4, max: 10, unit: '', label: 'Score', color: seriesColor(4) },
}
