import type { Meta, StoryObj } from '@storybook/react-vite'
import { WelcomeCard } from './WelcomeCard'

const meta = {
  title: 'Components/WelcomeCard',
  component: WelcomeCard,
  tags: ['autodocs'],
  args: {
    title: 'Atlas Catalog',
    description:
      'A starter component built with Mantine and documented in Storybook.',
    badge: 'New',
    buttonLabel: 'Get started',
  },
} satisfies Meta<typeof WelcomeCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithoutBadge: Story = {
  args: {
    badge: undefined,
  },
}

export const CustomContent: Story = {
  args: {
    title: 'Design System',
    description: 'Reusable, themeable building blocks for your product.',
    badge: 'Beta',
    buttonLabel: 'Explore',
  },
}
