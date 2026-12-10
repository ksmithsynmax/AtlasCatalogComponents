import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { StackedAreaChart } from './StackedAreaChart'

const meta = {
  title: 'Charts/Stacked Area',
  component: StackedAreaChart,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={700}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof StackedAreaChart>

export default meta
type Story = StoryObj<typeof meta>

/** Four infrastructure cost series summed per month. */
export const Default: Story = {}

/** Edit state: pencils appear next to the title, legend, and every axis tick. */
export const Editable: Story = { args: { editable: true } }
