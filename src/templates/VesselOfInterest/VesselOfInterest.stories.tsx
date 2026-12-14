import type { Meta, StoryObj } from '@storybook/react-vite'
import { VesselOfInterest, vesselOfInterestDefaults } from './VesselOfInterest'

const meta = {
  title: 'Templates/Vessel of Interest',
  component: VesselOfInterest,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  // Pre-fill the Controls panel with the real content so every text field is
  // editable from the start; `editable` stays off for the clean read view.
  args: { editable: false, ...vesselOfInterestDefaults },
  argTypes: {
    editable: { control: 'boolean', table: { category: 'State' } },
    category: { control: 'text', table: { category: 'Header' } },
    title: { control: 'text', table: { category: 'Header' } },
    description: { control: 'text', table: { category: 'Header' } },
    overviewTitle: { control: 'text', table: { category: 'Vessel overview' } },
    overviewSubtitle: { control: 'text', table: { category: 'Vessel overview' } },
    playbackTitle: { control: 'text', table: { category: 'Playback canvas' } },
    playbackSubtitle: { control: 'text', table: { category: 'Playback canvas' } },
  },
} satisfies Meta<typeof VesselOfInterest>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The starting Vessel of Interest page (read view): the Header, then a "Vessel
 * overview" section wrapping the Playback as an empty track ready to load.
 *
 * Edit the narrative live from the **Controls** panel — the Header text, the
 * section labels and the Playback canvas title / subtitle. (The vessel track
 * itself is driven by the Playback component's own stories.) Toggle Brand /
 * color scheme in the toolbar to restyle the whole template.
 */
export const Default: Story = {}

/**
 * Edit state: the Header's pencils / branding / background menu and the
 * section's title / subtitle pencils all appear. (The pencils show where editing
 * lives in the product; use the Controls panel to actually change content here.)
 */
export const Editable: Story = {
  args: { editable: true },
}
