import type { Meta, StoryObj } from '@storybook/react-vite'
import { TextBlock, type TextColor, type TextWeight } from './Text'

const meta = {
  title: 'Components/Text',
  component: TextBlock,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['small', 'body', 'medium', 'title', 'large', 'h1', 'h2', 'h3'],
    },
    color: {
      control: 'inline-radio',
      options: ['default', 'primary', 'secondary', 'success', 'warning', 'error'],
    },
    list: {
      control: 'inline-radio',
      options: [undefined, 'bullet', 'number'],
    },
    weight: {
      control: 'inline-radio',
      options: [undefined, 'regular', 'medium', 'semibold', 'bold'],
    },
    italic: { control: 'boolean' },
    underline: { control: 'boolean' },
  },
} satisfies Meta<typeof TextBlock>

export default meta
type Story = StoryObj<typeof meta>

/* ---- Type scale ---- */
// Body comes first: the docs page previews the first story.
export const Body: Story = { args: { variant: 'body' } }
export const Small: Story = { args: { variant: 'small' } }
export const Medium: Story = { args: { variant: 'medium' } }
export const Title: Story = { args: { variant: 'title', text: 'A title for this section' } }
export const Large: Story = { args: { variant: 'large' } }

/* ---- Headings ---- */
export const Heading1: Story = { args: { variant: 'h1', text: 'Heading level 1' } }
export const Heading2: Story = { args: { variant: 'h2', text: 'Heading level 2' } }
export const Heading3: Story = { args: { variant: 'h3', text: 'Heading level 3' } }

/* ---- Lists ---- */
export const Bulleted: Story = { args: { list: 'bullet' } }
export const Numbered: Story = { args: { list: 'number' } }

/* ---- Weight, formatting & color ---- */
const WEIGHT_OPTIONS: { weight: TextWeight; label: string }[] = [
  { weight: 'regular', label: 'Regular' },
  { weight: 'medium', label: 'Medium' },
  { weight: 'semibold', label: 'Semibold' },
  { weight: 'bold', label: 'Bold' },
]

/** Every weight on the chosen size; switch `variant` to try them on Small, Medium or Large. */
export const Weights: Story = {
  args: { variant: 'body' },
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {WEIGHT_OPTIONS.map(({ weight, label }) => (
        <TextBlock key={weight} {...args} weight={weight} text={`${label} body copy.`} />
      ))}
    </div>
  ),
}
export const Italic: Story = { args: { italic: true, text: 'Italic body copy.' } }
export const Underline: Story = { args: { underline: true, text: 'Underlined body copy.' } }
const COLOR_OPTIONS: { color: TextColor; label: string }[] = [
  { color: 'default', label: 'Default' },
  { color: 'primary', label: 'Primary' },
  { color: 'secondary', label: 'Secondary' },
  { color: 'success', label: 'Success' },
  { color: 'warning', label: 'Warning' },
  { color: 'error', label: 'Error' },
]

export const Colored: Story = {
  args: { weight: 'bold' },
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {COLOR_OPTIONS.map(({ color, label }) => (
        <TextBlock key={color} {...args} color={color} text={`${label} body copy.`} />
      ))}
    </div>
  ),
}
