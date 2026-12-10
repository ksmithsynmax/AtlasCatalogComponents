import type { Meta, StoryObj } from '@storybook/react-vite'
import { VesselOfInterest } from './VesselOfInterest'

const meta = {
  title: 'Templates/Vessel of Interest',
  component: VesselOfInterest,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
} satisfies Meta<typeof VesselOfInterest>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The starting Vessel of Interest page (read view): the Header, then a "Vessel
 * overview" section wrapping the Playback as an empty track ready to load.
 * Toggle Brand / color scheme in the toolbar to restyle the whole template.
 */
export const Default: Story = {}

/**
 * Edit state: the Header's pencils / branding / background menu and the
 * section's title / subtitle pencils all appear.
 */
export const Editable: Story = {
  args: { editable: true },
}
