import type { Meta, StoryObj } from '@storybook/react-vite'
import { AreaOfInterest, areaOfInterestDefaults } from './AreaOfInterest'

const meta = {
  title: 'Templates/Area of Interest',
  component: AreaOfInterest,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  // Pre-fill the Controls panel with the real content so every field is
  // editable from the start; `editable` stays off for the clean read view.
  args: { editable: false, ...areaOfInterestDefaults },
  argTypes: {
    editable: { control: 'boolean', table: { category: 'State' } },
    category: { control: 'text', table: { category: 'Header' } },
    title: { control: 'text', table: { category: 'Header' } },
    description: { control: 'text', table: { category: 'Header' } },
    overviewTitle: { control: 'text', table: { category: 'Area overview' } },
    overviewSubtitle: { control: 'text', table: { category: 'Area overview' } },
    kpis: { control: 'object', table: { category: 'Area overview' } },
  },
} satisfies Meta<typeof AreaOfInterest>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The starting Area of Interest page (read view): the Header, then an "Area
 * overview" section holding the headline KPIs and the area map.
 *
 * Edit the narrative live from the **Controls** panel — the Header text, the
 * section labels and the headline KPI items. (The map features are driven by the
 * AtlasMap component's own stories.) Toggle Brand / color scheme in the toolbar
 * to restyle the whole template.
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
 * A filled-out example (read view) showing what a finished Area of Interest
 * looks like with real narrative and headline numbers — here, a fictional watch
 * on the Niger Delta terminal approaches. Everything is still editable from the
 * Controls panel; toggle Brand / color scheme to restyle it.
 */
export const Example: Story = {
  args: {
    title: 'North Sea — Central Graben',
    description:
      'Bottom line up front. Production traffic across the Central Graben held steady this week, but two supply vessels loitered near unmanned platforms outside their scheduled windows and one facility logged repeated AIS gaps — a pattern worth watching ahead of the next crew-change rotation.',
    overviewSubtitle: 'Headline numbers and the basin map.',
    kpis: [
      { label: 'Vessels in area', value: '642' },
      { label: 'Wells in area', value: '471' },
      { label: 'Facilities in area', value: '38' },
      { label: 'Notable events', value: '4' },
    ],
  },
}
