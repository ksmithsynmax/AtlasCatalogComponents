import { Box, Group, Stack, Text } from '@mantine/core'
import { useEffect, useRef, useState } from 'react'
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'recharts'
import { ChartCard } from '../../charts/ChartCard'
import { seriesColor } from '../../charts/chartTheme'
import { token } from '../../theme'
import { useBrand } from '../../ThemeProvider'
import classes from './Gauge.module.css'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * gauge don't break. Some of these may not be part of the long-term system.
 *
 * One reading against a limit: utilization, capacity, progress to a target.
 * Atlas keeps the original Recharts radial gauge; Editorial renders a flat arc
 * (or a compact linear meter) with a limit tick, a blue fill that turns red past
 * the limit, and a sweep + count-up on entry. All colors resolve to palette tokens.
 */
export interface GaugeProps {
  /** Card title. */
  title?: string
  /** Current value (clamped to `0…max`). Pass `null` for the no-data state. */
  value?: number | null
  /** The top of the scale. */
  max?: number
  /** Optional limit/target. When set, draws the tick and drives the state. */
  limit?: number
  /** Suffix after the figure, e.g. `'%'`. */
  unit?: string
  /** Caption under the figure. */
  label?: string
  /** Arc vs. compact linear meter (for lists / tight spaces). */
  variant?: 'arc' | 'linear'
  /** How close (in value units) to the limit still counts as "near". */
  nearThreshold?: number
  /** Context line shown in the no-data state. */
  noDataLabel?: string
  /** Arc color (Atlas only). Defaults to the first series token. */
  color?: string
  /** Chart body height in px (Atlas only). */
  height?: number
  /** Show pencils next to the title (edit state). */
  editable?: boolean
}

export function Gauge(props: GaugeProps) {
  const { brand } = useBrand()
  return brand === 'editorial' ? <EditorialGauge {...props} /> : <AtlasGauge {...props} />
}

type GaugeState = 'no-data' | 'in-range' | 'near' | 'over'

/** Which state a reading is in, given its limit and the near threshold. */
function deriveState(value: number | null | undefined, limit: number | undefined, near: number): GaugeState {
  if (value == null) return 'no-data'
  if (limit == null) return 'in-range'
  if (value > limit) return 'over'
  if (limit - value <= near) return 'near'
  return 'in-range'
}

/** The single grey context line (and which token colors its square, if any). */
function contextFor(
  state: GaugeState,
  value: number,
  limit: number | undefined,
  unit: string,
  noDataLabel: string,
): { text: string; square: string | null } {
  switch (state) {
    case 'no-data':
      return { text: noDataLabel, square: null }
    case 'over':
      return { text: `${value - (limit ?? 0)} points above the ${limit}${unit} limit`, square: token.error }
    case 'near':
      return { text: `${(limit ?? 0) - value} points below the ${limit}${unit} limit`, square: token.warning }
    default:
      return { text: limit != null ? `Limit ${limit}${unit}` : '', square: null }
  }
}

/** Animate a 0→1 progress once on mount / when the reading changes (reduced-motion safe). */
function useSweep(deps: unknown[]): number {
  const [p, setP] = useState(0)
  const raf = useRef<number | undefined>(undefined)
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setP(1)
      return
    }
    const start = performance.now()
    const dur = 900
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur)
      setP(1 - Math.pow(1 - t, 3)) // easeOutCubic
      if (t < 1) raf.current = requestAnimationFrame(tick)
    }
    setP(0)
    raf.current = requestAnimationFrame(tick)
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return p
}

/* Arc geometry (half circle, 180° → 0° over the top). */
const CX = 100
const CY = 100
const R = 84
const BAND = 16

/** A point on the arc at fraction `f` (0 = left end, 1 = right end). */
function arcPoint(f: number): [number, number] {
  const a = Math.PI * (1 - f)
  return [CX + R * Math.cos(a), CY - R * Math.sin(a)]
}

/** SVG path for the arc segment between two fractions (null if empty). */
function arcSegment(f0: number, f1: number): string | null {
  if (f1 - f0 <= 0.0001) return null
  const [x0, y0] = arcPoint(f0)
  const [x1, y1] = arcPoint(f1)
  return `M ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1}`
}

/** Endpoints for the radial limit tick across the band (null when there's no limit). */
function tickLine(limitFrac: number | null): { x1: number; y1: number; x2: number; y2: number } | null {
  if (limitFrac == null) return null
  const a = Math.PI * (1 - limitFrac)
  const ri = R - BAND / 2 - 4
  const ro = R + BAND / 2 + 4
  return { x1: CX + ri * Math.cos(a), y1: CY - ri * Math.sin(a), x2: CX + ro * Math.cos(a), y2: CY - ro * Math.sin(a) }
}

