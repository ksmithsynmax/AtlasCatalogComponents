import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { PageNav } from './PageNav'

const meta = {
  title: 'Components/Page Nav',
  component: PageNav,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: {
    items: [
      { value: 'brief', label: 'Brief' },
      { value: 'explore', label: 'Explore' },
      { value: 'analysis', label: 'Analysis' },
      { value: 'records', label: 'Records' },
    ],
  },
  // Give the Editorial rail room to show its full height.
  decorators: [
    (Story) => (
      <Box style={{ height: 520 }}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof PageNav>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The page navigation. Atlas renders horizontal pills; Editorial renders the
 * numbered vertical rail. Toggle Brand in the toolbar to flip between them.
 */
export const Default: Story = {}

/** Edit state: the Editorial rail reveals its drag handle (page management). */
export const Editable: Story = {
  args: { editable: true },
}
