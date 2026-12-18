import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box, Stack } from '@mantine/core'
import { Status } from './Status'

const meta = {
  title: 'Temporary/Status',
  component: Status,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={360}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof Status>

export default meta
type Story = StoryObj<typeof meta>

/** A single light — green here (value is above the "good" threshold). */
export const Default: Story = {}

/** All three tones: green = success, yellow = warning, red = error. */
export const AllTones: Story = {
  render: () => (
    <Stack gap={12}>
      <Status tone="success" label="US output · rising" />
      <Status tone="warning" label="US output · flat" />
      <Status tone="error" label="US output · falling" />
    </Stack>
  ),
}

/** Filled-pill variant, tinted with the resolved tone. */
export const Badge: Story = {
  render: () => (
    <Stack gap={12} align="flex-start">
      <Status variant="badge" tone="success" label="Operational" />
      <Status variant="badge" tone="warning" label="Degraded" />
      <Status variant="badge" tone="error" label="Outage" />
    </Stack>
  ),
}

/** Tone derived from a value + thresholds (week-on-week change, %). */
export const FromThresholds: Story = {
  args: { value: -1.1, thresholds: { good: 0, warn: -2 }, label: 'WoW change: -1.1%' },
}

/** Editorial status line (lists): an 8px square + the state word, always shown. */
export const StatusLine: Story = {
  render: () => (
    <Stack gap={12} align="flex-start">
      <Status state="operational" />
      <Status state="degraded" />
      <Status state="outage" />
      <Status state="notMonitored" />
      <Status state="streaming" />
    </Stack>
  ),
}

/** Editorial status tag (tables / headers): outlined box with the square inside. */
export const StatusTag: Story = {
  render: () => (
    <Stack gap={12} align="flex-start">
      <Status variant="tag" state="operational" />
      <Status variant="tag" state="degraded" />
      <Status variant="tag" state="outage" />
      <Status variant="tag" state="notMonitored" />
    </Stack>
  ),
}

/** Editorial trend (not status): rising / flat / falling arrows, never red. */
export const Trend: Story = {
  render: () => (
    <Stack gap={12} align="flex-start">
      <Status trend="rising" label="US output · rising" />
      <Status trend="flat" label="US output · flat" />
      <Status trend="falling" label="US output · falling" />
    </Stack>
  ),
}

/** Editorial trend with a figure (week-on-week change). */
export const TrendWithFigure: Story = {
  render: () => (
    <Stack gap={12} align="flex-start">
      <Status trend="falling" label="WoW change" figure="−1.1%" />
      <Status trend="rising" label="WoW change" figure="+2.4%" />
    </Stack>
  ),
}
