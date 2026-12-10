import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { DonutChart } from './DonutChart'

const meta = {
  title: 'Charts/Donut Chart',
  component: DonutChart,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={700}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof DonutChart>

export default meta
type Story = StoryObj<typeof meta>

/** Share of sessions by source, with the total in the center. */
export const Default: Story = {}

/** Edit state: pencils appear next to the title and legend labels. */
export const Editable: Story = { args: { editable: true } }
