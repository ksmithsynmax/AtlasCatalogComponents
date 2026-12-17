import { Box, Group, Text } from '@mantine/core'
import { useId } from 'react'
import { Area, AreaChart, Line, LineChart, ResponsiveContainer } from 'recharts'
import { seriesColor } from '../../charts/chartTheme'
import { useBrand } from '../../ThemeProvider'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * sparkline don't break. Some of these may not be part of the long-term system.
 *
 * A bare inline trend line: no axes, grid, or tooltip — just the shape of a
 * series in a compact space. Atlas draws a smoothed line with a token→transparent
 * gradient fill; Editorial draws straight 2px segments in brand blue, marks the
 * latest point with a small square, uses a flat tint (no gradient) when filled,
 * and supports up to three named series on one shared scale. Colors resolve to
 * palette tokens, so both restyle per Brand / scheme like every other chart.
 */
export interface SparklineSeries {
  /** Series name, shown in the Editorial legend. */
  name?: string
  /** The series values, oldest → newest. */
  data: number[]
  /** Mark color. Defaults to the Editorial series palette slot. */
  color?: string
}

export interface SparklineProps {
  /** The series values, oldest → newest (single-series). */
  data?: number[]
  /** Multiple series on one shared scale (Editorial shows up to three + a legend). */
  series?: SparklineSeries[]
  /** Plot height in px. */
  height?: number
  /** Plot width — a number (px) or a CSS width like `'100%'`. */
  width?: number | string
  /** `line` (default) or a filled `area`. */
  variant?: 'line' | 'area'
  /** Mark color. Defaults to the first series token. */
  color?: string
  /** Stroke thickness of the trend line. */
  strokeWidth?: number
  /** Mark the latest point with a small square (Editorial, default true). */
  marker?: boolean
  /** Show series names under the chart (Editorial multi-series, default true). */
  showLegend?: boolean
}

const DEFAULT_DATA = [8, 10, 9, 14, 12, 18, 16, 22, 20, 26, 30, 28]

/** Editorial series palette, per the spec: blue, the text colour, then grey. */
const EDITORIAL_SERIES = ['var(--color-primary)', 'var(--color-text)', 'var(--color-text-secondary)']

export function Sparkline(props: SparklineProps) {
  const { brand } = useBrand()
  return brand === 'editorial' ? <EditorialSparkline {...props} /> : <AtlasSparkline {...props} />
}

/* ------------------------------------------------------------------ */
/* Editorial                                                            */
/* ------------------------------------------------------------------ */

/** Renders a small square centered on the latest data point only. */
function lastPointSquare(color: string, lastIndex: number, size = 6) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return function Dot(dot: any) {
    const { cx, cy, index, key } = dot
    if (cx == null || cy == null || index !== lastIndex) return <g key={key} />
    return <rect key={key} x={cx - size / 2} y={cy - size / 2} width={size} height={size} fill={color} />
  }
}

function EditorialSparkline({
  data = DEFAULT_DATA,
  series,
  height = 48,
  width = '100%',
  variant = 'line',
  color = EDITORIAL_SERIES[0],
  strokeWidth = 2,
  marker = true,
  showLegend = true,
}: SparklineProps) {
  // Normalize single-series into the multi-series shape (max three, per the spec),
  // resolving each series to a concrete color so downstream usage needs no casts.
  const resolved: Array<Required<Pick<SparklineSeries, 'color'>> & SparklineSeries> = (
    series ?? [{ data, color }]
  )
    .slice(0, 3)
    .map((s, i) => ({ ...s, color: s.color ?? EDITORIAL_SERIES[i % EDITORIAL_SERIES.length] }))

  const length = Math.max(...resolved.map((s) => s.data.length), 0)
  const chartData = Array.from({ length }, (_, index) => {
    const row: Record<string, number> = { index }
    resolved.forEach((s, i) => {
      if (s.data[index] != null) row[`s${i}`] = s.data[index]
    })
    return row
  })

  const margin = { top: 6, right: 8, bottom: 6, left: 2 }
  const hasFill = variant === 'area' && resolved.length === 1

  const lines = resolved.map((s, i) => {
    const lastIndex = s.data.length - 1
    const dot = marker ? lastPointSquare(s.color, lastIndex) : false
    // Straight segments ("type: linear"), never smoothed curves.
    return hasFill ? (
      <Area
        key={i}
        type="linear"
        dataKey={`s${i}`}
        stroke={s.color}
        strokeWidth={strokeWidth}
        fill={s.color}
        fillOpacity={0.12}
        isAnimationActive={false}
        dot={dot}
        activeDot={false}
      />
    ) : (
      <Line
        key={i}
        type="linear"
        dataKey={`s${i}`}
        stroke={s.color}
        strokeWidth={strokeWidth}
        isAnimationActive={false}
        dot={dot}
        activeDot={false}
      />
    )
  })

  const showNames = showLegend && resolved.length > 1 && resolved.some((s) => s.name)

  return (
    <Box style={{ width }}>
      <Box style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          {hasFill ? (
            <AreaChart data={chartData} margin={margin}>
              {lines}
            </AreaChart>
          ) : (
            <LineChart data={chartData} margin={margin}>
              {lines}
            </LineChart>
          )}
        </ResponsiveContainer>
      </Box>

      {showNames && (
        <Group gap={16} mt={10} wrap="wrap">
          {resolved.map((s, i) => (
            <Group key={i} gap={6} wrap="nowrap">
              <Box w={16} h={2} style={{ backgroundColor: s.color, flex: 'none' }} />
              <Text ff="monospace" fz={11} c="var(--color-text-secondary)" style={{ letterSpacing: '0.04em' }}>
                {s.name}
              </Text>
            </Group>
          ))}
        </Group>
      )}
    </Box>
  )
}

/* ------------------------------------------------------------------ */
/* Atlas (unchanged)                                                    */
/* ------------------------------------------------------------------ */

function AtlasSparkline({
  data = DEFAULT_DATA,
  height = 48,
  width = '100%',
  variant = 'line',
  color = seriesColor(0),
  strokeWidth = 2,
}: SparklineProps) {
  // Unique gradient id so multiple sparklines on a page don't collide.
  const gradientId = `sparkline-fill-${useId().replace(/:/g, '')}`
  const chartData = data.map((value, index) => ({ index, value }))

  const body =
    variant === 'area' ? (
      <AreaChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            {/* Token color fading to transparent — an alpha ramp, not a new hue. */}
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={strokeWidth}
          fill={`url(#${gradientId})`}
          isAnimationActive={false}
          dot={false}
        />
      </AreaChart>
    ) : (
      <LineChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={strokeWidth}
          isAnimationActive={false}
          dot={false}
        />
      </LineChart>
    )

  return (
    <div style={{ width, height }}>
      <ResponsiveContainer width="100%" height="100%">
        {body}
      </ResponsiveContainer>
    </div>
  )
}
