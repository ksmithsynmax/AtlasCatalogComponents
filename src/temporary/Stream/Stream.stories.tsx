import { useEffect, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mantine/core'
import { Stream } from './Stream'

const meta = {
  title: 'Temporary/Stream',
  component: Stream,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Box maw={560}>
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof Stream>

export default meta
type Story = StoryObj<typeof meta>

/** Shape a Bitstamp-style `live_trades_btcusd` trade message. */
function tradeMessage(price: number): string {
  const amount = (Math.random() * 0.5).toFixed(8)
  const side = Math.random() > 0.5 ? 0 : 1 // 0 = buy, 1 = sell, per Bitstamp
  return JSON.stringify({
    event: 'trade',
    channel: 'live_trades_btcusd',
    data: { price: price.toFixed(2), amount, type: side, timestamp: Math.floor(Date.now() / 1000) },
  })
}

/** Simulates a live WebSocket trade feed with a gentle price random-walk. */
function SimulatedFeed() {
  const [lines, setLines] = useState<string[]>([])

  useEffect(() => {
    let price = 68000
    const id = setInterval(() => {
      price += (Math.random() - 0.5) * 40
      setLines((prev) => [...prev, tradeMessage(price)].slice(-200))
    }, 700)
    return () => clearInterval(id)
  }, [])

  return <Stream title="Bitstamp BTC/USD · live_trades (simulated)" lines={lines} />
}

/** Raw messages scrolling in from a simulated Bitstamp BTC/USD trade feed. */
export const Default: Story = {
  render: () => <SimulatedFeed />,
}

/** A static snapshot (no feed) — useful for docs and visual review. */
export const Static: Story = {
  args: {
    title: 'Bitstamp BTC/USD · live_trades',
    lines: [68012.4, 68008.1, 68020.77, 68019.3, 68031.9].map((p) =>
      JSON.stringify({ event: 'trade', data: { price: p.toFixed(2), type: 0 } }),
    ),
  },
}
