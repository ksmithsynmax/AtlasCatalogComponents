import { useEffect, useRef, useState } from 'react'
import { Box, Text } from '@mantine/core'
import { Button } from '../../components/Button'
import { ChartCard } from '../../charts/ChartCard'
import { token } from '../../theme'
import { useBrand } from '../../ThemeProvider'
import classes from './Stream.module.css'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * raw message stream don't break. Some of these may not be part of the long-term system.
 *
 * A live feed of raw messages. Atlas is a scrolling console on the shared
 * {@link ChartCard} chrome (wrapped lines, newest full strength). Editorial is a
 * flat panel with a live-feed header (meta + "simulated" label, a pulsing LIVE
 * square, and a Pause button) and a body where each message is one line prefixed
 * with a timestamp, cut with an ellipsis (never wrapped); the newest line is full
 * strength, older lines are grey and fade upward. Both are feed-agnostic — you
 * hand them `lines` — and resolve to palette tokens, so they restyle per Brand.
 */
export interface StreamProps {
  /** Card title / feed meta. */
  title?: string
  /** The messages to show, oldest → newest. The caller caps the length. */
  lines?: string[]
  /** Scroll-area height in px. */
  height?: number
  /** Show the ChartCard edit pencil next to the title (Atlas). */
  editable?: boolean
  /** Label the feed as simulated in the header (Editorial, default true). */
  simulated?: boolean
}

export function Stream(props: StreamProps) {
  const { brand } = useBrand()
  return brand === 'editorial' ? <EditorialStream {...props} /> : <AtlasStream {...props} />
}

/* ------------------------------------------------------------------ */
/* Editorial                                                            */
/* ------------------------------------------------------------------ */

/** Pull a HH:MM:SS stamp from a message's `data.timestamp` / `timestamp`, if any. */
function extractTime(line: string): string {
  try {
    const obj = JSON.parse(line)
    const ts = obj?.data?.timestamp ?? obj?.timestamp
    if (ts == null) return ''
    const ms = typeof ts === 'number' ? (ts < 1e12 ? ts * 1000 : ts) : Date.parse(ts)
    if (Number.isNaN(ms)) return ''
    return new Date(ms).toLocaleTimeString('en-GB', { hour12: false })
  } catch {
    return ''
  }
}

function EditorialStream({
  title = 'Bitstamp BTC/USD · live_trades',
  lines = [],
  height = 240,
  simulated = true,
}: StreamProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  // While paused, the feed display is frozen on the snapshot taken at pause.
  const frozenRef = useRef<string[]>([])
  const displayed = paused ? frozenRef.current : lines

  // Tail the newest line while live (not while paused).
  useEffect(() => {
    if (paused) return
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [displayed, paused])

  const togglePause = () => {
    setPaused((prev) => {
      if (!prev) frozenRef.current = lines
      return !prev
    })
  }

  return (
    <Box className={classes.panel} style={{ height }}>
      <Box className={classes.header}>
        <Box className={classes.headerLeft}>
          <span className={classes.eyebrow}>{title}</span>
          {simulated && <span className={classes.sim}>Simulated</span>}
        </Box>
        <Box className={classes.headerRight}>
          <span className={classes.live}>
            <span
              className={`${classes.liveSquare} ${paused ? classes.liveSquarePaused : ''}`}
              aria-hidden
            />
            <span className={classes.liveLabel}>{paused ? 'Paused' : 'Live'}</span>
          </span>
          <Button variant="outline" size="xs" onClick={togglePause}>
            {paused ? 'Resume' : 'Pause'}
          </Button>
        </Box>
      </Box>

      <Box className={classes.divider} />

      <Box ref={scrollRef} className={classes.body}>
        <Box className={classes.topFade} aria-hidden />
        {displayed.length === 0 ? (
          <Text className={classes.waiting}>Waiting for messages…</Text>
        ) : (
          displayed.map((line, index) => {
            const time = extractTime(line)
            const newest = index === displayed.length - 1
            return (
              <Box key={index} className={classes.row}>
                {time && <span className={classes.time}>{time}</span>}
                <span className={`${classes.msg} ${newest ? classes.msgNewest : ''}`}>{line}</span>
              </Box>
            )
          })
        )}
      </Box>
    </Box>
  )
}

/* ------------------------------------------------------------------ */
/* Atlas (unchanged)                                                    */
/* ------------------------------------------------------------------ */

function AtlasStream({ title = 'Stream', lines = [], height = 240, editable = false }: StreamProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  // Pin to the bottom whenever a new line arrives (classic tail -f behavior).
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  return (
    <ChartCard title={title} height={height} editable={editable}>
      <Box ref={scrollRef} h="100%" style={{ overflowY: 'auto' }}>
        {lines.length === 0 ? (
          <Text ff="monospace" fz={12} c={token.textSecondary}>
            Waiting for messages…
          </Text>
        ) : (
          lines.map((line, index) => (
            <Text
              key={index}
              ff="monospace"
              fz={12}
              // Newest line reads in full-strength text; history dims to secondary.
              c={index === lines.length - 1 ? token.text : token.textSecondary}
              style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', lineHeight: 1.65 }}
            >
              {line}
            </Text>
          ))
        )}
      </Box>
    </ChartCard>
  )
}
