import { useEffect, useState } from 'react'
import { Stack } from '@mantine/core'
import { vulcanIcons } from '../../Map/kit/energyIcons'
import type { FacilityEvent } from '../data'
import { CardShell, ClusterList, Detail, ExpandButton, KindRow, NameMeta, NestedHit, Where } from './parts'

const KIND = {
  terminalCluster: { icon: vulcanIcons.lng, label: 'Terminals' },
  lng: { icon: vulcanIcons.lng, label: 'LNG' },
  liquefaction: { icon: vulcanIcons.liquefaction, label: 'Liquefaction' },
  compressor: { icon: vulcanIcons.compressorStation, label: 'Compressor' },
} as const

export function FacilityCard({
  event,
  selectedId,
  onSelect,
}: {
  event: FacilityEvent
  selectedId: string | null
  onSelect: (featureId: string) => void
}) {
  const kind = KIND[event.kind]
  const childSelected = event.kind === 'terminalCluster' && event.sites.some((site) => site.featureId === selectedId)
  const selected = event.featureId === selectedId || childSelected
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (childSelected) setOpen(true)
  }, [childSelected])

  const expand =
    event.kind === 'terminalCluster' ? (
      <ExpandButton
        open={open}
        onToggle={() => setOpen((value) => !value)}
        label={open ? 'Hide sites in this cluster' : `Show ${event.count} sites in this cluster`}
      />
    ) : undefined

  const card = (
    <CardShell
      selected={selected}
      onClick={() => {
        onSelect(event.featureId)
        if (event.kind === 'terminalCluster') setOpen((value) => !value)
      }}
      ariaLabel={`Show ${event.where} on the map`}
    >
      <KindRow iconUrl={kind.icon.default.url} label={kind.label} dateLabel={event.dateLabel} expand={expand} />
      {event.kind === 'terminalCluster' ? (
        <>
          <Detail>{event.detail}</Detail>
          <Where>{event.where}</Where>
        </>
      ) : (
        <>
          <NameMeta name={event.site} meta={event.operator} />
          <Detail>{event.detail}</Detail>
          <Where>{event.where}</Where>
        </>
      )}
    </CardShell>
  )

  if (event.kind !== 'terminalCluster') return card
  return (
    <Stack gap={6}>
      {card}
      {open && (
        <ClusterList ariaLabel={`Sites in ${event.where}`}>
          {event.sites.map((site) => (
            <NestedHit
              key={site.featureId}
              selected={site.featureId === selectedId}
              onClick={() => onSelect(site.featureId)}
              ariaLabel={`Show ${site.name} on the map`}
            >
              <NameMeta name={site.name} meta={`${site.operator} · ${site.place}`} />
            </NestedHit>
          ))}
        </ClusterList>
      )}
    </Stack>
  )
}
