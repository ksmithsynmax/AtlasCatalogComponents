import { Box, Group, Table as MantineTable, Text } from '@mantine/core'
import { useRef, useState } from 'react'
import { ChartCard } from '../../charts/ChartCard'
import { token } from '../../theme'
import { useBrand } from '../../ThemeProvider'
import classes from './Grid.module.css'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * grid don't break. Some of these may not be part of the long-term system.
 *
 * A 2D heat table: rows (e.g. regions) × columns (e.g. days), each cell shaded by
 * how it compares to **its own row's average**. Atlas keeps the bordered table with
 * a green/red semantic tint; Editorial uses a diverging blue-above / cold-grey-below
 * scale in three steps, prints the signed difference in every cell, and pins the row
 * labels while the grid scrolls. All colors are `color-mix` blends of existing tokens.
 */
export interface GridProps {
  /** Card title (Atlas header). */
  title?: string
  /** Mono eyebrow above the finding (Editorial). */
  eyebrow?: string
  /** The finding headline — "Title states the finding" (Editorial). */
  heading?: string
  /** The grey explainer line under the table (Editorial). */
  caption?: string
  /** Column headers (e.g. dates), left-to-right. */
  columns?: string[]
  /** Row headers (e.g. regions), top-to-bottom. */
  rowLabels?: string[]
  /** Values as `data[row][col]`; `null` renders a "no data" cell (Editorial). */
  data?: (number | null)[][]
  /** Cells within ±(deadband × row average) render neutral. Default 0.3%. */
  deadband?: number
  /** Show the ChartCard edit pencil next to the title (Atlas). */
  editable?: boolean
}

const DEFAULT_COLUMNS = ['12-04', '12-05', '12-06', '12-07', '12-08', '12-09', '12-10']
const DEFAULT_ROW_LABELS = ['Gulf', 'Northeast', 'West', 'Midwest', 'Southeast']
const DEFAULT_DATA: (number | null)[][] = [
  [43.91, 43.32, 43.46, 43.4, 43.43, 42.64, 42.33],
  [36.46, 36, 36.14, 36.27, 36.66, 36.85, 36.28],
  [20.96, 21.09, 21.1, 20.89, 20.31, 20.34, 20.28],
  [10.55, 10.51, 10.44, 10.59, 10.55, 10.65, 10.48],
  [0.27, 0.27, 0.27, 0.27, 0.27, 0.27, 0.27],
]

const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0)

export function Grid(props: GridProps) {
  const { brand } = useBrand()
  return brand === 'editorial' ? <EditorialGrid {...props} /> : <AtlasGrid {...props} />
}

/* ------------------------------------------------------------------ */
/* Editorial                                                            */
/* ------------------------------------------------------------------ */

/** Relative-deviation thresholds for the three shading steps (per the spec). */
const STEP_BREAKS = [0.003, 0.008, 0.015]

/** Shading level 0–3 (0 = neutral) and direction for a value vs its row average. */
function cellLevel(value: number, avg: number): { level: number; above: boolean } {
  const rel = (value - avg) / (Math.abs(avg) || 1)
  const level = STEP_BREAKS.filter((b) => Math.abs(rel) >= b).length
  return { level, above: rel > 0 }
}

/** Background token-mix for a level/direction: blue above, cold grey below. */
function cellBackground(level: number, above: boolean): string {
  // Neutral cells get a faint off-card tint so they read as "on the scale"
  // rather than disappearing into the card background.
  if (level === 0) return 'color-mix(in srgb, var(--color-accent-2) 10%, var(--color-card))'
  if (above) {
    const mix = [0, 22, 50, 100][level]
    return mix === 100 ? 'var(--color-primary)' : `color-mix(in srgb, var(--color-primary) ${mix}%, var(--color-card))`
  }
  const mix = [0, 20, 45, 72][level]
  return `color-mix(in srgb, var(--color-accent-2) ${mix}%, var(--color-card))`
}

