import type { Meta, StoryObj } from '@storybook/react-vite'
import { MonitorTrendsForecast, monitorTrendsForecastDefaults } from './MonitorTrendsForecast'

const meta = {
  title: 'Templates/Monitor Trends and Forecast',
  component: MonitorTrendsForecast,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  // Pre-fill the Controls panel with the real content so every field is
  // editable from the start; `editable` stays off for the clean read view.
  args: { editable: false, ...monitorTrendsForecastDefaults },
  argTypes: {
    editable: { control: 'boolean', table: { category: 'State' } },
    category: { control: 'text', table: { category: 'Header' } },
    title: { control: 'text', table: { category: 'Header' } },
    publishedLabel: { control: 'text', table: { category: 'Header' } },
    description: { control: 'text', table: { category: 'Header' } },
    changedTitle: { control: 'text', table: { category: 'What changed' } },
    changedSubtitle: { control: 'text', table: { category: 'What changed' } },
    kpis: { control: 'object', table: { category: 'What changed' } },
    detailRows: { control: 'object', table: { category: 'Detail table' } },
  },
} satisfies Meta<typeof MonitorTrendsForecast>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The starting Monitor Trends and Forecast page (read view): the Header, then a
 * "What changed" section holding the headline KPIs, two charts, and the detail
 * table.
 *
 * Edit the narrative live from the **Controls** panel — the Header text, the
 * section labels, the KPI items and the detail-table rows. (The charts' series
 * are driven by the chart components' own stories; the table's "View details"
 * link is injected per row.) Toggle Brand / color scheme in the toolbar to
 * restyle the whole template.
 */
export const Default: Story = {}

/**
 * Edit state: the Header's pencils / branding / background menu, the section's
 * title / subtitle pencils, the table's row / column controls, and the charts'
 * pencils all appear. (The pencils show where editing lives in the product; use
 * the Controls panel to actually change content here.)
 */
export const Editable: Story = {
  args: { editable: true },
}

/**
 * A filled-out example (read view) showing what a finished Monitor Trends and
 * Forecast page looks like with real narrative, KPIs, and detail rows — here, a
 * fictional Baltic crude-export monitor. Everything is still editable from the
 * Controls panel; toggle Brand / color scheme to restyle it.
 */
export const Example: Story = {
  args: {
    title: 'Baltic crude export monitor',
    publishedLabel: 'Updated 14 Dec 2026',
    description:
      'Bottom line up front. Seaborne crude liftings from the Baltic jumped to 1.9 Mbbl/d this week, a 12% rise on the four-week average, driven by a cluster of Aframax loadings out of Primorsk — enough to tighten regional tonnage into late December.',
    kpis: [
      { label: 'Headline metric', value: '1.9 Mbbl/d' },
      { label: 'Period change', value: '+12% WoW' },
      { label: 'Comparison', value: 'vs 1.7 Mbbl/d 4-wk avg' },
    ],
    detailRows: [
      { period: 'Wk 50', metric: '1.90 Mbbl/d', baseline: '1.70 Mbbl/d', change: '+12%' },
      { period: 'Wk 49', metric: '1.72 Mbbl/d', baseline: '1.70 Mbbl/d', change: '+1%' },
      { period: 'Wk 48', metric: '1.65 Mbbl/d', baseline: '1.71 Mbbl/d', change: '-4%' },
      { period: 'Wk 47', metric: '1.58 Mbbl/d', baseline: '1.72 Mbbl/d', change: '-8%' },
    ],
  },
}
