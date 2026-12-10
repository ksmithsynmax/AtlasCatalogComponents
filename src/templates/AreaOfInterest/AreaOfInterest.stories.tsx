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
 * The starting Area of Interest page (read view): the Header, then an "Area
 * overview" section holding the headline KPIs and the area map. Toggle Brand /
 * color scheme in the toolbar to restyle the whole template.
 */
export const Default: Story = {}

/**
 * Edit state: the Header's pencils / branding / background menu and the
 * section's title / subtitle pencils all appear.
 */
export const Editable: Story = {
  args: { editable: true },
}
