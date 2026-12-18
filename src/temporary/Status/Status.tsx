import { Box, Group, Text } from '@mantine/core'
import { token } from '../../theme'
import { useBrand } from '../../ThemeProvider'
import classes from './Status.module.css'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * status light don't break. Some of these may not be part of the long-term system.
 *
 * The state of a source, feed, or system. Atlas is a traffic-light dot (green /
 * yellow / red) mapped to the semantic palette. Editorial uses an 8px square
 * (never a dot): operational (green), degraded (orange, half-filled), outage
 * (red), not-monitored (outline), streaming (grey). The state word is always
 * shown, so it reads without colour. It renders as a line (lists) or an outlined
 * tag (tables / headers), and also supports a separate never-red trend form
 * (rising / flat / falling arrows, with an optional figure). Tokens only.
 */
export type StatusTone = 'success' | 'warning' | 'error'

/** Editorial status states. */
export type StatusState = 'operational' | 'degraded' | 'outage' | 'notMonitored' | 'streaming'

/** Editorial trend direction — a figure's movement, not a status (never red). */
export type StatusTrend = 'rising' | 'flat' | 'falling'

export interface StatusThresholds {
  /** `value >= good` → green (success). */
  good: number
  /** `value >= warn` (but `< good`) → yellow (warning); below → red (error). */
  warn: number
}

export interface StatusProps {
  /** Explicit tone (Atlas). Overrides `value`/`thresholds` when set. */
  tone?: StatusTone
  /** Numeric value evaluated against `thresholds` when `tone` is not given. */
  value?: number
  /** Cutoffs mapping `value` → tone. */
  thresholds?: StatusThresholds
  /** Text beside the marker. Defaults to the state's word (Editorial). */
  label?: string
  /** Atlas: `dot` | `badge`. Editorial: `line` (lists) | `tag` (tables/headers). */
  variant?: 'dot' | 'badge' | 'line' | 'tag'
  /** Marker diameter in px (Atlas dot). */
  size?: number
  /** Editorial status state. Overrides `tone`/`value` when set. */
  state?: StatusState
  /** Editorial trend form. When set, renders a trend indicator instead of a status. */
  trend?: StatusTrend
  /** Figure shown after the trend label, e.g. `'−1.1%'` (Editorial trend). */
  figure?: string
}

const TONE_COLOR: Record<StatusTone, string> = {
  success: token.success,
  warning: token.warning,
  error: token.error,
}

/** Resolve the tone: explicit wins, else value vs thresholds (good → warn → else). */
function resolveTone(tone: StatusTone | undefined, value: number, thresholds: StatusThresholds): StatusTone {
  if (tone) return tone
  if (value >= thresholds.good) return 'success'
  if (value >= thresholds.warn) return 'warning'
  return 'error'
}

export function Status(props: StatusProps) {
  const { brand } = useBrand()
  return brand === 'editorial' ? <EditorialStatus {...props} /> : <AtlasStatus {...props} />
}

/* ------------------------------------------------------------------ */
/* Editorial                                                            */
/* ------------------------------------------------------------------ */

const STATE_CLASS: Record<StatusState, string> = {
  operational: classes.operational,
  degraded: classes.degraded,
  outage: classes.outage,
  notMonitored: classes.notMonitored,
  streaming: classes.streaming,
}

const STATE_WORD: Record<StatusState, string> = {
  operational: 'Operational',
  degraded: 'Degraded',
  outage: 'Outage',
  notMonitored: 'Not monitored',
  streaming: 'Streaming',
}

const TONE_STATE: Record<StatusTone, StatusState> = {
  success: 'operational',
  warning: 'degraded',
  error: 'outage',
}

const TREND_GLYPH: Record<StatusTrend, string> = {
  rising: '▲',
  flat: '–',
  falling: '▼',
}

const TREND_ARROW_CLASS: Record<StatusTrend, string> = {
  rising: classes.arrowRising,
  flat: classes.arrowFlat,
  falling: classes.arrowFalling,
}

function EditorialStatus({
  tone,
  value = 2.4,
  thresholds = { good: 0, warn: -2 },
  label,
  variant = 'line',
  state,
  trend,
  figure,
}: StatusProps) {
  // Trend is its own form — never red.
  if (trend) {
    return (
      <Box className={classes.trend} role="status">
        <span className={`${classes.trendArrow} ${TREND_ARROW_CLASS[trend]}`} aria-hidden>
          {TREND_GLYPH[trend]}
        </span>
        <span className={classes.trendLabel}>{label ?? `US output · ${trend}`}</span>
        {figure && <span className={classes.trendFigure}>{figure}</span>}
      </Box>
    )
  }

  const resolvedState = state ?? TONE_STATE[resolveTone(tone, value, thresholds)]
  const word = label ?? STATE_WORD[resolvedState]
  const square = <Box component="span" className={`${classes.square} ${STATE_CLASS[resolvedState]}`} aria-hidden />

  // Outlined tag for tables/headers; plain line for lists.
  if (variant === 'tag' || variant === 'badge') {
    const tagLabelClass = resolvedState === 'notMonitored' ? `${classes.tagLabel} ${classes.labelMuted}` : classes.tagLabel
    return (
      <Box className={classes.tag} role="status">
        {square}
        <span className={tagLabelClass}>{word}</span>
      </Box>
    )
  }

  const lineLabelClass = [
    classes.lineLabel,
    resolvedState === 'outage' && classes.labelBold,
    resolvedState === 'notMonitored' && classes.labelMuted,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Box className={classes.line} role="status">
      {square}
      <span className={lineLabelClass}>{word}</span>
    </Box>
  )
}

/* ------------------------------------------------------------------ */
/* Atlas (unchanged)                                                    */
/* ------------------------------------------------------------------ */

function AtlasStatus({
  tone,
  value = 2.4,
  thresholds = { good: 0, warn: -2 },
  label = 'US output',
  variant = 'dot',
  size = 10,
}: StatusProps) {
  const resolved = resolveTone(tone, value, thresholds)
  const color = TONE_COLOR[resolved]

  const dot = (
    <Box w={size} h={size} style={{ background: color, borderRadius: '50%', flexShrink: 0 }} aria-hidden />
  )

  if (variant === 'badge') {
    return (
      <Group
        gap={8}
        align="center"
        wrap="nowrap"
        display="inline-flex"
        style={{
          background: `color-mix(in srgb, ${color} 15%, transparent)`,
          borderRadius: 'var(--atlas-pill-radius)',
          padding: '4px 12px',
        }}
        role="status"
      >
        {dot}
        {label && (
          <Text fz={13} fw={500} c={color}>
            {label}
          </Text>
        )}
      </Group>
    )
  }

  return (
    <Group gap={8} align="center" wrap="nowrap" role="status">
      {dot}
      {label && (
        <Text fz={13} c={token.text}>
          {label}
        </Text>
      )}
    </Group>
  )
}
