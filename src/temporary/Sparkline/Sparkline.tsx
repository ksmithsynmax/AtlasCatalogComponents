import { useId } from 'react'
import { Area, AreaChart, Line, LineChart, ResponsiveContainer } from 'recharts'
import { seriesColor } from '../../charts/chartTheme'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * sparkline don't break. Some of these may not be part of the long-term system.
 *
 * A bare inline trend line: no axes, grid, or tooltip — just the shape of a
 * series in a compact space. Colors resolve to palette tokens (via
 * {@link seriesColor}), so it restyles per Brand / scheme like every other chart.
 */
export interface SparklineProps {
  /** The series values, oldest → newest. */
  data?: number[]
  /** Plot height in px. */
  height?: number
  /** Plot width — a number (px) or a CSS width like `'100%'`. */
  width?: number | string
  /** `line` (default) or a filled `area` with a token→transparent gradient. */
  variant?: 'line' | 'area'
  /** Mark color. Defaults to the first series token. */
  color?: string
  /** Stroke thickness of the trend line. */
  strokeWidth?: number
}

const DEFAULT_DATA = [8, 10, 9, 14, 12, 18, 16, 22, 20, 26, 30, 28]

export function Sparkline({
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
