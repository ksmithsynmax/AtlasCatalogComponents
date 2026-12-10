import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { BarChart } from './BarChart'

const meta = {
  title: 'Charts/Bar Chart',
  component: BarChart,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={700}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof BarChart>

export default meta
type Story = StoryObj<typeof meta>

/** New vs returning visitors per month, grouped with rounded tops. */
export const Default: Story = {}

/** Edit state: pencils appear next to the title, legend, and every axis tick. */
export const Editable: Story = { args: { editable: true } }
