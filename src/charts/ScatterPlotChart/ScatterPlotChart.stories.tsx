import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { ScatterPlotChart } from './ScatterPlotChart'

const meta = {
  title: 'Charts/Scatter Plot',
  component: ScatterPlotChart,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={700}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof ScatterPlotChart>

export default meta
type Story = StoryObj<typeof meta>

/** Two labelled segments of points, one series color each. */
export const Default: Story = {}

/** Edit state: pencils appear next to the title, legend, and every axis tick. */
export const Editable: Story = { args: { editable: true } }
