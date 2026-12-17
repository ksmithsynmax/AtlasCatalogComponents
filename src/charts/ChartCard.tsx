import { ActionIcon, Box, Group, Paper, Stack, Text } from '@mantine/core'
import { DotsGrid, DotsHorizontal } from '@untitledui/icons'
import type { ReactNode } from 'react'
import { useBrand } from '../ThemeProvider'
import { EditPencil } from './chartEditable'

/** One legend entry: a swatch color (usually from `seriesColor()`) and its label. */
export interface ChartLegendItem {
  label: string
  color: string
}

export interface ChartCardProps {
  /** Card title, e.g. "Time Series". Renders as Text at 85% on the card. */
  title: string
  /** Series key shown under the header. Omit for charts that don't need one. */
  legend?: ChartLegendItem[]
  /** Height of the chart body in px (the plot area only, not the chrome). Pass
   *  `'auto'` to let the body size to its content (e.g. a table/matrix). */
  height?: number | 'auto'
  /** When true, shows a pencil next to the title and each legend label (edit state). */
  editable?: boolean
  /** The chart — typically a Recharts `<ResponsiveContainer>`. */
  children: ReactNode
}

/** Text at a given opacity over the card, matching the spec's 85% / 70% roles. */
const onCard = (percent: number) => `color-mix(in srgb, var(--color-text) ${percent}%, transparent)`

/**
 * The shared surface every chart sits on: a drag handle + title + overflow menu,
 * a divider, an optional legend, then the plot. Mantine primitives + tokens only,
 * so it restyles with the brand (card color, border, radius) and scheme.
 */
export function ChartCard({ title, legend, height = 264, editable = false, children }: ChartCardProps) {
  // Editorial is a flat, borderless surface; Atlas keeps the bordered card.
  const { brand } = useBrand()
  const withBorder = brand !== 'editorial'
  // Editorial uses an even 16px inset/rhythm to match the shared panel chrome
  // (CodeEditor, Console); Atlas keeps its tighter 12px rhythm.
  const rhythm = brand === 'editorial' ? 16 : 12
  return (
    <Paper withBorder={withBorder} bg="var(--color-card)" p={16}>
      <Stack gap={0}>
        <Group justify="space-between" align="center" wrap="nowrap" pb={rhythm}>
          <Group gap={8} align="center" wrap="nowrap" miw={0}>
            <DotsGrid width={14} height={14} style={{ color: 'var(--color-text-secondary)', flexShrink: 0 }} />
            <Text fz={13} fw={400} c={onCard(85)} truncate>
              {title}
            </Text>
            {editable && <EditPencil />}
          </Group>
          <ActionIcon variant="subtle" color="gray" size="sm" radius="sm" aria-label={`${title} options`}>
            <DotsHorizontal width={16} height={16} />
          </ActionIcon>
        </Group>

        {/* Full-bleed divider under the header. */}
        <Box style={{ height: 1, marginInline: -16, background: 'var(--mantine-color-default-border)' }} />

        {legend && legend.length > 0 && (
          <Group gap={16} pt={rhythm} wrap="wrap">
            {legend.map((item) => (
              <Group key={item.label} gap={6} align="center" wrap="nowrap">
                <Box
                  w={8}
                  h={8}
                  style={{ background: item.color, borderRadius: 2, flexShrink: 0 }}
                  aria-hidden
                />
                <Text fz={12} c={onCard(70)}>
                  {item.label}
                </Text>
                {editable && <EditPencil size={12} />}
              </Group>
            ))}
          </Group>
        )}

        <Box pt={rhythm} h={height === 'auto' ? undefined : height}>
          {children}
        </Box>
      </Stack>
    </Paper>
  )
}
