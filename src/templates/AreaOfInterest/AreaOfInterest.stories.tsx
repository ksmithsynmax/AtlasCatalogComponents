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
