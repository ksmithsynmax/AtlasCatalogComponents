import { useEffect, useRef, useState } from 'react'
import { Box, Group, Text } from '@mantine/core'
import { Button } from '../../components/Button'
import { token } from '../../theme'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * stream source don't break. Some of these may not be part of the long-term system.
 *
 * The thin status bar for a "hidden" ingester: it shows ingest state (idle →
 * streaming → done) and a running row count, with a button that kicks off a push.
 * The real ingester would write rows into a table (e.g. `gas_ticks`) that a KPI /
 * table then query; here the push is **simulated** so the control is self-contained.
 * Colors resolve to palette tokens, so it restyles per Brand / scheme.
 */
type IngestState = 'idle' | 'streaming' | 'done'

export interface StreamSourceProps {
  /** Destination table the ingester writes into (shown in the status text). */
  tableName?: string
  /** Total rows the simulated push produces. */
  rowTarget?: number
  /** Trigger button label. */
  label?: string
  /** Called once the simulated push reaches `rowTarget`. */
  onComplete?: () => void
}

/** Dot color per state — neutral idle, warning while streaming, success when done. */
const STATE_COLOR: Record<IngestState, string> = {
  idle: token.textSecondary,
  streaming: token.warning,
  done: token.success,
}

export function StreamSource({
  tableName = 'gas_ticks',
  rowTarget = 700,
  label = 'Stream 10 days of regional gas output',
  onComplete,
}: StreamSourceProps) {
  const [state, setState] = useState<IngestState>('idle')
  const [rows, setRows] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Tidy up the timer if the component unmounts mid-stream.
  useEffect(() => () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [])

  const startStream = () => {
    if (state === 'streaming') return
    setState('streaming')
    setRows(0)
    const step = Math.max(1, Math.round(rowTarget / 60))
    intervalRef.current = setInterval(() => {
      setRows((current) => {
        const next = current + step
        if (next >= rowTarget) {
          if (intervalRef.current) clearInterval(intervalRef.current)
          setState('done')
          onComplete?.()
          return rowTarget
        }
        return next
      })
    }, 120)
  }

  const statusText =
    state === 'idle'
      ? `Idle · pushes rows into ${tableName}`
      : state === 'streaming'
        ? `Streaming… ${rows.toLocaleString()} rows → ${tableName}`
        : `Done · ${rows.toLocaleString()} rows → ${tableName}`

  return (
    <Box
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        background: token.card,
        border: '1px solid var(--mantine-color-default-border)',
        borderRadius: 'var(--atlas-radius)',
        padding: '8px 12px',
      }}
    >
      <Group gap={8} align="center" wrap="nowrap" miw={0}>
        <Box
          w={8}
          h={8}
          style={{ background: STATE_COLOR[state], borderRadius: '50%', flexShrink: 0 }}
          aria-hidden
        />
        <Text ff="monospace" fz={12} c={token.textSecondary} truncate>
          {statusText}
        </Text>
      </Group>
      <Button size="xs" onClick={startStream} loading={state === 'streaming'} style={{ flexShrink: 0 }}>
        {label}
      </Button>
    </Box>
  )
}
