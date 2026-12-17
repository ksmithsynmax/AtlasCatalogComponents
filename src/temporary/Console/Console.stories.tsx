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

/**
 * A job that fails: the Editorial header ends on a red square + `FAILED · EXIT 1`
 * and the error line is bold with a red square. Switch the Brand toolbar to Editorial.
 */
export const Failed: Story = {
  args: {
    runLabel: 'Run demo job',
    job: [
      { level: 'info', text: 'starting job: summarise dataset_2' },
      { level: 'info', text: 'loading dataset_2 (14,320 rows)' },
      { level: 'error', text: 'connection to warehouse timed out after 30s' },
    ],
  },
}
