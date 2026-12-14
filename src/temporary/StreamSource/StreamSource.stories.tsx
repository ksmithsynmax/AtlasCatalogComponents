import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { StreamSource } from './StreamSource'

const meta = {
  title: 'Temporary/Stream Source',
  component: StreamSource,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={560}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof StreamSource>

export default meta
type Story = StoryObj<typeof meta>

/** Press the button to simulate streaming 10 days of regional gas output into `gas_ticks`. */
export const Default: Story = {}

/** A smaller push into a different table. */
export const CustomTable: Story = {
  args: { tableName: 'vessel_pings', rowTarget: 240, label: 'Backfill 2 days of vessel pings' },
}
