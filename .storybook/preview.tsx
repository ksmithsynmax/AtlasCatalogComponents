import { useEffect } from 'react'
import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import {
  MantineProvider,
  useMantineColorScheme,
  type MantineColorScheme,
} from '@mantine/core'
import { Notifications } from '@mantine/notifications'

import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'

import { theme } from '../src/theme'

function ColorSchemeWrapper({
  colorScheme,
  children,
}: {
  colorScheme: MantineColorScheme
  children: React.ReactNode
}) {
  const { setColorScheme } = useMantineColorScheme()
  useEffect(() => {
    setColorScheme(colorScheme)
  }, [colorScheme, setColorScheme])
  return <>{children}</>
}

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  decorators: [
    (Story, context) => (
      <MantineProvider theme={theme}>
        <Notifications />
        <ColorSchemeWrapper colorScheme={context.globals.colorScheme ?? 'light'}>
          <Story />
        </ColorSchemeWrapper>
      </MantineProvider>
    ),
  ],
  globalTypes: {
    colorScheme: {
      description: 'Mantine color scheme',
      defaultValue: 'light',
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
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
})
