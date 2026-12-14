import { Box, Stack, Text } from '@mantine/core'
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'recharts'
import { ChartCard } from '../../charts/ChartCard'
import { seriesColor } from '../../charts/chartTheme'
import { token } from '../../theme'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * gauge don't break. Some of these may not be part of the long-term system.
 *
 * A half-circle radial gauge: an arc filling from `0` to `value` over `max`, on a
 * faint track, with the figure in the center. Built on the shared {@link ChartCard}
 * so it gets the same header / divider / edit affordances; all colors resolve to
 * palette tokens, so it restyles per Brand / scheme.
 */
export interface GaugeProps {
  /** Card title. */
  title?: string
  /** Current value (clamped to `0…max`). */
  value?: number
  /** The top of the scale. */
  max?: number
  /** Suffix after the figure, e.g. `'%'`. */
  unit?: string
  /** Caption under the figure. */
  label?: string
  /** Arc color. Defaults to the first series token. */
  color?: string
  /** Chart body height in px. */
  height?: number
  /** Show pencils next to the title (edit state). */
  editable?: boolean
}

/** Faint Text tint for the unfilled track — a blend of existing tokens, not a new hue. */
const TRACK_COLOR = 'color-mix(in srgb, var(--color-text) 10%, transparent)'

export function Gauge({
  title = 'Gauge',
  value = 68,
  max = 100,
  unit = '%',
  label = 'Utilization',
  color = seriesColor(0),
  height = 220,
  editable = false,
}: GaugeProps) {
  const clamped = Math.max(0, Math.min(value, max))
  const data = [{ name: title, value: clamped }]

  return (
    <ChartCard title={title} height={height} editable={editable}>
      <Box pos="relative" h="100%">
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
    </ChartCard>
  )
}
