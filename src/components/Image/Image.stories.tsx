import type { Meta, StoryObj } from '@storybook/react-vite'
import { ImageBlock } from './Image'
import shipToShip from '../Map/assets/satellite/ship-to-ship.jpg'

const meta = {
  title: 'Components/Image',
  component: ImageBlock,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof ImageBlock>

export default meta
type Story = StoryObj<typeof meta>

/** No source yet: the dashed drop placeholder, as in the editor. */
export const Default: Story = {}

/** An image with a caption. The frame follows the brand radius. */
export const WithImage: Story = {
  args: {
    src: shipToShip,
    alt: 'Ship-to-ship transfer imagery',
    caption: 'Figure 1. Sample imagery for the area of interest.',
  },
}
