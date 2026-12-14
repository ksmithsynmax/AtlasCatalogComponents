import { Box, Group, Text } from '@mantine/core'
import { token } from '../../theme'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * status light don't break. Some of these may not be part of the long-term system.
 *
 * A traffic light: a single dot (and optional label) that turns green / yellow /
 * red. The tone comes either from an explicit `tone` or from a numeric `value`
 * against `thresholds`. Maps straight to the semantic palette tokens
 * (`success` / `warning` / `error`), so it restyles per Brand / scheme.
 */
export type StatusTone = 'success' | 'warning' | 'error'

export interface StatusThresholds {
  /** `value >= good` → green (success). */
  good: number
  /** `value >= warn` (but `< good`) → yellow (warning); below → red (error). */
  warn: number
}

export interface StatusProps {
  /** Explicit tone. Overrides `value`/`thresholds` when set. */
  tone?: StatusTone
  /** Numeric value evaluated against `thresholds` when `tone` is not given. */
  value?: number
  /** Cutoffs mapping `value` → tone. */
  thresholds?: StatusThresholds
  /** Text beside the light. */
  label?: string
  /** `dot` (default) = bare dot + text; `badge` = filled pill. */
  variant?: 'dot' | 'badge'
  /** Dot diameter in px. */
  size?: number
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

export function Status({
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
    <Box
      w={size}
      h={size}
      style={{ background: color, borderRadius: '50%', flexShrink: 0 }}
      aria-hidden
    />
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
