import { useEffect, useRef } from 'react'
import { Box, Text } from '@mantine/core'
import { ChartCard } from '../../charts/ChartCard'
import { token } from '../../theme'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * raw message stream don't break. Some of these may not be part of the long-term system.
 *
 * A scrolling console: a fixed-height panel that renders raw messages as monospace
 * lines and auto-scrolls to the newest. It is presentational and feed-agnostic —
 * you hand it `lines` (e.g. from a WebSocket) and it displays them. Colors are
 * palette tokens, so it restyles per Brand / scheme.
 */
export interface StreamProps {
  /** Card title. */
  title?: string
  /** The messages to show, oldest → newest. The caller caps the length. */
  lines?: string[]
  /** Scroll-area height in px. */
  height?: number
  /** Show the ChartCard edit pencil next to the title. */
  editable?: boolean
}

export function Stream({ title = 'Stream', lines = [], height = 240, editable = false }: StreamProps) {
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
