import type { Meta, StoryObj } from '@storybook/react-vite'
import { Playback } from './Playback'
import { SAMPLE_PLAYBACK, SAMPLE_REPORT, SAMPLE_VIDEO_BRANDING } from './sample/playbackSample'

const meta = {
  title: 'Components/Playback',
  component: Playback,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ height: 620, width: '100%' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    height: '100%',
  },
} satisfies Meta<typeof Playback>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The empty starter: a map, a story panel and disabled controls, shown until a
 * track is loaded. Drop in `track`, `stops` and `describe` to bring it to life —
 * see the Example story. Toggle Brand / color scheme in the toolbar.
 */
export const Starter: Story = {
  args: {
    title: 'Untitled track',
    subtitle: 'Load a track to replay its path',
    subjectLabel: 'vessel',
    stopLabel: 'detection',
  },
}

/**
 * A worked example from static sample data: a tanker transits the Strait of Hormuz,
 * goes dark, broadcasts a spoofed AIS position, meets another ship, then resumes.
 * Press play (or Space) to replay the path; it pauses on each detection. The story
 * panel's buttons export a narrated **video** and a one-page **activity report**
 * (PNG or PDF) — both restyle with the active brand and color scheme.
 */
export const Example: Story = {
  args: {
    ...SAMPLE_PLAYBACK,
    subjectLabel: 'vessel',
    stopLabel: 'detection',
    shareParam: 'at',
    videoBranding: SAMPLE_VIDEO_BRANDING,
    report: SAMPLE_REPORT,
  },
}
