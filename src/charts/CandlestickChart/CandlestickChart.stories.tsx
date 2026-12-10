import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { CandlestickChart } from './CandlestickChart'

const meta = {
  title: 'Charts/Candlestick',
  component: CandlestickChart,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={700}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof CandlestickChart>

export default meta
type Story = StoryObj<typeof meta>

/** OHLC price with up/down candles colored by the success and error tokens. */
export const Default: Story = {}

/** Edit state: pencils appear next to the title, legend, and every axis tick. */
export const Editable: Story = { args: { editable: true } }
