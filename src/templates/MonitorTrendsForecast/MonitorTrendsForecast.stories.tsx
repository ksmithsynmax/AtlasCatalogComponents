import type { Meta, StoryObj } from '@storybook/react-vite'
import { MonitorTrendsForecast } from './MonitorTrendsForecast'

const meta = {
  title: 'Templates/Monitor Trends and Forecast',
  component: MonitorTrendsForecast,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
} satisfies Meta<typeof MonitorTrendsForecast>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The starting Monitor Trends and Forecast page (read view): the Header, then a
 * "What changed" section holding the headline KPIs, two charts, and the detail
 * table. Toggle Brand / color scheme in the toolbar to restyle the whole
 * template.
 */
export const Default: Story = {}

/**
 * Edit state: the Header's pencils / branding / background menu, the section's
 * title / subtitle pencils, the table's row / column controls, and the charts'
 * pencils all appear.
 */
export const Editable: Story = {
  args: { editable: true },
}
