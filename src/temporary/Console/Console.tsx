import { useEffect, useRef, useState } from 'react'
import { Box, Group, Stack, Text } from '@mantine/core'
import { Button } from '../../components/Button'
import { ChartCard } from '../../charts/ChartCard'
import { token } from '../../theme'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * console don't break. Some of these may not be part of the long-term system.
 *
 * A log-style output pane with a "Run demo job" button. Pressing it streams a
 * scripted job's log lines (the real version runs a Python job that summarises a
 * dataset and writes into a `console_log` table — here it is **simulated** so the
 * control is self-contained). Levels map to palette tokens, so it restyles per
 * Brand / scheme.
 */
export type ConsoleLevel = 'info' | 'warn' | 'error' | 'done'

export interface ConsoleLine {
  level: ConsoleLevel
  text: string
}

export interface ConsoleProps {
  /** Card title. */
  title?: string
  /** Trigger button label. */
  runLabel?: string
  /** The scripted job to replay, line by line. */
  job?: ConsoleLine[]
  /** Scroll-area height in px. */
  height?: number
  /** Show the ChartCard edit pencil next to the title. */
  editable?: boolean
}

const LEVEL_COLOR: Record<ConsoleLevel, string> = {
  info: token.textSecondary,
  warn: token.warning,
  error: token.error,
  done: token.success,
}

const DEFAULT_JOB: ConsoleLine[] = [
  { level: 'info', text: 'starting job: summarise dataset_2' },
  { level: 'info', text: 'loading dataset_2 (14,320 rows)' },
  { level: 'info', text: 'computing weekly averages by region' },
  { level: 'warn', text: '3 rows with null output skipped' },
  { level: 'info', text: 'writing 35 summary rows → console_log' },
  { level: 'done', text: 'job complete in 2.4s' },
]

const timestamp = () =>
  new Date().toLocaleTimeString('en-GB', { hour12: false })

export function Console({
  title = 'Console',
  runLabel = 'Run demo job',
  job = DEFAULT_JOB,
  height = 240,
  editable = false,
}: ConsoleProps) {
  const [lines, setLines] = useState<(ConsoleLine & { ts: string })[]>([])
  const [running, setRunning] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Pin to the newest line; clean up the timer on unmount.
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])
  useEffect(() => () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [])

  const runJob = () => {
    if (running) return
    setRunning(true)
    setLines([])
    let index = 0
    intervalRef.current = setInterval(() => {
      const entry = job[index]
      setLines((prev) => [...prev, { ...entry, ts: timestamp() }])
      index += 1
      if (index >= job.length) {
        if (intervalRef.current) clearInterval(intervalRef.current)
        setRunning(false)
      }
    }, 550)
  }

  return (
    <ChartCard title={title} height={height} editable={editable}>
      <Stack h="100%" gap={10}>
        <Group justify="flex-end">
          <Button size="xs" onClick={runJob} loading={running}>
            {runLabel}
          </Button>
        </Group>
        <Box ref={scrollRef} style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {lines.length === 0 ? (
            <Text ff="monospace" fz={12} c={token.textSecondary}>
              No output yet — run the job to see logs.
            </Text>
          ) : (
            lines.map((line, index) => (
              <Text
                key={index}
                ff="monospace"
                fz={12}
                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.65 }}
              >
                <Text span c={token.textSecondary}>
                  {line.ts}{'  '}
                </Text>
                <Text span c={LEVEL_COLOR[line.level]} fw={500}>
                  {line.level.toUpperCase().padEnd(5)}
                </Text>
                <Text span c={token.text}>
                  {'  '}{line.text}
                </Text>
              </Text>
            ))
          )}
        </Box>
      </Stack>
    </ChartCard>
  )
}
