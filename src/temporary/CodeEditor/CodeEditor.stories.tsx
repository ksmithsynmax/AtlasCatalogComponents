import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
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