const fmt = (n: number) => n.toFixed(2)
const fmtDelta = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(2)}`

/** A single legend swatch color, reusing the cell scale. */
const LEGEND_STEPS: Array<{ level: number; above: boolean }> = [
  { level: 3, above: false },
  { level: 2, above: false },
  { level: 1, above: false },
  { level: 0, above: true },
  { level: 1, above: true },
  { level: 2, above: true },
  { level: 3, above: true },
]

function EditorialGrid({
  eyebrow = 'Regional output vs weekly average · BCF/D',
  heading = 'West fell below its weekly average from 8 Dec',
  caption = "Colour shows the direction and size of the gap to each region's own weekly average. The signed figure under each value says the same in numbers.",
  columns = DEFAULT_COLUMNS,
  rowLabels = DEFAULT_ROW_LABELS,
  data = DEFAULT_DATA,
}: GridProps) {
  const gridRef = useRef<HTMLTableElement>(null)
  const [active, setActive] = useState<[number, number]>([0, 0])

  const move = (e: React.KeyboardEvent, r: number, c: number) => {
    let nr = r
    let nc = c
    if (e.key === 'ArrowRight') nc = Math.min(columns.length - 1, c + 1)
    else if (e.key === 'ArrowLeft') nc = Math.max(0, c - 1)
    else if (e.key === 'ArrowDown') nr = Math.min(rowLabels.length - 1, r + 1)
    else if (e.key === 'ArrowUp') nr = Math.max(0, r - 1)
    else return
    e.preventDefault()
    setActive([nr, nc])
    gridRef.current?.querySelector<HTMLElement>(`[data-cell="${nr}-${nc}"]`)?.focus()
  }

  return (
    <Box className={classes.panel}>
      <Box className={classes.header}>
        <Box className={classes.headerTop}>
          <span className={classes.eyebrow}>{eyebrow}</span>
          <Group gap={8} wrap="nowrap" className={classes.legend}>
            <span className={classes.legendLabel}>Below average</span>
            <Box className={classes.legendSwatches}>
              {LEGEND_STEPS.map((s, i) => (
                <Box
                  key={i}
                  className={classes.legendSquare}
                  style={{
                    backgroundColor: cellBackground(s.level, s.above),
                    boxShadow: 'inset 0 0 0 1px var(--mantine-color-default-border)',
                  }}
                />
              ))}
            </Box>
            <span className={classes.legendLabel}>Above average</span>
          </Group>
        </Box>
        <Text className={classes.heading}>{heading}</Text>
      </Box>

      <Box className={classes.scroll}>
        {/* A real table (role grid) with roving focus across the data cells. */}
        <table ref={gridRef} className={classes.table} role="grid">
          <thead>
            <tr>
              <th className={classes.rowHead} aria-hidden />
              {columns.map((col) => (
                <th key={col} scope="col" className={classes.colHead}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowLabels.map((label, r) => {
              const rowValues = (data[r] ?? []).filter((v): v is number => v != null)
              const avg = mean(rowValues)
              return (
                <tr key={label}>
                  <th scope="row" className={classes.rowHead}>
                    {label}
                  </th>
                  {columns.map((col, c) => {
                    const value = data[r]?.[c] ?? null
                    const isActive = active[0] === r && active[1] === c
                    if (value == null) {
                      return (
                        <td
                          key={col}
                          role="gridcell"
                          tabIndex={isActive ? 0 : -1}
                          data-cell={`${r}-${c}`}
                          className={classes.cell}
                          onFocus={() => setActive([r, c])}
                          onKeyDown={(e) => move(e, r, c)}
                        >
                          <span className={classes.noData}>no data</span>
                        </td>
                      )
                    }
                    const { level, above } = cellLevel(value, avg)
                    const strong = level === 3 && above
                    const fg = strong ? 'var(--button-on-primary)' : 'var(--color-text)'
                    const deltaFg = strong
                      ? 'color-mix(in srgb, var(--button-on-primary) 75%, transparent)'
                      : 'var(--color-text-secondary)'
                    return (
                      <td
                        key={col}
                        role="gridcell"
                        tabIndex={isActive ? 0 : -1}
                        data-cell={`${r}-${c}`}
                        className={classes.cell}
                        style={{ backgroundColor: cellBackground(level, above) }}
                        onFocus={() => setActive([r, c])}
                        onKeyDown={(e) => move(e, r, c)}
                      >
                        <Text className={classes.cellValue} style={{ color: fg }}>
                          {fmt(value)}
                        </Text>
                        <Text className={classes.cellDelta} style={{ color: deltaFg }}>
                          {fmtDelta(value - avg)}
                        </Text>
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </Box>

      <Text className={classes.caption}>{caption}</Text>
    </Box>
  )
}

/* ------------------------------------------------------------------ */
/* Atlas (unchanged)                                                    */
/* ------------------------------------------------------------------ */

const BORDER = 'var(--mantine-color-default-border)'
/** How far (as a fraction of the row average) counts as "fully" above/below. */
const FULL_AT = 0.03
/**
 * color-mix percentage range for the semantic tint. The ceiling is high so the
 * strongest cells land on (nearly) the true success/error token rather than a
 * muddy blend — over the dark card a lower ceiling reads as maroon/forest.
 */
const MIX_MIN = 45
const MIX_MAX = 92

/** Background for a cell given its value and the row average. */
function atlasCellBackground(value: number, avg: number, deadband: number): string | undefined {
  const denom = Math.abs(avg) || 1
  const relDiff = (value - avg) / denom
  if (Math.abs(relDiff) <= deadband) return undefined // neutral
  const semantic = relDiff > 0 ? token.success : token.error
  const strength = Math.min(Math.abs(relDiff) / FULL_AT, 1)
  const pct = MIX_MIN + strength * (MIX_MAX - MIX_MIN)
  return `color-mix(in srgb, ${semantic} ${pct}%, var(--color-card))`
}

function AtlasGrid({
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
            const rowValues = (data[rowIndex] ?? []).filter((v): v is number => v != null)
            const avg = mean(rowValues)
            return (
              <MantineTable.Tr key={label}>
                <MantineTable.Th scope="row" style={{ whiteSpace: 'nowrap' }}>
                  <Text ff="monospace" fz={12} fw={500} c={token.textSecondary}>
                    {label}
                  </Text>
                </MantineTable.Th>
                {columns.map((col, colIndex) => {
                  const value = data[rowIndex]?.[colIndex] ?? null
                  const bg = value == null ? undefined : atlasCellBackground(value, avg, deadband)
                  return (
                    <MantineTable.Td key={col} style={{ textAlign: 'center', background: bg }}>
                      <Text ff="monospace" fz={13} c={token.text}>
                        {value == null ? '—' : value}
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
