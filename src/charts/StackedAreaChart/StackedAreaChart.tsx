import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '../ChartCard'
import { AXIS_LINE, AXIS_TICK, GRID_DASH, GRID_STROKE, seriesColor, TOOLTIP_PROPS } from '../chartTheme'
import { EditableAxisTick } from '../chartEditable'

const SERIES = [
  { key: 'compute', label: 'Compute', color: seriesColor(0) },
  { key: 'storage', label: 'Storage', color: seriesColor(1) },
  { key: 'network', label: 'Network', color: seriesColor(2) },
  { key: 'database', label: 'Database', color: seriesColor(3) },
]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const DATA = MONTHS.map((month, i) => ({
  month,
  compute: Math.round(1600 + Math.sin(i * 0.55) * 300 + i * 40),
  storage: Math.round(1100 + Math.sin(i * 0.7 + 1) * 180 + i * 18),
  network: Math.round(800 + Math.sin(i * 0.9 + 2) * 140),
  database: Math.round(600 + Math.sin(i * 0.5 + 3) * 110),
}))

const moneyFormat = (v: number) => `$${v / 1000}K`

export interface StackedAreaChartProps {
  title?: string
  height?: number
  /** Show pencils next to the title, legend, and axis ticks (edit state). */
  editable?: boolean
}

/** Stacked area: four infrastructure cost series summed per month. */
export function StackedAreaChart({ title = 'Stacked Area', height = 264, editable = false }: StackedAreaChartProps) {
  return (
    <ChartCard title={title} height={height} editable={editable} legend={SERIES.map((s) => ({ label: s.label, color: s.color }))}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={DATA} margin={{ top: 8, right: 8, bottom: 0, left: 4 }}>
          <defs>
            {SERIES.map((s) => (
              <linearGradient key={s.key} id={`stackedArea-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.85} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0.55} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke={GRID_STROKE} strokeDasharray={GRID_DASH} vertical={false} />
          <XAxis
            dataKey="month"
            tick={editable ? <EditableAxisTick axis="x" /> : AXIS_TICK}
            tickLine={false}
            axisLine={AXIS_LINE}
            tickMargin={10}
          />
          <YAxis
            tick={editable ? <EditableAxisTick axis="y" formatter={moneyFormat} /> : AXIS_TICK}
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={moneyFormat}
            domain={[0, 6000]}
            ticks={[0, 2000, 4000, 6000]}
          />
          <Tooltip {...TOOLTIP_PROPS} />
          {SERIES.map((s) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stackId="cost"
              stroke={s.color}
              strokeWidth={1.5}
              fill={`url(#stackedArea-${s.key})`}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
