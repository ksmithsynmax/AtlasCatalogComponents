import { Bar, BarChart as RBarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '../ChartCard'
import { AXIS_LINE, AXIS_TICK, GRID_DASH, GRID_STROKE, seriesColor, TOOLTIP_PROPS } from '../chartTheme'
import { EditableAxisTick } from '../chartEditable'

const SERIES = [
  { key: 'new', label: 'New', color: seriesColor(0) },
  { key: 'returning', label: 'Returning', color: seriesColor(1) },
]

const DATA = [
  { month: 'Jan', new: 1320, returning: 3380 },
  { month: 'Feb', new: 1280, returning: 3560 },
  { month: 'Mar', new: 1420, returning: 3300 },
  { month: 'Apr', new: 1360, returning: 3480 },
  { month: 'May', new: 1500, returning: 3420 },
  { month: 'Jun', new: 1460, returning: 3600 },
  { month: 'Jul', new: 1540, returning: 3360 },
  { month: 'Aug', new: 1480, returning: 3520 },
]

const kFormat = (v: number) => (v >= 1000 ? `${v / 1000}K` : `${v}`)

export interface BarChartProps {
  title?: string
  height?: number
  /** Show pencils next to the title, legend, and axis ticks (edit state). */
  editable?: boolean
}

/** Grouped bars: new vs returning visitors per month, rounded tops, two series colors. */
export function BarChart({ title = 'Bar Chart', height = 264, editable = false }: BarChartProps) {
  return (
    <ChartCard title={title} height={height} editable={editable} legend={SERIES.map((s) => ({ label: s.label, color: s.color }))}>
      <ResponsiveContainer width="100%" height="100%">
        <RBarChart data={DATA} margin={{ top: 8, right: 8, bottom: 0, left: -6 }} barCategoryGap="28%" barGap={4}>
          <CartesianGrid stroke={GRID_STROKE} strokeDasharray={GRID_DASH} vertical={false} />
          <XAxis
            dataKey="month"
            tick={editable ? <EditableAxisTick axis="x" /> : AXIS_TICK}
            tickLine={false}
            axisLine={AXIS_LINE}
            tickMargin={10}
          />
          <YAxis
            tick={editable ? <EditableAxisTick axis="y" formatter={kFormat} /> : AXIS_TICK}
            tickLine={false}
            axisLine={false}
            width={40}
            tickFormatter={kFormat}
            domain={[0, 4000]}
            ticks={[0, 1000, 2000, 3000, 4000]}
          />
          <Tooltip {...TOOLTIP_PROPS} cursor={{ fill: 'color-mix(in srgb, var(--color-text) 6%, transparent)' }} />
          {SERIES.map((s) => (
            <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={18} isAnimationActive={false} />
          ))}
        </RBarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
