import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AtlasMap } from './AtlasMap'
import { MapIcon } from './icons'
import { combineMapKits } from './kit'

/** The Atlas "Area of interest" map: Theia + Hyperion + Vulcan combined, so the
 *  filter panel stacks Ship / Wellpad / Facility sections. */
const combined = combineMapKits(['theia', 'hyperion', 'vulcan'])

const meta = {
  title: 'Components/Map',
  component: AtlasMap,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ height: 560, width: '100%' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    height: '100%',
    onSelect: fn(),
    onAreasChange: fn(),
  },
} satisfies Meta<typeof AtlasMap>

export default meta
type Story = StoryObj<typeof meta>

/** Shared setup: the combined map with every filter group and area drawing on. */
const base = {
  kinds: combined.kinds,
  features: combined.features,
  filters: { ...combined.filters!, icon: MapIcon },
  layers: combined.layers,
  // Frame the US Gulf Coast energy region (wellpads inland, LNG/facilities on
  // the coast). Ships live in the Persian Gulf — pan/zoom out to reach them,
  // or see the DetailCard / AreaOfInterest stories which open there.
  initialViewState: { longitude: -93.9, latitude: 30.9, zoom: 6 },
  drawAreas: true,
}

/**
 * The map. The "Map filters" button opens a panel with Ship, Wellpad and Facility
 * sections; selecting a feature opens the docked side panel with its details.
 * Toggle Brand / color scheme in the toolbar.
 */
export const Default: Story = {
  args: base,
}

/**
 * Selecting a feature opens its detail card in the docked side panel — name, flag,
 * kind, satellite imagery and key properties. Hovering any other feature shows a
 * compact tooltip with just the ship's name. A feature is pre-selected here so the
 * card is visible; click any other feature to open its card.
 */
export const DetailCard: Story = {
  args: {
    ...base,
    initialViewState: { longitude: 56.4, latitude: 26.0, zoom: 6.3 },
    initialSelectedId: 'dark-0',
  },
}

/**
 * An area of interest drawn on the map. The docked card lists each area and the
 * features that fall inside it — expand one to see them. Draw more with the
 * "Draw area of interest" button, or delete an area from its row.
 */
export const AreaOfInterest: Story = {
  args: {
    ...base,
    initialViewState: { longitude: 56.4, latitude: 26.0, zoom: 6.3 },
    initialAreas: [
      {
        id: 'aoi-hormuz',
        name: 'Strait of Hormuz watch',
        polygon: [
          [55.8, 25.7],
          [57.1, 25.7],
          [57.1, 26.8],
          [55.8, 26.8],
        ] as [number, number][],
      },
    ],
  },
}
