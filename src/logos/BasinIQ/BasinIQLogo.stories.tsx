import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { BasinIQLogo } from './BasinIQLogo'

const meta = {
  title: 'Logos/BasinIQ',
  component: BasinIQLogo,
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
} satisfies Meta<typeof BasinIQLogo>

export default meta
type Story = StoryObj<typeof meta>

/** The SynMax BasinIQ lockup: wordmark follows the theme text color, "BasinIQ" stays brand lime. */
export const Default: Story = {}
