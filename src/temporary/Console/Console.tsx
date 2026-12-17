import { useEffect, useRef, useState } from 'react'
import { Box, Group, Stack, Text } from '@mantine/core'
import { Button } from '../../components/Button'
import { ChartCard } from '../../charts/ChartCard'
import { useBrand } from '../../ThemeProvider'
import { token } from '../../theme'
import classes from './Console.module.css'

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

/** mm:ss elapsed for the running status. */
const fmtElapsed = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

/**
 * Picks the brand presentation: Editorial gets the flat status-header panel;
 * Atlas keeps its existing ChartCard-wrapped console, unchanged.
 */
export function Console(props: ConsoleProps) {
  const { brand } = useBrand()
  return brand === 'editorial' ? <EditorialConsole {...props} /> : <AtlasConsole {...props} />
}

function AtlasConsole({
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

/** Editorial level styling: INFO quiet; WARN/ERROR bold with a colored square. */
const EDITORIAL_LEVEL: Record<ConsoleLevel, { color: string; square: boolean; strong: boolean }> = {
  info: { color: token.textSecondary, square: false, strong: false },
  warn: { color: token.warning, square: true, strong: true },
  error: { color: token.error, square: true, strong: true },
  done: { color: token.success, square: false, strong: false },
}

/**
 * Editorial console: a flat panel with a mono-caps status header
 * (`CONSOLE · IDLE` / `RUNNING · 00:02` / a colored square + `FAILED · EXIT 1`),
 * a fixed-width run button (three pulsing squares while running, so the bar
 * never shifts), and a log body. Levels follow the palette — INFO grey, WARN
 * uses `warning`, ERROR uses `error`, a finished run uses `success`. Tokens only.
 */
function EditorialConsole({
  title = 'Console',
  runLabel = 'Run demo job',
  job = DEFAULT_JOB,
  height = 240,
}: ConsoleProps) {
  const [lines, setLines] = useState<(ConsoleLine & { ts: string })[]>([])
  const [status, setStatus] = useState<'idle' | 'running' | 'done'>('idle')
  const [elapsed, setElapsed] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)
  const jobTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const clockTimer = useRef<ReturnType<typeof setInterval> | null>(null)

  // Pin to the newest line; clean up timers on unmount.
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])
  useEffect(
    () => () => {
      if (jobTimer.current) clearInterval(jobTimer.current)
      if (clockTimer.current) clearInterval(clockTimer.current)
    },
    [],
  )

  const runJob = () => {
    if (status === 'running') return
    setStatus('running')
    setLines([])
    setElapsed(0)
    const start = Date.now()
    clockTimer.current = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000)
    let index = 0
    jobTimer.current = setInterval(() => {
      const entry = job[index]
      setLines((prev) => [...prev, { ...entry, ts: timestamp() }])
      index += 1
      if (index >= job.length) {
        if (jobTimer.current) clearInterval(jobTimer.current)
        if (clockTimer.current) clearInterval(clockTimer.current)
        setStatus('done')
      }
    }, 550)
  }

  // Outcome drives the header square + status word once finished.
  const hasError = lines.some((l) => l.level === 'error')
  const hasWarn = lines.some((l) => l.level === 'warn')
  const outcomeColor = hasError ? token.error : hasWarn ? token.warning : token.success
  const statusText =
    status === 'idle'
      ? 'IDLE'
      : status === 'running'
        ? `RUNNING · ${fmtElapsed(elapsed)}`
        : hasError
          ? 'FAILED · EXIT 1'
          : 'DONE'

  return (
    <Box className={classes.panel}>
      <Box className={classes.header}>
        <Box className={classes.headerLeft}>
          <span className={classes.eyebrow}>{title}</span>
          {status === 'done' && <Box className={classes.square} style={{ backgroundColor: outcomeColor }} />}
          <span className={classes.eyebrow}>{statusText}</span>
        </Box>
        <Button size="xs" className={classes.runButton} onClick={runJob} aria-busy={status === 'running'}>
          {status === 'running' ? (
            <span className={classes.pulse} aria-label="Running">
              <span className={classes.pulseDot} />
              <span className={classes.pulseDot} />
              <span className={classes.pulseDot} />
            </span>
          ) : status === 'idle' ? (
            runLabel
          ) : (
            'Run again'
          )}
        </Button>
      </Box>

      <Box className={classes.divider} />

      <Box ref={scrollRef} className={classes.body} style={{ height }} aria-live="polite">
        {lines.length === 0 ? (
          <div className={classes.empty}>No output yet. Run the job to see logs.</div>
        ) : (
          lines.map((line, index) => {
            const lvl = EDITORIAL_LEVEL[line.level]
            return (
              <div key={index} className={classes.line}>
                <span className={classes.ts}>{line.ts} </span>
                {lvl.square && <span className={classes.levelSquare} style={{ backgroundColor: lvl.color }} />}
                <span style={{ color: lvl.color, fontWeight: lvl.strong ? 700 : 400 }}>
                  {line.level.toUpperCase()}
                </span>
                <span style={{ color: token.text, fontWeight: lvl.strong ? 700 : 400 }}>
                  {'  '}
                  {line.text}
                </span>
              </div>
            )
          })
        )}
      </Box>
    </Box>
  )
}
