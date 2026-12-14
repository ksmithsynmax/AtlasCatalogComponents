import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { SearchMd } from '@untitledui/icons'
import { Input } from './Input'

const meta = {
  title: 'Temporary/Input',
  component: Input,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { placeholder: 'Search vessels…' },
  decorators: [
    (Story) => (
      <Box maw={360}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

/** A bare text input — radius follows the brand (square Editorial, rounded Atlas). */
export const Default: Story = {}

/** With a label and helper description. */
export const WithLabel: Story = {
  args: { label: 'Vessel name', description: 'Search by IMO or name' },
}

/** With a leading icon. */
export const WithIcon: Story = {
  args: { leftSection: <SearchMd width={16} height={16} /> },
}

/** Error state. */
export const WithError: Story = {
  args: { label: 'Vessel name', error: 'No vessel matches that IMO', defaultValue: '000000' },
}
