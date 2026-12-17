import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box, Stack, Text } from '@mantine/core'
import { SegmentedControl, type SegmentedControlProps } from './SegmentedControl'
import { FilterGroup, type FilterGroupProps } from './FilterGroup'

/**
 * Two sibling controls that share one segmented look but model different
 * choices:
 *
 * - **SegmentedControl** — single-select (a radio group): exactly one option is
 *   always active. Selected takes the brand-accent fill.
 * - **FilterGroup** — multi-select (toggle filters): any number active at once.
 *   Active options take the brand-blue `primary` fill.
 *
 * Both are brand-aware and token-driven; switch the Brand / color-scheme
 * toolbars to see Atlas vs Editorial.
 */
const meta = {
  title: 'Temporary/Button Group',
  component: SegmentedControl,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { options: ['1D', '1W', '1M', '1Y'] },
  decorators: [
    (Story) => (
      <Box maw={460}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof SegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

/** Single-select: a time-range toggle (interactive). */
function SingleDemo(args: SegmentedControlProps) {
  const [value, setValue] = useState(args.value ?? '1W')
  return <SegmentedControl {...args} value={value} onChange={setValue} aria-label="Time range" />
}

export const Single: Story = {
  args: { options: ['1D', '1W', '1M', '1Y'], value: '1W' },
  render: (args) => <SingleDemo {...args} />,
}

/** Multi-select filters (interactive) — active chips use the brand-blue fill. */
function MultiDemo(args: FilterGroupProps) {
  const [value, setValue] = useState<string[]>(args.value ?? ['high', 'med'])
  return <FilterGroup {...args} value={value} onChange={setValue} aria-label="Confidence" />
}

export const Multi: Story = {
  render: () => (
    <MultiDemo
      options={[
        { value: 'high', label: 'Higher' },
        { value: 'med', label: 'Medium' },
        { value: 'low', label: 'Low' },
      ]}
    />
  ),
}

/** The two side by side, for comparison. */
export const SingleVsMulti: Story = {
  render: () => (
    <Stack gap="lg">
      <Stack gap={6}>
        <Text fz="xs" c="dimmed" tt="uppercase">
          Single choice
        </Text>
        <SingleDemo options={['1D', '1W', '1M', '1Y']} value="1W" />
      </Stack>
      <Stack gap={6}>
        <Text fz="xs" c="dimmed" tt="uppercase">
          Multi-select · brand blue
        </Text>
        <MultiDemo
          options={[
            { value: 'high', label: 'Higher' },
            { value: 'med', label: 'Medium' },
            { value: 'low', label: 'Low' },
          ]}
        />
      </Stack>
    </Stack>
  ),
}

/** Stretched to fill its container. */
export const FullWidth: Story = {
  args: { options: ['Map', 'Table', 'Chart'], value: 'Map', fullWidth: true },
  render: (args) => <SingleDemo {...args} />,
}
