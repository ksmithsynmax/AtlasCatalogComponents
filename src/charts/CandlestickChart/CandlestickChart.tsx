import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '../ChartCard'
import { AXIS_LINE, AXIS_TICK, chartDown, chartUp, GRID_DASH, GRID_STROKE, TOOLTIP_PROPS } from '../chartTheme'
import { EditableAxisTick } from '../chartEditable'

const rand = (seed: number) => {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

const dayLabel = (offset: number) => new Date(2026, 0, 1 + offset).toLocaleString('en-US', { month: 'short', day: 'numeric' })

interface Candle {
  date: string
  open: number
  close: number
  high: number
  low: number
  /** [low, high] floating-bar range Recharts uses to position the shape. */
  range: [number, number]
}

/** Deterministic OHLC walk, roughly $140–$200. */
const DATA: Candle[] = (() => {
  const out: Candle[] = []
  let prev = 158
  for (let i = 0; i < 28; i++) {
    const open = prev
    const close = Math.max(143, Math.min(197, open + (rand(i * 1.7 + 0.3) - 0.46) * 9))
    const high = Math.max(open, close) + rand(i * 2.3 + 1) * 3.5
    const low = Math.min(open, close) - rand(i * 3.1 + 2) * 3.5
    prev = close
    const r = (n: number) => Number(n.toFixed(2))
    out.push({ date: dayLabel(i), open: r(open), close: r(close), high: r(high), low: r(low), range: [r(low), r(high)] })
  }
  return out
})()

const moneyFormat = (v: number) => `$${v}`

interface CandleShapeProps {
  x?: number
  y?: number
  width?: number
  height?: number
  payload?: Candle
}

/** Draws wick + body from the floating bar's pixel box, so it needs no access to axis internals. */
function CandleShape({ x = 0, y = 0, width = 0, height = 0, payload }: CandleShapeProps) {
  if (!payload) return null
  const { open, close, high, low } = payload
  const ratio = height / (high - low || 1)
  const up = close >= open
  const color = up ? chartUp : chartDown
  const cx = x + width / 2
  const yOpen = y + (high - open) * ratio
  const yClose = y + (high - close) * ratio
  const bodyTop = Math.min(yOpen, yClose)
  const bodyHeight = Math.max(1, Math.abs(yClose - yOpen))
  const bodyWidth = Math.max(3, Math.min(width * 0.7, 9))
  return (
    <g>
      <line x1={cx} x2={cx} y1={y} y2={y + height} stroke={color} strokeWidth={1} />
      <rect
        x={cx - bodyWidth / 2}
        y={bodyTop}
        width={bodyWidth}
        height={bodyHeight}
        rx={1}
        fill={up ? 'var(--color-card)' : color}
        stroke={color}
        strokeWidth={1}
      />
    </g>
  )
}

interface CandleTooltipProps {
  active?: boolean
  payload?: { payload: Candle }[]
}

function CandleTooltip({ active, payload }: CandleTooltipProps) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  const rows: [string, number][] = [
    ['O', d.open],
    ['H', d.high],
    ['L', d.low],
    ['C', d.close],
  ]
  return (
    <div style={TOOLTIP_PROPS.contentStyle}>
      <div style={TOOLTIP_PROPS.labelStyle}>{d.date}</div>
      {rows.map(([k, v]) => (
        <div key={k} style={{ ...TOOLTIP_PROPS.itemStyle, display: 'flex', gap: 8, justifyContent: 'space-between' }}>
          <span>{k}</span>
          <span>${v}</span>
        </div>
      ))}
    </div>
  )
}

export interface CandlestickChartProps {
  title?: string
  height?: number
  /** Show pencils next to the title, legend, and axis ticks (edit state). */
  editable?: boolean
}

/** Candlestick: OHLC price, up candles use the success token, down candles use the error token. */
export function CandlestickChart({ title = 'Candlestick', height = 264, editable = false }: CandlestickChartProps) {
  return (
    <ChartCard
      title={title}
      height={height}
      editable={editable}
      legend={[
        { label: 'Up', color: chartUp },
        { label: 'Down', color: chartDown },
      ]}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={DATA} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={GRID_STROKE} strokeDasharray={GRID_DASH} vertical={false} />
          <XAxis
            dataKey="date"
            tick={editable ? <EditableAxisTick axis="x" /> : AXIS_TICK}
            tickLine={false}
            axisLine={AXIS_LINE}
            interval={4}
            tickMargin={10}
          />
          <YAxis
            tick={editable ? <EditableAxisTick axis="y" formatter={moneyFormat} /> : AXIS_TICK}
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={moneyFormat}
            domain={[140, 200]}
            ticks={[140, 160, 180, 200]}
          />
          <Tooltip content={<CandleTooltip />} cursor={{ fill: 'color-mix(in srgb, var(--color-text) 6%, transparent)' }} />
          <Bar dataKey="range" shape={<CandleShape />} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
