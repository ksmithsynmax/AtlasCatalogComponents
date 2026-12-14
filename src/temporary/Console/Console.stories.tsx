import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { Console } from './Console'

const meta = {
  title: 'Temporary/Console',
  component: Console,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={560}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof Console>

export default meta
type Story = StoryObj<typeof meta>

/** Click "Run demo job" to stream a scripted job's log lines (summarise dataset_2). */
export const Default: Story = {}
