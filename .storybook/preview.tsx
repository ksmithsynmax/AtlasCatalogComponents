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
      return (
        // key remounts when brand/scheme changes; forceColorScheme makes the
        // toolbar fully control light/dark (an effect-based sync wasn't applying).
        <ThemeProvider
          key={`${brand}-${colorScheme}`}
          brand={brand}
          forceColorScheme={colorScheme}
        >
          {/* Docs pages draw stories on Storybook's own white page, so each story
              carries the theme's background and text color itself. */}
          <div
            style={{
              padding: 24,
              borderRadius: 4,
              background: 'var(--mantine-color-body)',
              color: 'var(--mantine-color-text)',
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
  },
})
