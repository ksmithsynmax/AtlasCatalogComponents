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

/** Region × day: each cell shaded by how it compares to its row's weekly average. */
export const Default: Story = {}

/** A "no data" cell (Southeast, 12-08) renders an italic placeholder, no shading. */
export const WithNoData: Story = {
  args: {
    data: [
      [43.91, 43.32, 43.46, 43.4, 43.43, 42.64, 42.33],
      [36.46, 36, 36.14, 36.27, 36.66, 36.85, 36.28],
      [20.96, 21.09, 21.1, 20.89, 20.31, 20.34, 20.28],
      [10.55, 10.51, 10.44, 10.59, 10.55, 10.65, 10.48],
      [0.27, 0.27, 0.27, 0.27, null, 0.27, 0.27],
    ],
  },
}

/** Edit state: the ChartCard pencil appears next to the title (Atlas). */
export const Editable: Story = { args: { editable: true } }
