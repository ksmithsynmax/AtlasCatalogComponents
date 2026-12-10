import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '../ChartCard'
import { AXIS_LINE, AXIS_TICK, GRID_DASH, GRID_STROKE, seriesColor, TOOLTIP_PROPS } from '../chartTheme'
import { EditableAxisTick } from '../chartEditable'

const SERIES = [
  { key: 'web', label: 'Web', color: seriesColor(0) },
  { key: 'mobile', label: 'Mobile', color: seriesColor(1) },
  { key: 'api', label: 'API', color: seriesColor(2) },
]

const dayLabel = (offset: number) =>
  new Date(2026, 0, 1 + offset).toLocaleString('en-US', { month: 'short', day: 'numeric' })

/** Deterministic wavy traffic over ~11 weeks, so the story is stable across renders. */
const DATA = Array.from({ length: 27 }, (_, i) => ({
  date: dayLabel(i * 3),
  web: Math.round(2900 + Math.sin(i * 0.5) * 220 + i * 10),
  mobile: Math.round(1950 + Math.sin(i * 0.6 + 1) * 180),
  api: Math.round(3150 + i * 48 + Math.sin(i * 0.7) * 260),
}))

const kFormat = (v: number) => (v >= 1000 ? `${v / 1000}K` : `${v}`)

export interface TimeSeriesChartProps {
  title?: string
  /** Chart body height in px. */
  height?: number
  /** Show pencils next to the title, legend, and axis ticks (edit state). */
  editable?: boolean
}

/** Multi-line time series: three traffic sources over time, one line per series color. */
export function TimeSeriesChart({ title = 'Time Series', height = 264, editable = false }: TimeSeriesChartProps) {
  return (
    <ChartCard title={title} height={height} editable={editable} legend={SERIES.map((s) => ({ label: s.label, color: s.color }))}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={DATA} margin={{ top: 8, right: 8, bottom: 0, left: -6 }}>
          <CartesianGrid stroke={GRID_STROKE} strokeDasharray={GRID_DASH} vertical={false} />
          <XAxis
            dataKey="date"
            tick={editable ? <EditableAxisTick axis="x" /> : AXIS_TICK}
            tickLine={false}
            axisLine={AXIS_LINE}
            minTickGap={28}
            tickMargin={10}
          />
          <YAxis
            tick={editable ? <EditableAxisTick axis="y" formatter={kFormat} /> : AXIS_TICK}
            tickLine={false}
            axisLine={false}
            width={40}
            tickFormatter={kFormat}
            domain={[0, 6000]}
            ticks={[0, 2000, 4000, 6000]}
          />
          <Tooltip {...TOOLTIP_PROPS} />
          {SERIES.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3, strokeWidth: 0 }}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
