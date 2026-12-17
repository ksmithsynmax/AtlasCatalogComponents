import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  MantineProvider,
  type MantineColorScheme,
} from '@mantine/core'
import { Notifications } from '@mantine/notifications'

import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'

import {
  brands,
  createBrandTheme,
  DEFAULT_BRAND,
  type BrandId,
  type BrandPalette,
} from './theme'

interface BrandContextValue {
  brand: BrandId
  setBrand: (brand: BrandId) => void
  /** The active brand's full light/dark palette. */
  colors: BrandPalette
  /** The resolved color scheme now in effect. */
  colorScheme: 'light' | 'dark'
  /** Set the color scheme explicitly. */
  setColorScheme: (scheme: 'light' | 'dark') => void
  /** Flip between light and dark. */
  toggleColorScheme: () => void
}

const BrandContext = createContext<BrandContextValue | null>(null)

/** Access the active brand and a setter for it. */
export function useBrand(): BrandContextValue {
  const ctx = useContext(BrandContext)
  if (!ctx) {
    throw new Error('useBrand must be used within a ThemeProvider')
  }
  return ctx
}

export interface ThemeProviderProps {
  children: ReactNode
  /** Controlled brand (e.g. from the Storybook toolbar). */
  brand?: BrandId
  /** Initial brand when uncontrolled. */
  defaultBrand?: BrandId
  defaultColorScheme?: MantineColorScheme
  /**
   * Seeds the initial color scheme (e.g. from the Storybook toolbar). Unlike a
   * hard `forceColorScheme`, this only sets the starting value — the in-app
   * dark-mode toggle can flip it afterwards. Remount (via a `key`) to reseed.
   */
  forceColorScheme?: 'light' | 'dark'
}

/** Resolve a Mantine scheme (which may be `auto`) to a concrete light/dark. */
function resolveScheme(scheme: MantineColorScheme | undefined): 'light' | 'dark' {
  return scheme === 'light' ? 'light' : 'dark'
}

/**
 * Wraps the app in MantineProvider for the selected brand and exposes the
 * active brand via context. Works controlled (pass `brand`) or uncontrolled
 * (manages its own state, switched via `useBrand().setBrand`).
 *
 * The color scheme is owned here (seeded by `forceColorScheme` or
 * `defaultColorScheme`) and handed to Mantine via `forceColorScheme`, while
 * `useBrand()` exposes `colorScheme` / `setColorScheme` / `toggleColorScheme`
 * so the in-app dark-mode toggle actually drives the theme.
 */
export function ThemeProvider({
  children,
  brand: controlledBrand,
  defaultBrand = DEFAULT_BRAND,
  defaultColorScheme = 'dark',
  forceColorScheme,
}: ThemeProviderProps) {
  const [internalBrand, setInternalBrand] = useState<BrandId>(defaultBrand)
  const brand = controlledBrand ?? internalBrand

  const [colorScheme, setColorScheme] = useState<'light' | 'dark'>(
    resolveScheme(forceColorScheme ?? defaultColorScheme),
  )
  const toggleColorScheme = useCallback(
    () => setColorScheme((s) => (s === 'dark' ? 'light' : 'dark')),
    [],
  )

  const { theme, cssVariablesResolver } = useMemo(
    () => createBrandTheme(brand),
    [brand],
  )

  const value = useMemo<BrandContextValue>(
    () => ({
      brand,
      setBrand: setInternalBrand,
      colors: brands[brand].colors,
      colorScheme,
      setColorScheme,
      toggleColorScheme,
    }),
    [brand, colorScheme, toggleColorScheme],
  )

  return (
    <BrandContext.Provider value={value}>
      <MantineProvider
        theme={theme}
        cssVariablesResolver={cssVariablesResolver}
        defaultColorScheme={defaultColorScheme}
        forceColorScheme={colorScheme}
      >
        <Notifications />
        {children}
      </MantineProvider>
    </BrandContext.Provider>
  )
}
