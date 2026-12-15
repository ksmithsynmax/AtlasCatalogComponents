import type { Meta, StoryObj } from '@storybook/react-vite'
import { CustomerProposal, customerProposalDefaults } from './CustomerProposal'

const meta = {
  title: 'Templates/Customer Proposal',
  component: CustomerProposal,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  // Pre-fill the Controls panel with the real content so every field is
  // editable from the start; `editable` stays off for the clean read view.
  args: { editable: false, ...customerProposalDefaults },
  argTypes: {
    editable: { control: 'boolean', table: { category: 'State' } },
    category: { control: 'text', table: { category: 'Header' } },
    title: { control: 'text', table: { category: 'Header' } },
    publishedLabel: { control: 'text', table: { category: 'Header' } },
    description: { control: 'text', table: { category: 'Header' } },
    achieveBody: { control: 'text', table: { category: 'Proposal overview' } },
    helpsBody: { control: 'text', table: { category: 'Proposal overview' } },
    scope: { control: 'object', table: { category: 'Proposal overview' } },
    useCaseColumns: { control: 'object', table: { category: 'Use cases table' } },
    useCaseRows: { control: 'object', table: { category: 'Use cases table' } },
    pricingColumns: { control: 'object', table: { category: 'Pricing table' } },
    pricingRows: { control: 'object', table: { category: 'Pricing table' } },
    ctaLabel: { control: 'text', table: { category: 'Next steps' } },
  },
} satisfies Meta<typeof CustomerProposal>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The starting Customer Proposal page (read view): the Header, a "Proposal
 * overview" section with the fit and proposed scope, the use-case and pricing
 * tables, and a "Next steps" CTA.
 *
 * Edit the content live from the **Controls** panel — every text field, the
 * proposed-scope lines, and both tables' columns / rows are editable, so you can
 * drop in real content and see exactly how the dashboard would look. Toggle
 * Brand / color scheme in the toolbar to restyle the whole template.
 */
export const Default: Story = {}

/**
 * Edit state: the Header's pencils / branding / background menu and the
 * section / table pencils all appear. (The pencils show where editing lives in
 * the product; use the Controls panel to actually change content here.)
 */
export const Editable: Story = {
  args: { editable: true },
}

/**
 * A filled-out example (read view) showing what a finished Customer Proposal
 * looks like with real scope, use cases, and pricing — here, a fictional offer
 * to "Meridian Commodities". Everything is still editable from the Controls
 * panel; toggle Brand / color scheme to restyle it.
 */
export const Example: Story = {
  args: {
    title: 'Maritime risk monitoring for Meridian Commodities',
    publishedLabel: 'Prepared 15 Dec 2026 · Valid until 31 Jan 2027',
    description:
      'Meridian trades crude and refined products through the Arabian Gulf and Red Sea and needs to screen counterparties and cargoes before fixing. Atlas gives their chartering and compliance desks a shared view of vessel behavior, voyage history, and chokepoint disruptions — proposed below as a two-area subscription with room to expand.',
    achieveBody:
      'Meridian wants to clear vessels and cargoes for sanctions and risk exposure before committing to a fixture, without slowing the chartering desk down.',
    helpsBody:
      'Atlas surfaces each vessel’s AIS gaps, dark STS history, and voyage provenance in one view, so compliance can clear or flag tonnage in minutes.',
    scope: [
      { label: 'Product', value: 'Atlas maritime intelligence — crude & products' },
      { label: 'Coverage', value: 'Arabian Gulf, Red Sea, and East African approaches' },
      { label: 'Deliverables', value: 'Live dashboards, weekly briefings, and analyst support' },
    ],
    useCaseRows: [
      {
        useCase: 'Screen counterparties before fixtures',
        helps: 'Flag vessels with AIS gaps or dark STS history',
        outcome: 'Avoid sanctioned or high-risk tonnage',
      },
      {
        useCase: 'Verify cargo origin',
        helps: 'Reconstruct voyage history and loading points',
        outcome: 'Document provenance for compliance',
      },
      {
        useCase: 'Track regional disruptions',
        helps: 'Alert on loitering and reroutes near chokepoints',
        outcome: 'Anticipate delays and reprice freight',
      },
    ],
    pricingRows: [
      { item: 'Areas', proposed: '3 areas', expanded: '5 areas' },
      { item: 'User seats', proposed: '8 seats', expanded: '15 seats' },
      { item: 'Coverage at $4,000 per area', proposed: '$12,000', expanded: '$20,000' },
      { item: 'Access at $200 per seat', proposed: '$1,600', expanded: '$3,000' },
      { item: 'Annual estimate', proposed: '$13,600', expanded: '$23,000' },
    ],
  },
}
