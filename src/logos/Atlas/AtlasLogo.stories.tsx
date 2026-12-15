import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { AtlasLogo } from './AtlasLogo'

const meta = {
  title: 'Logos/Atlas',
  component: AtlasLogo,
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
} satisfies Meta<typeof AtlasLogo>

export default meta
type Story = StoryObj<typeof meta>

/** The SynMax Atlas lockup: wordmark follows the theme text color, "Atlas" stays brand teal. */
export const Default: Story = {}
