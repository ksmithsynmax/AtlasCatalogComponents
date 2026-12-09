import { useEffect, useState } from 'react'
import { Box, Group, Image, Stack, Text, UnstyledButton } from '@mantine/core'
import { ArrowRight, Expand01 } from '@untitledui/icons'
import { Flag } from '../../Map/overlays/flag'
import { SatelliteImageViewer } from '../../Map/overlays/SatelliteImageViewer'
import { theiaIcons } from '../../Map/kit/theiaIcons'
import shipToShipImage from '../../Map/assets/satellite/ship-to-ship.jpg'
import { token } from '../../../theme'
import type { EventVessel, VesselEvent } from '../data'
import { CardShell, ClusterList, Detail, ExpandButton, KindRow, NestedHit, Overline, Where } from './parts'
import classes from './events.module.css'

const SHIP_TO_SHIP_CREDIT = 'Illustrative imagery'

/** One labelled side of the AIS-spoofing comparison (claimed vs. actual). */
function SpoofSide({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Overline>{label}</Overline>
      <Text fz="sm" c={token.text} mt={2}>
        {value}
      </Text>
    </Box>
  )
}

const KIND = {
  dark: { icon: theiaIcons.dark, label: 'Dark detections' },
  light: { icon: theiaIcons.light, label: 'Light detections' },
  sts: { icon: theiaIcons.sts, label: 'Ship-to-ship transfer' },
  spoofing: { icon: theiaIcons.spoofingShip, label: 'AIS spoofing' },
} as const

const isCluster = (event: VesselEvent): event is Extract<VesselEvent, { kind: 'dark' | 'light' }> =>
  event.kind === 'dark' || event.kind === 'light'

function Vessel({ vessel }: { vessel: EventVessel }) {
  return (
    <Stack gap={2} miw={0}>
      <Group gap={8} wrap="nowrap">
        <Text fz="sm" fw={600} c={token.text}>
          {vessel.name}
        </Text>
        <Flag flag={vessel.flag} />
      </Group>
      <Group gap={8} wrap="nowrap">
        <Text fz="xs" c={token.textSecondary}>
          {vessel.type} · {vessel.flag}
        </Text>
        {vessel.wentDark && (
          <Group gap={4} wrap="nowrap">
            <img src={theiaIcons.dark.default.url} alt="" height={14} style={{ width: 'auto' }} />
            <Text fz="xs" c={token.text}>
              Went dark
            </Text>
          </Group>
        )}
      </Group>
    </Stack>
  )
}

export function VesselCard({
  event,
  selectedId,
  onSelect,
}: {
  event: VesselEvent
  selectedId: string | null
  onSelect: (featureId: string) => void
}) {
  const kind = KIND[event.kind]
  const childSelected = isCluster(event) && event.vessels.some((vessel) => vessel.featureId === selectedId)
  const selected = event.featureId === selectedId || childSelected
  const [open, setOpen] = useState(false)
  const [imageOpen, setImageOpen] = useState(false)
  useEffect(() => {
    if (childSelected) setOpen(true)
  }, [childSelected])

  const expand = isCluster(event) ? (
    <ExpandButton
      open={open}
      onToggle={() => setOpen((value) => !value)}
      label={open ? 'Hide vessels in this cluster' : `Show ${event.count} vessels in this cluster`}
    />
  ) : undefined

  const media =
    event.kind === 'sts' ? (
      <Box className={classes.media}>
        <UnstyledButton
          className={classes.enlarge}
          aria-label="Enlarge satellite imagery"
          onClick={(click) => {
            click.stopPropagation()
            setImageOpen(true)
          }}
        >
          <Image
            src={shipToShipImage}
            alt="Two tankers alongside"
            draggable={false}
            style={{ height: '100%', minHeight: 116, objectFit: 'cover', borderRadius: 'var(--atlas-radius)' }}
          />
          <Box className={classes.enlargeIcon}>
            <Expand01 size={14} />
          </Box>
        </UnstyledButton>
        <SatelliteImageViewer
          opened={imageOpen}
          onClose={() => setImageOpen(false)}
          name={event.vessels.map((vessel) => vessel.name).join(' / ')}
          url={shipToShipImage}
          caption={SHIP_TO_SHIP_CREDIT}
        />
      </Box>
    ) : undefined

  const card = (
    <CardShell
      selected={selected}
      media={media}
      onClick={() => {
        onSelect(event.featureId)
        if (isCluster(event)) setOpen((value) => !value)
      }}
      ariaLabel={`Show ${event.where} on the map`}
    >
      <KindRow iconUrl={kind.icon.default.url} label={kind.label} dateLabel={event.dateLabel} expand={expand} />
      {event.kind === 'sts' ? (
        <>
          <Box className={classes.pair}>
            <Vessel vessel={event.vessels[0]} />
            <Box className={classes.pairRule} aria-hidden />
            <Vessel vessel={event.vessels[1]} />
          </Box>
          <Where>{event.where}</Where>
        </>
      ) : isCluster(event) ? (
        <>
          <Detail>{event.detail}</Detail>
          <Where>{event.where}</Where>
        </>
      ) : (
        <>
          <Vessel vessel={event.vessel} />
          <Box
            className={classes.spoof}
            bg={token.background}
            px={12}
            py={10}
            style={{ borderRadius: 'var(--atlas-radius)' }}
          >
            <SpoofSide label="AIS claims" value={event.claimed} />
            <ArrowRight className={classes.spoofArrow} size={16} aria-label="actually" style={{ color: token.textSecondary }} />
            <SpoofSide label="Actually" value={event.where} />
          </Box>
          <Where>Spoofing for {event.days === 1 ? '1 day' : `${event.days} days`}</Where>
        </>
      )}
    </CardShell>
  )

  if (!isCluster(event)) return card
  return (
    <Stack gap={6}>
      {card}
      {open && (
        <ClusterList ariaLabel={`Vessels at ${event.where}`}>
          {event.vessels.map((vessel) => (
            <NestedHit
              key={vessel.featureId}
              selected={vessel.featureId === selectedId}
              onClick={() => onSelect(vessel.featureId)}
              ariaLabel={`Show ${vessel.name} on the map`}
            >
              <Group gap={8} wrap="nowrap">
                <Text fz="sm" fw={600} c={token.text}>
                  {vessel.name}
                </Text>
                <Flag flag={vessel.flag} />
              </Group>
              <Text fz="xs" c={token.textSecondary}>
                {vessel.type} · {vessel.seen}
              </Text>
            </NestedHit>
          ))}
        </ClusterList>
      )}
    </Stack>
  )
}
