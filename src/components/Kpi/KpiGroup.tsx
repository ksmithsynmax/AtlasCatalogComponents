import type { CSSProperties, ReactNode } from 'react'
import { Box, Group, SimpleGrid, Text, useComputedColorScheme } from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import { useBrand } from '../../ThemeProvider'
import { brands } from '../../theme'
import { Kpi, KpiEditButton } from './Kpi'

export interface KpiItem {
  label: string
  value: ReactNode
}

export interface KpiGroupProps {
  items: KpiItem[]
  /**
   * When set, each KPI shows pencils beside its label and value (the editor's
   * affordance); the handler receives the item's index and which field.
   */
  onEditItem?: (index: number, field: 'label' | 'value') => void
}

/**
 * A row of KPIs whose layout is driven by the active brand's `kpiVariant`:
 * - Atlas (`card`): separate cards in a responsive grid, label above value.
 * - Editorial (`band`): one contiguous inverted band (background/text swapped
 *   relative to the page), value above a muted label, divided by thin rules.
 * Same content either way; colors come from our tokens.
 */
export function KpiGroup({ items, onEditItem }: KpiGroupProps) {
  const { brand } = useBrand()

  if (brands[brand].kpiVariant === 'band') {
    return <KpiBand items={items} onEditItem={onEditItem} />
  }

  return (
    <SimpleGrid cols={{ base: 2, sm: Math.min(items.length, 4) }} spacing={8}>
      {items.map((it, i) => (
        <Kpi
          key={i}
          label={it.label}
          value={it.value}
          onEditLabel={onEditItem ? () => onEditItem(i, 'label') : undefined}
          onEditValue={onEditItem ? () => onEditItem(i, 'value') : undefined}
        />
      ))}
    </SimpleGrid>
  )
}

/**
 * Band: KPI cells inverted relative to the page — each cell uses the brand's
 * *opposite* color scheme, so a light page gets a dark band (white text) and a
 * dark page gets a white band (dark text). The 4px gaps show the page behind.
 */
function KpiBand({ items, onEditItem }: KpiGroupProps) {
  const { brand } = useBrand()
  const scheme = useComputedColorScheme('dark')
  const opposite = brands[brand].colors[scheme === 'dark' ? 'light' : 'dark']
  const surface = opposite.card
  const fg = opposite.text

  // Desktop/tablet: one contiguous horizontal band. Mobile (< 600px): wrap into
  // a 2-up grid so the cells don't cramp (a single KPI stays full-width).
  const isMobile = useMediaQuery('(max-width: 600px)')
  const containerStyle: CSSProperties = isMobile
    ? {
        display: 'grid',
        gridTemplateColumns: items.length > 1 ? 'repeat(2, 1fr)' : '1fr',
        gap: 4,
      }
    : { display: 'flex', gap: 4 }

  return (
    <Box style={containerStyle}>
      {items.map((it, i) => (
        <Box
          key={i}
          bg={surface}
          style={{
            flex: 1,
            padding: '16px 20px',
          }}
        >
          <Group gap={6} align="center" wrap="nowrap">
            <Text fw={700} lh={1.1} style={{ fontSize: '1.75rem', color: fg }}>
              {it.value}
            </Text>
            {onEditItem && <KpiEditButton label="Edit value" onEdit={() => onEditItem(i, 'value')} color={fg} />}
          </Group>
          <Group gap={6} align="center" wrap="nowrap" mt={4}>
            <Text fz="sm" style={{ color: fg }}>
              {it.label}
            </Text>
            {onEditItem && <KpiEditButton label="Edit label" onEdit={() => onEditItem(i, 'label')} color={fg} />}
          </Group>
        </Box>
      ))}
    </Box>
  )
}
