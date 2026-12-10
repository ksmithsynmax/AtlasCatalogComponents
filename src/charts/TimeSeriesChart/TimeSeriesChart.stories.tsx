import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { TimeSeriesChart } from './TimeSeriesChart'

const meta = {
  title: 'Charts/Time Series',
  component: TimeSeriesChart,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={700}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof TimeSeriesChart>

export default meta
type Story = StoryObj<typeof meta>

/** Three traffic sources over ~11 weeks — one line per series color. */
export const Default: Story = {}

/** Edit state: pencils appear next to the title, legend, and every axis tick. */
export const Editable: Story = { args: { editable: true } }
