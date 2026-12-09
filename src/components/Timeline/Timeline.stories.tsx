import type { Meta, StoryObj } from '@storybook/react-vite'
import { Timeline } from './Timeline'

const meta = {
  title: 'Components/Timeline',
  component: Timeline,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  argTypes: {
    domain: { control: 'inline-radio', options: ['vessel', 'wellpad', 'facility'] },
    editable: { control: 'boolean' },
  },
} satisfies Meta<typeof Timeline>

export default meta
type Story = StoryObj<typeof meta>

/** Maritime: dark/light clusters, ship-to-ship transfers with imagery, and AIS spoofing. */
export const Vessel: Story = { args: { domain: 'vessel' } }

/** Energy: Haynesville rig clusters, new rigs, and frac crews. */
export const Wellpad: Story = { args: { domain: 'wellpad' } }

/** Energy: Gulf Coast LNG terminals, liquefaction, and compressor activity. */
export const Facility: Story = { args: { domain: 'facility' } }

/** Title and description read as a report, with no edit pencils. */
export const ReadOnly: Story = { args: { domain: 'vessel', editable: false } }
