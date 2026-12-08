import type { ReactNode } from 'react'
import { Paper, Stack, Text, useComputedColorScheme } from '@mantine/core'
import { useBrand } from '../../ThemeProvider'
import { brands, token } from '../../theme'

export interface KpiProps {
  /** Small muted label above the value. */
  label: string
  /** The metric value (string, number, or formatted node). */
  value: ReactNode
}

/**
 * A single KPI / metric card. The treatment follows the active brand's
 * `kpiVariant`:
 * - Atlas (`card`): muted `textSecondary` label over a large bold `text`
 *   value on a `card` surface. Radius + border follow the theme.
 * - Editorial (`band`): inverted relative to the page — the cell uses the
 *   brand's *opposite* color scheme, so a light page gets a dark band (white
 *   text) and a dark page gets a white band (dark text). The gaps show the
 *   page, so no extra backdrop is needed.
 */
export function Kpi({ label, value }: KpiProps) {
  const { brand } = useBrand()
  const scheme = useComputedColorScheme('dark')

  if (brands[brand].kpiVariant === 'band') {
    const opposite = brands[brand].colors[scheme === 'dark' ? 'light' : 'dark']
    const surface = opposite.card
    const fg = opposite.text

    return (
      <Paper bg={surface} p="md" style={{ border: 'none' }}>
        <Text fw={700} lh={1.1} style={{ fontSize: '1.75rem', color: fg }}>
          {value}
        </Text>
        <Text fz="sm" mt={4} style={{ color: fg }}>
          {label}
        </Text>
      </Paper>
    )
  }

  return (
    <Paper withBorder bg={token.card} p="md">
      <Stack gap={6}>
        <Text fz="sm" c={token.textSecondary}>
          {label}
        </Text>
        <Text fw={700} c={token.text} lh={1.1} style={{ fontSize: '1.75rem' }}>
          {value}
        </Text>
      </Stack>
    </Paper>
  )
}
