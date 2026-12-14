import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { ThemeProvider } from '../src/ThemeProvider'
import { brandOrder, brands, type BrandId } from '../src/theme'

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  decorators: [
    (Story, context) => {
      const brand = (context.globals.brand ?? 'atlas') as BrandId
      const colorScheme = (context.globals.colorScheme ?? 'dark') as
        | 'light'
        | 'dark'
      // Full-bleed stories (e.g. whole-page templates) opt out of the padded
      // surface so edge-to-edge chrome like the side-nav rail stays flush.
      const fullBleed = context.parameters?.layout === 'fullscreen'
      return (
        // key remounts when brand/scheme changes; forceColorScheme makes the
        // toolbar fully control light/dark (an effect-based sync wasn't applying).
        <ThemeProvider
          key={`${brand}-${colorScheme}`}
          brand={brand}
          forceColorScheme={colorScheme}
        >
          {/* Docs pages draw stories on Storybook's own white page, so each story
              carries the theme's background and text color itself. Padded by
              default; full-bleed stories drop the padding and radius. */}
          <div
            style={{
              background: 'var(--mantine-color-body)',
              color: 'var(--mantine-color-text)',
              ...(fullBleed ? {} : { padding: 24, borderRadius: 4 }),
            }}
          >
            <Story />
          </div>
        </ThemeProvider>
      )
    },
  ],
  globalTypes: {
    brand: {
      description: 'Design system brand',
      defaultValue: 'atlas',
      toolbar: {
        title: 'Brand',
        icon: 'paintbrush',
        items: brandOrder.map((id) => ({
          value: id,
          title: brands[id].label,
        })),
        dynamicTitle: true,
      },
    },
    colorScheme: {
      description: 'Mantine color scheme',
      defaultValue: 'dark',
      toolbar: {
        title: 'Color scheme',
        icon: 'contrast',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    // Left-nav section order lives in .storybook/main.ts (`storySorts`), which is
    // the Storybook 11 home for it — the old preview `options.storySort` is ignored.
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    // Device presets for the Viewport toolbar (the phone icon). Sizes line up
    // with the responsive breakpoints used in the components (phone < 600,
    // tablet 600–1024, desktop ≥ 1024). Pick one from the toolbar to preview a
    // story at that width; "Reset" returns to the fluid full-width canvas.
    viewport: {
      options: {
        mobile: { name: 'Mobile (390px)', styles: { width: '390px', height: '844px' } },
        tablet: { name: 'Tablet (820px)', styles: { width: '820px', height: '1180px' } },
        desktop: { name: 'Desktop (1440px)', styles: { width: '1440px', height: '900px' } },
      },
    },
  },
  // Start on the fluid full-width canvas; switch sizes from the toolbar.
  initialGlobals: {
    viewport: { value: undefined, isRotated: false },
  },
})
