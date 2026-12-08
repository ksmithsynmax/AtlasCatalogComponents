import {
  createContext,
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
  /** Fully controlled color scheme (e.g. from the Storybook toolbar). */
  forceColorScheme?: 'light' | 'dark'
}

/**
 * Wraps the app in MantineProvider for the selected brand and exposes the
 * active brand via context. Works controlled (pass `brand`) or uncontrolled
 * (manages its own state, switched via `useBrand().setBrand`).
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

  const { theme, cssVariablesResolver } = useMemo(
    () => createBrandTheme(brand),
    [brand],
  )

  const value = useMemo<BrandContextValue>(
    () => ({ brand, setBrand: setInternalBrand, colors: brands[brand].colors }),
    [brand],
  )

  return (
    <BrandContext.Provider value={value}>
      <MantineProvider
        theme={theme}
        cssVariablesResolver={cssVariablesResolver}
        defaultColorScheme={defaultColorScheme}
        forceColorScheme={forceColorScheme}
      >
        <Notifications />
        {children}
      </MantineProvider>
    </BrandContext.Provider>
  )
}
