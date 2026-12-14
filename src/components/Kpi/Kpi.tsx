import type { ReactNode } from 'react'
import { ActionIcon, Group, Paper, Stack, Text, useComputedColorScheme } from '@mantine/core'
import { Edit05 } from '@untitledui/icons'
import { useBrand } from '../../ThemeProvider'
import { brands, token } from '../../theme'

export interface KpiProps {
  /** Small muted label above the value. */
  label: string
  /** The metric value (string, number, or formatted node). */
  value: ReactNode
  /** When set, shows a pencil beside the label (the editor's affordance). */
  onEditLabel?: () => void
  /** When set, shows a pencil beside the value / number. */
  onEditValue?: () => void
}

/**
 * The KPI cell's edit pencil. `color` keeps it legible on the inverted
 * Editorial band, where the foreground is the page's opposite scheme.
 */
export function KpiEditButton({
  label = 'Edit metric',
  onEdit,
  color,
}: {
  label?: string
  onEdit: () => void
  color?: string
}) {
  return (
    <ActionIcon
      variant="subtle"
      color="gray"
      size="sm"
      aria-label={label}
      onClick={onEdit}
      style={color ? { color } : undefined}
    >
      <Edit05 size={14} color={color} />
    </ActionIcon>
  )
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
export function Kpi({ label, value, onEditLabel, onEditValue }: KpiProps) {
  const { brand } = useBrand()
  const scheme = useComputedColorScheme('dark')

  if (brands[brand].kpiVariant === 'band') {
    const opposite = brands[brand].colors[scheme === 'dark' ? 'light' : 'dark']
    const surface = opposite.card
    const fg = opposite.text

    return (
      <Paper bg={surface} p="md" style={{ border: 'none' }}>
        <Group gap={6} align="center" wrap="nowrap">
          <Text fw={700} lh={1.1} style={{ fontSize: '1.75rem', color: fg }}>
            {value}
          </Text>
          {onEditValue && <KpiEditButton label="Edit value" onEdit={onEditValue} color={fg} />}
        </Group>
        <Group gap={6} align="center" wrap="nowrap" mt={4}>
          <Text fz="sm" style={{ color: fg }}>
            {label}
          </Text>
          {onEditLabel && <KpiEditButton label="Edit label" onEdit={onEditLabel} color={fg} />}
        </Group>
      </Paper>
    )
  }

  return (
    <Paper withBorder bg={token.card} p="md">
      <Stack gap={6}>
        <Group gap={6} align="center" wrap="nowrap">
          <Text fz="sm" c={token.textSecondary}>
            {label}
          </Text>
          {onEditLabel && <KpiEditButton label="Edit label" onEdit={onEditLabel} />}
        </Group>
        <Group gap={6} align="center" wrap="nowrap">
          <Text fw={700} c={token.text} lh={1.1} style={{ fontSize: '1.75rem' }}>
            {value}
          </Text>
          {onEditValue && <KpiEditButton label="Edit value" onEdit={onEditValue} />}
        </Group>
      </Stack>
    </Paper>
  )
}
