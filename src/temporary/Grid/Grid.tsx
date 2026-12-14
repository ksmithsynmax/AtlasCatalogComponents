import { Table as MantineTable, Text } from '@mantine/core'
import { ChartCard } from '../../charts/ChartCard'
import { token } from '../../theme'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * grid don't break. Some of these may not be part of the long-term system.
 *
 * A 2D heatmap matrix: rows (e.g. regions) × columns (e.g. days), each cell shaded
 * by how it compares to **its own row's average** — above = success, below = error,
 * within a small deadband = neutral. Shading strength scales with the deviation, so
 * it reads as a heatmap. All colors are `color-mix` blends of existing tokens, so it
 * restyles per Brand / scheme.
 */
export interface GridProps {
  /** Card title. */
  title?: string
  /** Column headers (e.g. dates), left-to-right. */
  columns?: string[]
  /** Row headers (e.g. regions), top-to-bottom. */
  rowLabels?: string[]
  /** Values as `data[row][col]`. */
  data?: number[][]
  /** Cells within ±(deadband × row average) render neutral. Default 0.4%. */
  deadband?: number
  /** Show the ChartCard edit pencil next to the title. */
  editable?: boolean
}

const BORDER = 'var(--mantine-color-default-border)'

/** How far (as a fraction of the row average) counts as "fully" above/below. */
const FULL_AT = 0.03
/** color-mix percentage range for the semantic tint (readable in both schemes). */
const MIX_MIN = 42
const MIX_MAX = 72

const DEFAULT_COLUMNS = ['12-04', '12-05', '12-06', '12-07', '12-08', '12-09', '12-10']
const DEFAULT_ROW_LABELS = ['Gulf', 'Northeast', 'West', 'Midwest', 'Southeast']
const DEFAULT_DATA = [
  [43.91, 43.32, 43.46, 43.4, 43.43, 42.64, 42.33],
  [36.46, 36, 36.14, 36.27, 36.66, 36.85, 36.28],
  [20.96, 21.09, 21.1, 20.89, 20.31, 20.34, 20.28],
  [10.55, 10.51, 10.44, 10.59, 10.55, 10.65, 10.48],
  [0.27, 0.27, 0.27, 0.27, 0.27, 0.27, 0.27],
]

const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0)

/** Background for a cell given its value and the row average. */
function cellBackground(value: number, avg: number, deadband: number): string | undefined {
  const denom = Math.abs(avg) || 1
  const relDiff = (value - avg) / denom
  if (Math.abs(relDiff) <= deadband) return undefined // neutral
  const semantic = relDiff > 0 ? token.success : token.error
  const strength = Math.min(Math.abs(relDiff) / FULL_AT, 1)
  const pct = MIX_MIN + strength * (MIX_MAX - MIX_MIN)
  return `color-mix(in srgb, ${semantic} ${pct}%, var(--color-card))`
}

export function Grid({
  title = 'Grid',
  columns = DEFAULT_COLUMNS,
  rowLabels = DEFAULT_ROW_LABELS,
  data = DEFAULT_DATA,
  deadband = 0.004,
  editable = false,
}: GridProps) {
  return (
    <ChartCard title={title} height="auto" editable={editable}>
      <MantineTable
        withTableBorder
        withColumnBorders
        withRowBorders
        borderColor={BORDER}
        horizontalSpacing="md"
        verticalSpacing="sm"
        layout="fixed"
      >
        <MantineTable.Thead>
          <MantineTable.Tr>
            {/* Top-left corner is empty — it heads the row-label column. */}
            <MantineTable.Th />
            {columns.map((col) => (
              <MantineTable.Th key={col} style={{ textAlign: 'center' }}>
                <Text ff="monospace" fz={11} fw={500} c={token.textSecondary} style={{ letterSpacing: '0.04em' }}>
                  {col}
                </Text>
              </MantineTable.Th>
            ))}
          </MantineTable.Tr>
        </MantineTable.Thead>
        <MantineTable.Tbody>
          {rowLabels.map((label, rowIndex) => {
            const rowValues = data[rowIndex] ?? []
            const avg = mean(rowValues)
            return (
              <MantineTable.Tr key={label}>
                <MantineTable.Th scope="row" style={{ whiteSpace: 'nowrap' }}>
                  <Text ff="monospace" fz={12} fw={500} c={token.textSecondary}>
                    {label}
                  </Text>
                </MantineTable.Th>
                {columns.map((col, colIndex) => {
                  const value = rowValues[colIndex]
                  const bg = value === undefined ? undefined : cellBackground(value, avg, deadband)
                  return (
                    <MantineTable.Td key={col} style={{ textAlign: 'center', background: bg }}>
                      <Text ff="monospace" fz={13} c={token.text}>
                        {value === undefined ? '—' : value}
                      </Text>
                    </MantineTable.Td>
                  )
                })}
              </MantineTable.Tr>
            )
          })}
        </MantineTable.Tbody>
      </MantineTable>
    </ChartCard>
  )
}
