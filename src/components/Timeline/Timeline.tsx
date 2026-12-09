import { useState } from 'react'
import { Paper, Stack, Text } from '@mantine/core'
import { useBrand } from '../../ThemeProvider'
import { token } from '../../theme'
import { TimelineRail, type TimelineEntry } from './TimelineRail'
import { EditableText } from './EditableText'
import { VesselCard } from './events/VesselCard'
import { WellpadCard } from './events/WellpadCard'
import { FacilityCard } from './events/FacilityCard'
import {
  FACILITY_DESCRIPTION,
  VESSEL_DESCRIPTION,
  WELLPAD_DESCRIPTION,
  facilityEvents,
  vesselEvents,
  wellpadEvents,
} from './data'

export type TimelineDomain = 'vessel' | 'wellpad' | 'facility'

export interface TimelineProps {
  /** Which domain's events to show. Each domain has its own event cards and sample data. */
  domain?: TimelineDomain
  /** Card title. Defaults to the domain's title. */
  title?: string
  /** Supporting line under the title. Defaults to the domain's blurb. */
  description?: string
  /** Controlled selection (the feature a click highlights). Omit to let the timeline track it internally. */
  selectedId?: string | null
  onSelect?: (featureId: string) => void
  /** Show the pencil affordance so the title and description can be edited inline. */
  editable?: boolean
}

type Select = (featureId: string) => void

interface DomainConfig {
  title: string
  description: string
  entries: (selectedId: string | null, onSelect: Select) => TimelineEntry[]
}

/** Per-domain defaults: the heading, blurb, and how its events map to rail entries. */
const DOMAINS: Record<TimelineDomain, DomainConfig> = {
  vessel: {
    title: 'Vessel events',
    description: VESSEL_DESCRIPTION,
    entries: (selectedId, onSelect) =>
      vesselEvents.map((event) => ({
        id: event.id,
        content: <VesselCard event={event} selectedId={selectedId} onSelect={onSelect} />,
      })),
  },
  wellpad: {
    title: 'Wellpad events',
    description: WELLPAD_DESCRIPTION,
    entries: (selectedId, onSelect) =>
      wellpadEvents.map((event) => ({
        id: event.id,
        content: <WellpadCard event={event} selectedId={selectedId} onSelect={onSelect} />,
      })),
  },
  facility: {
    title: 'Facility events',
    description: FACILITY_DESCRIPTION,
    entries: (selectedId, onSelect) =>
      facilityEvents.map((event) => ({
        id: event.id,
        content: <FacilityCard event={event} selectedId={selectedId} onSelect={onSelect} />,
      })),
  },
}

/**
 * A vertical dashed-rail timeline of domain events (vessel, wellpad or
 * facility). Click a card to highlight it; clusters expand to their members.
 * The title and description are editable inline when `editable` is on.
 */
export function Timeline({
  domain = 'vessel',
  title,
  description,
  selectedId: controlledId,
  onSelect,
  editable = true,
}: TimelineProps) {
  const { brand } = useBrand()
  const [internalId, setInternalId] = useState<string | null>(null)
  const selectedId = controlledId !== undefined ? controlledId : internalId
  const select = (featureId: string) => {
    if (onSelect) onSelect(featureId)
    if (controlledId === undefined) setInternalId((current) => (current === featureId ? null : featureId))
  }

  const config = DOMAINS[domain]
  const entries = config.entries(selectedId, select)
  const titleText = title ?? config.title
  const descriptionText = description ?? config.description
  const editorial = brand === 'editorial'
  const titleStyle = editorial ? { letterSpacing: '-0.01em' } : undefined

  return (
    <Paper withBorder bg={token.card} p="lg">
      <Stack gap="md">
        <Stack gap={6}>
          {editable ? (
            <EditableText
              component="h3"
              value={titleText}
              fz="var(--mantine-font-size-lg)"
              fw={editorial ? 800 : 700}
              c={token.text}
              style={titleStyle}
              aria-label="Timeline title"
            />
          ) : (
            <Text component="h3" m={0} fw={editorial ? 800 : 700} fz="lg" c={token.text} style={titleStyle}>
              {titleText}
            </Text>
          )}
          {editable ? (
            <EditableText
              component="p"
              multiline
              value={descriptionText}
              fz="var(--mantine-font-size-sm)"
              c={token.textSecondary}
              aria-label="Timeline description"
            />
          ) : (
            <Text component="p" m={0} fz="sm" c={token.textSecondary}>
              {descriptionText}
            </Text>
          )}
        </Stack>
        <TimelineRail entries={entries} />
      </Stack>
    </Paper>
  )
}
