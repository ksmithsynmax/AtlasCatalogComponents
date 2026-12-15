import type { Meta, StoryObj } from '@storybook/react-vite'
import { VesselOfInterest, vesselOfInterestDefaults } from './VesselOfInterest'
import { SAMPLE_PLAYBACK, SAMPLE_REPORT, SAMPLE_VIDEO_BRANDING } from '../../components/Playback'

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

/**
 * A filled-out example (read view) showing what a finished Vessel of Interest
 * looks like with a real, playable track — the shared Playback sample (the crude
 * tanker ARYA C transiting the Strait of Hormuz: it goes dark, broadcasts a
 * spoofed AIS position, meets another ship, then resumes). Press play (or Space)
 * to replay it; the story panel can export a narrated video and an activity
 * report. Toggle Brand / color scheme to restyle it.
 */
export const Example: Story = {
  args: {
    title: 'ARYA C (IMO 9456781)',
    description:
      'Bottom line up front. The crude tanker ARYA C transited the Strait of Hormuz, went dark for several days, broadcast a spoofed AIS position, then met another tanker for a ship-to-ship transfer before resuming — a deception pattern worth flagging.',
    overviewSubtitle: "The vessel's path, detections and deception.",
    playback: {
      ...SAMPLE_PLAYBACK,
      shareParam: 'at',
      videoBranding: SAMPLE_VIDEO_BRANDING,
      report: SAMPLE_REPORT,
    },
  },
}
