import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack, Text } from '@mantine/core'
import { Divider, type DividerColor } from './Divider'

const meta = {
  title: 'Components/Divider',
  component: Divider,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'inline-radio', options: [undefined, 'thin', 'thick'] },
    color: { control: 'inline-radio', options: ['default', 'secondary'] },
  },
} satisfies Meta<typeof Divider>

export default meta
type Story = StoryObj<typeof meta>

/** The brand's default weight. */
export const Default: Story = {}

/** 1px muted line. */
export const Thin: Story = { args: { variant: 'thin' } }

/** 2px text-colored rule. */
export const Thick: Story = { args: { variant: 'thick' } }

/** The two rule colors: default (text) and secondary (muted). */
const COLORS: DividerColor[] = ['default', 'secondary']

export const Colors: Story = {
  render: (args) => (
    <Stack gap="lg">
      {COLORS.map((color) => (
        <div key={color}>
          <Text fz="xs" c="var(--color-text-secondary)" mb={4} tt="capitalize">
            {color}
          </Text>
          <Divider {...args} color={color} />
        </div>
      ))}
    </Stack>
  ),
}
