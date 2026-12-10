import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '../ChartCard'
import { AXIS_LINE, AXIS_TICK, GRID_DASH, GRID_STROKE, seriesColor, TOOLTIP_PROPS } from '../chartTheme'
import { EditableAxisTick } from '../chartEditable'

const REVENUE = seriesColor(0)
const CONVERSION = seriesColor(3)

const rand = (seed: number) => {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

const dayLabel = (offset: number) =>
  new Date(2026, 0, 1 + offset).toLocaleString('en-US', { month: 'short', day: 'numeric' })

/** ~6 months of weekly revenue + conversion, deterministic. */
const DATA = Array.from({ length: 26 }, (_, i) => ({
  date: dayLabel(i * 7),
  revenue: Math.round(47000 + Math.sin(i * 0.5) * 3500 + rand(i) * 2500),
  conversion: Number((3.1 + Math.sin(i * 0.6 + 1) * 0.35 + rand(i * 2) * 0.2).toFixed(2)),
}))

const moneyFormat = (v: number) => `$${Math.round(v / 1000)}K`
const pctFormat = (v: number) => `${v}%`

export interface DualAxisChartProps {
  title?: string
  height?: number
  /** Show pencils next to the title, legend, and axis ticks (edit state). */
  editable?: boolean
}

/** Dual-axis: a revenue area on the left axis and a conversion-rate line on the right. */
export function DualAxisChart({ title = 'Dual Axis Time Series', height = 264, editable = false }: DualAxisChartProps) {
  return (
    <ChartCard
      title={title}
      height={height}
      editable={editable}
      legend={[
        { label: 'Revenue ($)', color: REVENUE },
        { label: 'Conversion (%)', color: CONVERSION },
      ]}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={DATA} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
          <defs>
            <linearGradient id="dualAxisRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={REVENUE} stopOpacity={0.35} />
              <stop offset="100%" stopColor={REVENUE} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={GRID_STROKE} strokeDasharray={GRID_DASH} vertical={false} />
          <XAxis
            dataKey="date"
            tick={editable ? <EditableAxisTick axis="x" /> : AXIS_TICK}
            tickLine={false}
            axisLine={AXIS_LINE}
            minTickGap={32}
            tickMargin={10}
          />
          <YAxis
            yAxisId="rev"
            tick={editable ? <EditableAxisTick axis="y" formatter={moneyFormat} /> : AXIS_TICK}
            tickLine={false}
            axisLine={false}
            width={48}
            tickFormatter={moneyFormat}
            domain={[0, 60000]}
            ticks={[0, 20000, 40000, 60000]}
          />
          <YAxis
            yAxisId="conv"
            orientation="right"
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            width={40}
            tickFormatter={pctFormat}
            domain={[0, 4]}
            ticks={[0, 1, 2, 3, 4]}
          />
          <Tooltip {...TOOLTIP_PROPS} />
          <Area
            yAxisId="rev"
            type="monotone"
            dataKey="revenue"
            name="Revenue ($)"
            stroke={REVENUE}
            strokeWidth={2}
            fill="url(#dualAxisRevenue)"
            isAnimationActive={false}
          />
          <Line
            yAxisId="conv"
            type="monotone"
            dataKey="conversion"
            name="Conversion (%)"
            stroke={CONVERSION}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 3, strokeWidth: 0 }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
