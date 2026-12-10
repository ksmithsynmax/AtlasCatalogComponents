import type { Meta, StoryObj } from '@storybook/react-vite'
import { CustomerProposal } from './CustomerProposal'

const meta = {
  title: 'Templates/Customer Proposal',
  component: CustomerProposal,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
} satisfies Meta<typeof CustomerProposal>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The starting Customer Proposal page (read view): the Header, a "Proposal
 * overview" section with the fit and proposed scope, the use-case and pricing
 * tables, and a "Next steps" CTA. Toggle Brand / color scheme in the toolbar to
 * restyle the whole template.
 */
export const Default: Story = {}

/**
 * Edit state: the Header's pencils / branding / background menu and the
 * section / table pencils all appear.
 */
export const Editable: Story = {
  args: { editable: true },
}
