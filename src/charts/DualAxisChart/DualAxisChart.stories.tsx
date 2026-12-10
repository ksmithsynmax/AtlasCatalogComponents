import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { DualAxisChart } from './DualAxisChart'

const meta = {
  title: 'Charts/Dual Axis Time Series',
  component: DualAxisChart,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={700}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof DualAxisChart>

export default meta
type Story = StoryObj<typeof meta>

/** Revenue area on the left axis, conversion-rate line on the right. */
export const Default: Story = {}

/** Edit state: pencils appear next to the title, legend, and left-axis ticks. */
export const Editable: Story = { args: { editable: true } }
