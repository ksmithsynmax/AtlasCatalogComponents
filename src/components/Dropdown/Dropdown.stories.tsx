import type { Meta, StoryObj } from '@storybook/react-vite'
import { Dropdown } from './Dropdown'

const meta = {
  title: 'Components/Dropdown',
  component: Dropdown,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: {
    label: 'Region',
    placeholder: 'Select region',
    data: ['Strait of Hormuz', 'Gulf of Oman', 'Red Sea', 'South China Sea'],
  },
} satisfies Meta<typeof Dropdown>

export default meta
type Story = StoryObj<typeof meta>

/** A labeled select with a placeholder, as used in the template filter rows. */
export const Default: Story = {}

/** Searchable, with a preselected value. */
export const Searchable: Story = {
  args: {
    searchable: true,
    defaultValue: 'Gulf of Oman',
  },
}
