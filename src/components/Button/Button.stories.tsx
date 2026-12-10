import type { Meta, StoryObj } from '@storybook/react-vite'
import { Group } from '@mantine/core'
import { Button } from './Button'

const meta = {
  title: 'Components/Button',
  component: Button,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { children: 'Button' },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

/** The default filled button — uses the brand `primary` token and button radius. */
export const Default: Story = {}

/** The Mantine variants we get for free, side by side. */
export const Variants: Story = {
  render: (args) => (
    <Group>
      <Button {...args} variant="filled">
        Filled
      </Button>
      <Button {...args} variant="outline">
        Outline
      </Button>
      <Button {...args} variant="subtle">
        Subtle
      </Button>
    </Group>
  ),
}

/** The three sizes most templates reach for. */
export const Sizes: Story = {
  render: (args) => (
    <Group align="center">
      <Button {...args} size="xs">
        Small
      </Button>
      <Button {...args} size="sm">
        Medium
      </Button>
      <Button {...args} size="md">
        Large
      </Button>
    </Group>
  ),
}