function EditorialGauge({
  title = 'Gauge',
  value = 68,
  max = 100,
  limit,
  unit = '%',
  label = 'Utilization',
  variant = 'arc',
  nearThreshold = 5,
  noDataLabel = 'No reading',
  editable = false,
}: GaugeProps) {
  const state = deriveState(value, limit, nearThreshold)
  const noData = state === 'no-data'
  const clamped = noData ? 0 : Math.max(0, Math.min(value as number, max))
  const p = useSweep([value, limit, max])

  const valueFrac = (clamped / max) * p
  const limitFrac = limit != null ? limit / max : null
  const blueEnd = limitFrac != null ? Math.min(valueFrac, limitFrac) : valueFrac
  const over = limitFrac != null && valueFrac > limitFrac
  const shown = Math.round(clamped * p)

  const ctx = contextFor(state, clamped, limit, unit, noDataLabel)

  const trackPath = arcSegment(0, 1)
  const bluePath = noData ? null : arcSegment(0, blueEnd)
  const redPath = over ? arcSegment(limitFrac as number, valueFrac) : null
  const tick = tickLine(limitFrac)

  if (variant === 'linear') {
    return (
      <ChartCard title={title} height="auto" editable={editable}>
        <Stack gap={12} w="100%">
          <Group gap={12} wrap="nowrap" w="100%">
            <Box className={classes.track}>
              <Box className={classes.fillBlue} style={{ width: `${blueEnd * 100}%` }} />
              {over && (
                <Box
                  className={classes.fillRed}
                  style={{ left: `${(limitFrac as number) * 100}%`, width: `${(valueFrac - (limitFrac as number)) * 100}%` }}
                />
              )}
              {limitFrac != null && <Box className={classes.ltick} style={{ left: `${limitFrac * 100}%` }} />}
            </Box>
            <Group gap={6} wrap="nowrap" className={classes.linearLabel}>
              {ctx.square && <Box className={classes.square} style={{ backgroundColor: ctx.square }} />}
              <span>{noData ? '—' : `${shown}${unit}`}</span>
            </Group>
          </Group>
          <Text className={classes.label}>{label}</Text>
        </Stack>
      </ChartCard>
    )
  }

  return (
    <ChartCard title={title} height="auto" editable={editable}>
      <Stack gap={10} align="center" w="100%">
        <Box className={classes.arcWrap}>
          {/* Decorative: the figure, label, and context line below carry the meaning. */}
          <svg className={classes.svg} viewBox="0 0 200 110" aria-hidden>

            {trackPath && <path d={trackPath} fill="none" stroke="var(--color-accent-1)" strokeWidth={BAND} />}
            {bluePath && <path d={bluePath} fill="none" stroke="var(--color-primary)" strokeWidth={BAND} />}
            {redPath && <path d={redPath} fill="none" stroke="var(--color-error)" strokeWidth={BAND} />}
            {tick && <line x1={tick.x1} y1={tick.y1} x2={tick.x2} y2={tick.y2} stroke="var(--color-text)" strokeWidth={2} />}
          </svg>
          <Box className={classes.center}>
            <Text span className={classes.value}>
              {noData ? '—' : shown}
              {!noData && (
                <Text span className={classes.unit}>
                  {unit}
                </Text>
              )}
            </Text>
          </Box>
        </Box>
        <Text className={classes.label}>{label}</Text>
        {ctx.text && (
          <Group gap={6} wrap="nowrap" className={classes.context}>
            {ctx.square && <Box className={classes.square} style={{ backgroundColor: ctx.square }} />}
            <span>{ctx.text}</span>
          </Group>
        )}
      </Stack>
    </ChartCard>
  )
}

/** Faint Text tint for the unfilled track — a blend of existing tokens, not a new hue. */
const TRACK_COLOR = 'color-mix(in srgb, var(--color-text) 10%, transparent)'

function AtlasGauge({
  title = 'Gauge',
  value = 68,
  max = 100,
  unit = '%',
  label = 'Utilization',
  color = seriesColor(0),
  height = 220,
  editable = false,
}: GaugeProps) {
  const clamped = Math.max(0, Math.min(value ?? 0, max))
  const data = [{ name: title, value: clamped }]

  // The radial chart draws into a full circle but only the top semicircle shows,
  // so the bottom half of its box is dead space. Render the chart at full height
  // inside a cropped wrapper (top half + room for the figure) so the card hugs
  // the arc instead of leaving a gap beneath it.
  const visibleH = Math.round(height / 2) + 34

  return (
    <ChartCard title={title} height="auto" editable={editable}>
      <Box style={{ position: 'relative', height: visibleH, overflow: 'hidden' }}>
        <Box pos="relative" h={height}>
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              data={data}
              startAngle={180}
              endAngle={0}
              innerRadius="72%"
              outerRadius="100%"
              barSize={18}
            >
              <PolarAngleAxis type="number" domain={[0, max]} angleAxisId={0} tick={false} />
              <RadialBar
                dataKey="value"
                angleAxisId={0}
                background={{ fill: TRACK_COLOR }}
                cornerRadius={999}
                fill={color}
                isAnimationActive={false}
              />
            </RadialBarChart>
          </ResponsiveContainer>
          {/* Center figure — nudged toward the arc's baseline (the diameter). */}
          <Stack
            gap={0}
            align="center"
            justify="center"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <Text fz={32} fw={600} c={token.text} lh={1}>
              {clamped}
              <Text span fz={18} fw={500} c={token.textSecondary}>
                {unit}
              </Text>
            </Text>
            <Text fz={12} c={token.textSecondary} mt={6}>
              {label}
            </Text>
          </Stack>
        </Box>
      </Box>
    </ChartCard>
  )
}
