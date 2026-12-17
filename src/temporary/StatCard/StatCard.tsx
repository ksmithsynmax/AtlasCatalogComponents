import { Box, Group, Stack, Text } from '@mantine/core'
import { ArrowDown, ArrowUp } from '@untitledui/icons'
import { ChartCard } from '../../charts/ChartCard'
import { seriesColor } from '../../charts/chartTheme'
import { token } from '../../theme'
import { useBrand } from '../../ThemeProvider'
import { Sparkline } from '../Sparkline'
import classes from './StatCard.module.css'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * stat card don't break. Some of these may not be part of the long-term system.
 *
 * A single headline metric: a big value + unit, a change indicator, high / low
 * sub-stats, and a {@link Sparkline} along the bottom. Atlas uses the shared
 * {@link ChartCard} chrome with a tinted up/down (success/error) delta pill;
 * Editorial is a flat panel with a mono-caps label, a solid square change tag
 * (blue up / text colour down — a fall is never red), an optional red-square
 * warning line, and a no-data state. Every color resolves to a palette token.
 */
export interface StatCardProps {
  /** Card header / metric name. */
  title?: string
  /** The headline figure, e.g. `'109.65'`. */
  value?: string
  /** Unit shown after the figure and in the H/L line, e.g. `'Bcf/d'`. */
  unit?: string
  /** Absolute change over the period (sign drives direction when `deltaPercent` is
   *  absent). Omit both `delta` and `deltaPercent` to hide the change indicator. */
  delta?: number
  /** Percentage change; its sign sets up vs down. Omit to hide the indicator. */
  deltaPercent?: number
  /** Period high. Pass an empty string to hide the H/L line (Editorial). */
  high?: string
  /** Period low. Pass an empty string to hide the H/L line (Editorial). */
  low?: string
  /** Sparkline series, oldest → newest. */
  data?: number[]
  /** Sparkline color. Defaults to the first series token (independent of delta). */
  sparklineColor?: string
  /** Show the ChartCard edit pencil next to the title (Atlas). */
  editable?: boolean
  /** Overall card body height in px. */
  height?: number
  /** A real alert line (red square + message) under the stats (Editorial). */
  warning?: string
  /** No-data state: shows a dash and this "since when" note, no sparkline (Editorial). */
  noReadingSince?: string
}

export function StatCard(props: StatCardProps) {
  const { brand } = useBrand()
  return brand === 'editorial' ? <EditorialStatCard {...props} /> : <AtlasStatCard {...props} />
}

/* ------------------------------------------------------------------ */
/* Editorial                                                            */
/* ------------------------------------------------------------------ */

function EditorialStatCard({
  title = 'US dry gas · 120 days',
  value = '109.65',
  unit = 'Bcf/d',
  delta,
  deltaPercent,
  high = '113.93',
  low = '107.83',
  data,
  height = 232,
  warning,
  noReadingSince,
}: StatCardProps) {
  const direction = deltaPercent ?? delta
  const hasDelta = direction !== undefined
  const up = (direction ?? 0) > 0
  const down = (direction ?? 0) < 0

  // A fall is never red: up = blue, down / zero = the text colour. White-on-fill
  // label resolves to the card color so it inverts correctly in dark mode.
  const tagBg = up ? 'var(--color-primary)' : 'var(--color-text)'
  const tagFg = up ? 'var(--button-on-primary)' : 'var(--color-card)'
  const glyph = up ? '▲' : down ? '▼' : '■'
  const pctSign = up ? '+' : down ? '−' : ''

  const changeText = [
    delta !== undefined ? Math.abs(delta).toFixed(2) : null,
    deltaPercent !== undefined ? `(${pctSign}${Math.abs(deltaPercent).toFixed(2)}%)` : null,
  ]
    .filter(Boolean)
    .join(' ')

  const showRange = !noReadingSince && Boolean(high) && Boolean(low)

  return (
    <Box className={classes.card} style={{ height }}>
      <span className={classes.eyebrow}>{title}</span>

      {noReadingSince ? (
        <>
          <Box className={classes.dash} mt={4} />
          <Text className={classes.noData}>{noReadingSince}</Text>
        </>
      ) : (
        <>
          <Text className={classes.value}>
            {value}
            <span className={classes.unit}>{unit}</span>
          </Text>

          {hasDelta && (
            <Box className={classes.tag} style={{ backgroundColor: tagBg, color: tagFg }}>
              <span aria-hidden>{glyph}</span>
              <span>{changeText}</span>
            </Box>
          )}

          {showRange && (
            <Text className={classes.hl}>
              H {high}
              <span style={{ display: 'inline-block', width: 20 }} />L {low}
            </Text>
          )}

          {warning && (
            <Box className={classes.warn}>
              <Box className={classes.square} style={{ backgroundColor: token.error }} />
              {warning}
            </Box>
          )}

          <Box className={classes.spark}>
            <Sparkline variant="area" data={data} height={56} />
          </Box>
        </>
      )}
    </Box>
  )
}

/* ------------------------------------------------------------------ */
/* Atlas (unchanged)                                                    */
/* ------------------------------------------------------------------ */

function AtlasStatCard({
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
