import { Box, Group, Stack, Text } from '@mantine/core'
import { ArrowDown, ArrowUp } from '@untitledui/icons'
import { ChartCard } from '../../charts/ChartCard'
import { seriesColor } from '../../charts/chartTheme'
import { token } from '../../theme'
import { Sparkline } from '../Sparkline'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * stat card don't break. Some of these may not be part of the long-term system.
 *
 * A single headline metric: a big value + unit, a colored delta chip (up =
 * success, down = error), high / low sub-stats, and a {@link Sparkline} along the
 * bottom. Built on the shared {@link ChartCard} chrome so it matches the catalog;
 * every color resolves to a palette token (the chip tint is a `color-mix` of the
 * semantic token), so it restyles per Brand / scheme.
 */
export interface StatCardProps {
  /** Card header / metric name. */
  title?: string
  /** The headline figure, e.g. `'109.65'`. */
  value?: string
  /** Unit shown after the figure and in the H/L line, e.g. `'Bcf/d'`. */
  unit?: string
  /** Absolute change over the period (sign drives direction when `deltaPercent` is
   *  absent). Omit both `delta` and `deltaPercent` to hide the delta badge. */
  delta?: number
  /** Percentage change; its sign sets up (success) vs down (error). Omit to hide the badge. */
  deltaPercent?: number
  /** Period high. */
  high?: string
  /** Period low. */
  low?: string
  /** Sparkline series, oldest → newest. */
  data?: number[]
  /** Sparkline color. Defaults to the first series token (independent of delta). */
  sparklineColor?: string
  /** Show the ChartCard edit pencil next to the title. */
  editable?: boolean
  /** Overall card body height in px. Smaller values tuck the sparkline closer
   *  to the H/L line (the body is bottom-aligned). */
  height?: number
}

export function StatCard({
  title = 'US dry gas, 120 days',
  value = '109.65',
  unit = 'Bcf/d',
  delta,
  deltaPercent,
  high = '113.93',
  low = '107.83',
  data,
  sparklineColor = seriesColor(0),
  editable = false,
  height = 168,
}: StatCardProps) {
  const direction = deltaPercent ?? delta
  const hasDelta = direction !== undefined
  const isUp = (direction ?? 0) >= 0
  const semantic = isUp ? token.success : token.error
  const DeltaIcon = isUp ? ArrowUp : ArrowDown
  const sign = isUp ? '+' : '-'

  return (
    <ChartCard title={title} height={height} editable={editable}>
      <Stack h="100%" justify="space-between" gap={12}>
        <Stack gap={10}>
          {/* Headline figure. */}
          <Text fz={34} fw={700} c={token.text} lh={1.05}>
            {value}
            <Text span fz={20} fw={500} c={token.textSecondary} ml={8}>
              {unit}
            </Text>
          </Text>

          {/* Delta chip — a faint tint of the semantic token. Hidden when no
              delta is supplied. */}
          {hasDelta && (
            <Group gap={0}>
              <Group
                gap={4}
                align="center"
                wrap="nowrap"
                style={{
                  background: `color-mix(in srgb, ${semantic} 15%, transparent)`,
                  borderRadius: 'var(--atlas-pill-radius)',
                  padding: '2px 10px',
                }}
              >
                <DeltaIcon width={13} height={13} style={{ color: semantic, flexShrink: 0 }} />
                <Text fz={13} fw={500} c={semantic}>
                  {delta !== undefined && `${Math.abs(delta)} `}({sign}
                  {Math.abs(deltaPercent ?? 0).toFixed(2)}%)
                </Text>
              </Group>
            </Group>
          )}

          {/* High / low sub-stats. */}
          <Group gap={20} wrap="nowrap">
            <Text fz={13} c={token.textSecondary}>
              H: {high} {unit}
            </Text>
            <Text fz={13} c={token.textSecondary}>
              L: {low} {unit}
            </Text>
          </Group>
        </Stack>

        {/* Trend line pinned to the bottom. */}
        <Box>
          <Sparkline data={data} color={sparklineColor} height={44} />
        </Box>
      </Stack>
    </ChartCard>
  )
}
