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
