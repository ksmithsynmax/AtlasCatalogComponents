import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { Grid } from './Grid'

const meta = {
  title: 'Temporary/Grid',
  component: Grid,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={760}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof Grid>

export default meta
type Story = StoryObj<typeof meta>

/** Region × day: each cell shaded above (green) / below (red) its row's weekly average. */
export const Default: Story = {}

/** Edit state: the ChartCard pencil appears next to the title. */
export const Editable: Story = { args: { editable: true } }
