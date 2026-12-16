import type { Meta, StoryObj } from '@storybook/react-vite'
import type { Decorator } from '@storybook/react-vite'
import { Box, Text } from '@mantine/core'
import { fn } from 'storybook/test'
import { token } from '../../theme'
import { PageNav } from './PageNav'

const ITEMS = [
  { value: 'page-1', label: 'Page 1' },
  { value: 'page-2', label: 'Page 2' },
  { value: 'page-3', label: 'Page 3' },
]

/**
 * PageNav is Atlas-only chrome (Editorial reports navigate via the left
 * `SideNav` rail). When the Brand toolbar is on Editorial the component renders
 * nothing, so instead of a blank frame we show a short note telling the reader
 * to switch brands.
 */
const atlasOnly: Decorator = (Story, context) => {
  if (context.globals.brand === 'editorial') {
    return (
      <Box p="xl" maw={440}>
        <Text fw={600} c={token.text} mb={6}>
          Atlas-only component
        </Text>
        <Text c={token.textSecondary} fz="sm">
          The page nav belongs to the Atlas theme. Editorial navigates via its left SideNav rail
          instead — switch the Brand toolbar to Atlas to view this component.
        </Text>
      </Box>
    )
  }
  return <Story />
}

const meta = {
  title: 'Components/Page Nav',
  component: PageNav,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  args: { items: ITEMS, defaultValue: 'page-1', onChange: fn() },
  decorators: [atlasOnly],
} satisfies Meta<typeof PageNav>

export default meta
type Story = StoryObj<typeof meta>

/** The default bar: logo on the left, links pushed to the right edge. */
export const Default: Story = {}

/** Links centered between the logo and the right edge. */
export const Centered: Story = {
  args: { align: 'center' },
}

/**
 * Edit state: each link carries a pencil that swaps the label for an inline
 * field (rename a link), and the logo becomes a dropdown picker over the logo
 * registry — the same branding affordance as the Header.
 */
export const Editable: Story = {
  args: { editable: true, onRenameItem: fn() },
}
