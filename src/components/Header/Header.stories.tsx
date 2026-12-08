import type { Meta, StoryObj } from '@storybook/react-vite'
import { Header } from './Header'

const meta = {
  title: 'Components/Header',
  component: Header,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: {
    category: 'Maritime · Vessel of interest',
    title: 'Untitled vessel',
    description:
      'Bottom line up front. Name a vessel in chat and Atlas replaces this with the takeaway on its path, dark events and deception.',
  },
} satisfies Meta<typeof Header>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Collapsed: Story = {
  args: { collapsed: true },
}

export const CustomContent: Story = {
  args: {
    category: 'Energy · Asset of interest',
    title: 'Refinery throughput anomaly',
    description:
      'Bottom line up front. A short, high-signal summary appears here once analysis completes.',
  },
}

/**
 * Hero content. Looks like the incident brief when the Editorial brand is
 * active (hero layout); switch to Atlas to see the same content as a panel.
 */
export const IncidentBrief: Story = {
  args: {
    category: 'Maritime intel · Incident brief · Snapshot 02 Dec 2026 17:01',
    title: '2,250 incidents.',
    titleAccent: '345 well corroborated.',
    publishedLabel: 'Reports published 5–13 Oct 2026',
    description:
      '3,532 raw reports were merged into 2,250 incidents, then checked against AIS tracking and satellite evidence. Start with what is corroborated, then review what the checks contradict.',
  },
}
