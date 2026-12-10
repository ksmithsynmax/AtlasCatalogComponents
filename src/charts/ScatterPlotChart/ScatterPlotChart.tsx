import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'recharts'
import { ChartCard } from '../ChartCard'
import { AXIS_LINE, AXIS_TICK, GRID_DASH, GRID_STROKE, seriesColor, TOOLTIP_PROPS } from '../chartTheme'
import { EditableAxisTick } from '../chartEditable'

/** Deterministic pseudo-random in [0,1) so the scatter is stable across renders. */
const rand = (seed: number) => {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

const SEGMENT_A = Array.from({ length: 42 }, (_, i) => ({
  x: Math.round(20 + rand(i * 1.3 + 0.5) * 34),
  y: Math.round(1900 + rand(i * 2.7 + 1.1) * 640),
}))
const SEGMENT_B = Array.from({ length: 42 }, (_, i) => ({
  x: Math.round(58 + rand(i * 1.9 + 5) * 42),
  y: Math.round(2480 + rand(i * 3.1 + 2) * 760),
}))

const SERIES = [
  { label: 'Segment A', color: seriesColor(0), data: SEGMENT_A },
  { label: 'Segment B', color: seriesColor(1), data: SEGMENT_B },
]

const kFormat = (v: number) => (v >= 1000 ? `${v / 1000}K` : `${v}`)

export interface ScatterPlotChartProps {
  title?: string
  height?: number
  /** Show pencils next to the title, legend, and axis ticks (edit state). */
  editable?: boolean
}

/** Scatter plot: two labelled segments of points, one series color each. */
export function ScatterPlotChart({ title = 'Scatter Plot', height = 264, editable = false }: ScatterPlotChartProps) {
  return (
    <ChartCard title={title} height={height} editable={editable} legend={SERIES.map((s) => ({ label: s.label, color: s.color }))}>
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 12, bottom: 0, left: -6 }}>
          <CartesianGrid stroke={GRID_STROKE} strokeDasharray={GRID_DASH} />
          <XAxis
            type="number"
            dataKey="x"
            tick={editable ? <EditableAxisTick axis="x" formatter={String} /> : AXIS_TICK}
            tickLine={false}
            axisLine={AXIS_LINE}
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickMargin={10}
          />
          <YAxis
            type="number"
            dataKey="y"
            tick={editable ? <EditableAxisTick axis="y" formatter={kFormat} /> : AXIS_TICK}
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={kFormat}
            domain={[1500, 3500]}
            ticks={[1500, 2000, 2500, 3000, 3500]}
          />
          <ZAxis range={[36, 36]} />
          <Tooltip {...TOOLTIP_PROPS} cursor={{ stroke: 'color-mix(in srgb, var(--color-text) 20%, transparent)', strokeDasharray: '3 3' }} />
          {SERIES.map((s) => (
            <Scatter key={s.label} name={s.label} data={s.data} fill={s.color} fillOpacity={0.9} isAnimationActive={false} />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
