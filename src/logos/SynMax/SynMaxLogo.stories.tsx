import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { SynMaxLogo } from './SynMaxLogo'

const meta = {
  title: 'Logos/SynMax',
  component: SynMaxLogo,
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
} satisfies Meta<typeof SynMaxLogo>

export default meta
type Story = StoryObj<typeof meta>

/** The SynMax wordmark, following the theme text color (dark/light aware). */
export const Default: Story = {}
