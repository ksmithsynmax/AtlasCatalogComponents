import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box, Group, Paper, Stack, Text } from '@mantine/core'
import { seriesColor } from '../../charts/chartTheme'
import { token } from '../../theme'
import { Sparkline } from './Sparkline'

const meta = {
  title: 'Temporary/Sparkline',
  component: Sparkline,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={360}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof Sparkline>

export default meta
type Story = StoryObj<typeof meta>

/** A bare inline trend line. */
export const Default: Story = {}

/** Filled variant: a token color fading to transparent under the line. */
export const Area: Story = { args: { variant: 'area' } }

/** Typical usage — paired with a value in a compact stat tile. */
export const InStatTile: Story = {
  render: () => (
    <Paper withBorder bg={token.card} p={16}>
      <Stack gap={8}>
        <Group justify="space-between" align="flex-end">
          <Text fz={12} c={token.textSecondary}>
            Sessions
          </Text>
          <Text fz={22} fw={600} c={token.text} lh={1}>
            13.9K
          </Text>
        </Group>
        <Sparkline variant="area" />
      </Stack>
    </Paper>
  ),
}

/** Small multiples: the same component reused across series colors. */
export const SmallMultiples: Story = {
  render: () => (
    <Stack gap={12}>
      {[0, 1, 4].map((i) => (
        <Sparkline key={i} color={seriesColor(i)} height={36} />
      ))}
    </Stack>
  ),
}

/** Up to three named series on one shared scale (Editorial: blue, text, grey). */
export const ThreeSeries: Story = {
  args: {
    height: 64,
    series: [
      { name: 'Gulf', data: [20, 22, 21, 24, 23, 26, 25, 28, 27, 30, 32, 33] },
      { name: 'Northeast', data: [14, 15, 15, 17, 18, 19, 21, 22, 24, 25, 27, 29] },
      { name: 'West', data: [10, 10, 11, 10, 12, 11, 13, 12, 14, 13, 15, 14] },
    ],
  },
}
