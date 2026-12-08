import type { Meta, StoryObj } from '@storybook/react-vite'
import { ColorPalette } from './ColorPalette'

const meta = {
  title: 'Theme/Color Palette',
  component: ColorPalette,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'The Atlas V2 default theme palette. Use the "Color scheme" toolbar toggle to switch between light and dark values.',
      },
    },
  },
} satisfies Meta<typeof ColorPalette>

export default meta
type Story = StoryObj<typeof meta>

export const Palette: Story = {}
