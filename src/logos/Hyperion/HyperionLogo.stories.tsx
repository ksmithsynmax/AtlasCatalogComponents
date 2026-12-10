import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { HyperionLogo } from './HyperionLogo'

const meta = {
  title: 'Logos/Hyperion',
  component: HyperionLogo,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box style={{ color: 'var(--color-text)' }}>
        <Story />
      </Box>
    ),
  ],
  args: { height: 48 },
} satisfies Meta<typeof HyperionLogo>

export default meta
type Story = StoryObj<typeof meta>

/** The SynMax Hyperion lockup: wordmark follows the theme text color, "HYPERION" stays brand green. */
export const Default: Story = {}
