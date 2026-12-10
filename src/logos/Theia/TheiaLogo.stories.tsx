import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { TheiaLogo } from './TheiaLogo'

const meta = {
  title: 'Logos/Theia',
  component: TheiaLogo,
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
} satisfies Meta<typeof TheiaLogo>

export default meta
type Story = StoryObj<typeof meta>

/** The SynMax Theia lockup: wordmark follows the theme text color, "THEIA" stays brand blue. */
export const Default: Story = {}
