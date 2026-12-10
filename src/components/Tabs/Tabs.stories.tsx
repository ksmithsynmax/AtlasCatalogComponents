import type { Meta, StoryObj } from '@storybook/react-vite'
import { Tabs } from './Tabs'

const meta = {
  title: 'Components/Tabs',
  component: Tabs,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: {
    items: [
      { value: 'overview', label: 'Overview' },
      { value: 'activity', label: 'Activity' },
      { value: 'detections', label: 'Detections' },
    ],
  },
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

/** Three tabs, first active by default. The indicator uses the brand `primary`. */
export const Default: Story = {}

/** The same tabs stacked in a column via `orientation="vertical"`. */
export const Vertical: Story = {
  args: { orientation: 'vertical' },
}
