import type { Meta, StoryObj } from '@storybook/react-vite'
import { AreaOfInterest } from './AreaOfInterest'

const meta = {
  title: 'Templates/Area of Interest',
  component: AreaOfInterest,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
} satisfies Meta<typeof AreaOfInterest>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The starting Area of Interest page: the Header, then an "Area overview"
 * section holding the headline KPIs and the area map. Toggle Brand / color
 * scheme in the toolbar to restyle the whole template.
 */
export const Default: Story = {}
