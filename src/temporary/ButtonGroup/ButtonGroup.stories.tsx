import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { ButtonGroup, type ButtonGroupProps } from './ButtonGroup'

const meta = {
  title: 'Temporary/Button Group',
  component: ButtonGroup,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={420}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof ButtonGroup>

export default meta
type Story = StoryObj<typeof meta>

const firstValue = (options: ButtonGroupProps['options']) => {
  const first = options[0]
  return typeof first === 'string' ? first : first?.value ?? ''
}

/** Wraps the controlled ButtonGroup with local state so the stories are interactive. */
function Interactive(args: ButtonGroupProps) {
  const [value, setValue] = useState(args.value ?? firstValue(args.options))
  return <ButtonGroup {...args} value={value} onChange={setValue} />
}

/** A single-select segmented control (interactive). */
export const Default: Story = {
  args: { options: ['1D', '1W', '1M', '1Y'], value: '1W' },
  render: (args) => <Interactive {...args} />,
}

/** Stretched to fill its container. */
export const FullWidth: Story = {
  args: { options: ['Map', 'Table', 'Chart'], value: 'Map', fullWidth: true },
  render: (args) => <Interactive {...args} />,
}
