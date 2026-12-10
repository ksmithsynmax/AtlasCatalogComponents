import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { VulcanLogo } from './VulcanLogo'

const meta = {
  title: 'Logos/Vulcan',
  component: VulcanLogo,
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
} satisfies Meta<typeof VulcanLogo>

export default meta
type Story = StoryObj<typeof meta>

/** The SynMax Vulcan lockup: wordmark follows the theme text color, "VULCAN" stays brand coral. */
export const Default: Story = {}
