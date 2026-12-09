/**
 * The map was lifted from a dashboard app where it read its "slot" and per-block
 * state from dashboard context. In the catalog it runs standalone, so these
 * stubs return the neutral values that make `AtlasMap` behave as a plain map
 * (no slot → chip follows the `details` prop, date is local state).
 */

interface DashboardBlock {
  id: string
  mapChipDefault?: boolean
}

interface MapTools {
  chip?: boolean
  draw?: boolean
  filters?: boolean
  layers?: boolean
  date?: boolean
}

interface DashboardBlocks {
  blocks: DashboardBlock[]
  chartLooks: Record<string, { mapTools?: MapTools } | undefined>
  text: (key: string, fallback: string) => string
  setText: (key: string, value: string) => void
}

export function useDashboardSlotId(): string | undefined {
  return undefined
}

export function useDashboardBlocks(): DashboardBlocks {
  return {
    blocks: [],
    chartLooks: {},
    text: (_key, fallback) => fallback,
    setText: () => {},
  }
}
