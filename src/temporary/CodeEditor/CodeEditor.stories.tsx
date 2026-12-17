import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { fn } from 'storybook/test'
import { CodeEditor } from './CodeEditor'

const meta = {
  title: 'Temporary/Code Editor',
  component: CodeEditor,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={620}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof CodeEditor>

export default meta
type Story = StoryObj<typeof meta>

/** Editable SQL, pre-filled with the query behind the Data & Metrics grid. */
export const Default: Story = {}

/** Read-only: still highlighted, but not editable. */
export const ReadOnly: Story = { args: { readOnly: true } }

/**
 * Editorial, runnable: a "Run query" button in the header and (while focused)
 * an active-line highlight. Switch the Brand toolbar to Editorial to see it.
 */
export const Runnable: Story = { args: { onRun: fn() } }

/**
 * Editorial error state: a red square marks the offending line in the gutter
 * and a single message shows below. Switch the Brand toolbar to Editorial.
 */
export const WithError: Story = {
  args: {
    onRun: fn(),
    error: { line: 9, message: 'Line 9: relation "gas_ticks" does not exist' },
  },
}
