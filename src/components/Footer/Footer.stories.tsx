import type { Meta, StoryObj } from '@storybook/react-vite'
import { Footer } from './Footer'

const meta = {
  title: 'Components/Footer',
  component: Footer,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
} satisfies Meta<typeof Footer>

export default meta
type Story = StoryObj<typeof meta>

/** The full-width site footer — copyright left, contact cluster right. */
export const Default: Story = {}

/** Custom contact details. */
export const CustomContact: Story = {
  args: {
    email: 'sales@synmax.com',
    website: { label: 'synmax.com/atlas', href: 'https://synmax.com/atlas' },
  },
}
