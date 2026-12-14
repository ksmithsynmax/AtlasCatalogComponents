import type { Meta, StoryObj } from '@storybook/react-vite'
import { Header } from './Header'
import { headerImages } from './headerImages'

const meta = {
  title: 'Components/Header',
  component: Header,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: {
    category: 'Maritime intel · Incident brief · Snapshot 02 Dec 2026 17:01',
    title: '2,250 incidents.',
    titleAccent: '345 well corroborated.',
    publishedLabel: 'Reports published 5–13 Oct 2026',
    description:
      '3,532 raw reports were merged into 2,250 incidents, then checked against AIS tracking and satellite evidence. Start with what is corroborated, then review what the checks contradict.',
  },
} satisfies Meta<typeof Header>

export default meta
type Story = StoryObj<typeof meta>

/** Clean read view — the published header with no authoring chrome. */
export const Default: Story = {}

// Collapse and background now work in both variants (Atlas panel + Editorial
// hero), so these follow the Brand toolbar like every other story.
export const Collapsed: Story = {
  args: { collapsed: true },
}

export const WithBackground: Story = {
  args: { image: headerImages.hormuz },
}

/**
 * Edit state: field pencils, the branding dropdown, the background-image menu,
 * and — for Atlas (panel) — the editable page tabs + "Add page" control all
 * appear. The Editorial hero navigates via the left `SideNav` rail instead, so
 * no tabs show there.
 */
export const Editable: Story = {
  args: { editable: true, showPages: true },
}
