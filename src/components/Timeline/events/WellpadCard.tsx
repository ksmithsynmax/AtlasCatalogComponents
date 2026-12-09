import { useEffect, useState } from 'react'
import { Stack } from '@mantine/core'
import { hyperionIcons } from '../../Map/kit/energyIcons'
import type { WellpadEvent } from '../data'
import { CardShell, ClusterList, Detail, ExpandButton, KindRow, NameMeta, NestedHit, Where } from './parts'

const KIND = {
  rigCluster: { icon: hyperionIcons.rig, label: 'New rigs' },
  rig: { icon: hyperionIcons.rig, label: 'Rig' },
  frac: { icon: hyperionIcons.fracCrew, label: 'Frac crew' },
} as const

export function WellpadCard({
  event,
  selectedId,
  onSelect,
}: {
  event: WellpadEvent
  selectedId: string | null
  onSelect: (featureId: string) => void
}) {
  const kind = KIND[event.kind]
  const childSelected = event.kind === 'rigCluster' && event.pads.some((pad) => pad.featureId === selectedId)
  const selected = event.featureId === selectedId || childSelected
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (childSelected) setOpen(true)
  }, [childSelected])

  const expand =
    event.kind === 'rigCluster' ? (
      <ExpandButton
        open={open}
        onToggle={() => setOpen((value) => !value)}
        label={open ? 'Hide pads in this cluster' : `Show ${event.count} pads in this cluster`}
      />
    ) : undefined

  const card = (
    <CardShell
      selected={selected}
      onClick={() => {
        onSelect(event.featureId)
        if (event.kind === 'rigCluster') setOpen((value) => !value)
      }}
      ariaLabel={`Show ${event.where} on the map`}
    >
      <KindRow iconUrl={kind.icon.default.url} label={kind.label} dateLabel={event.dateLabel} expand={expand} />
      {event.kind === 'rigCluster' ? (
        <>
          <Detail>{event.detail}</Detail>
          <Where>{event.where}</Where>
        </>
      ) : event.kind === 'rig' ? (
        <>
          <NameMeta name={event.pad} meta={event.operator} />
          <Detail>{event.detail}</Detail>
          <Where>{event.where}</Where>
        </>
      ) : (
        <>
          <NameMeta name={event.pad} meta={`${event.operator} · ${event.stages} stages`} />
          {event.detail && <Detail>{event.detail}</Detail>}
          <Where>{event.where}</Where>
        </>
      )}
    </CardShell>
  )

  if (event.kind !== 'rigCluster') return card
  return (
    <Stack gap={6}>
      {card}
      {open && (
        <ClusterList ariaLabel={`Pads in ${event.where}`}>
          {event.pads.map((pad) => (
            <NestedHit
              key={pad.featureId}
              selected={pad.featureId === selectedId}
              onClick={() => onSelect(pad.featureId)}
              ariaLabel={`Show ${pad.name} on the map`}
            >
              <NameMeta name={pad.name} meta={`${pad.operator} · ${pad.place}`} />
            </NestedHit>
          ))}
        </ClusterList>
      )}
    </Stack>
  )
}
