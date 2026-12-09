import { Button, Group, Image, Modal, Stack, Text } from '@mantine/core'
import { ChevronLeft, ChevronRight } from '@untitledui/icons'
import { useEffect } from 'react'
import { token } from '../../../theme'
import { IconButton } from '../../Map/ui'
import { formatCoords, formatUtc } from '../lib/track'
import type { PlaybackStop } from '../lib/types'

export interface StopImageViewerProps {
  /** Stops that have an image, in story order. */
  stops: PlaybackStop[]
  /** Index into `stops`, or null when closed. */
  index: number | null
  onChange: (index: number | null) => void
  /** Jumps the playback to the stop being viewed. */
  onGoTo: (stop: PlaybackStop) => void
}

/** Large view of a stop's image with its details. Arrow keys step through the story's images. */
export function StopImageViewer({ stops, index, onChange, onGoTo }: StopImageViewerProps) {
  const stop = index === null ? null : stops[index]
  const step = (by: number) => index !== null && onChange((index + by + stops.length) % stops.length)

  useEffect(() => {
    if (index === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') onChange((index - 1 + stops.length) % stops.length)
      if (event.key === 'ArrowRight') onChange((index + 1) % stops.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, stops.length, onChange])

  const details = stop && [
    { label: 'Captured', value: formatUtc(stop.t) },
    { label: 'Position', value: formatCoords(stop.lat, stop.lon) },
    ...(stop.image?.source ? [{ label: 'Source', value: stop.image.source }] : []),
  ]

  return (
    <Modal
      opened={stop !== null}
      onClose={() => onChange(null)}
      size={440}
      radius="lg"
      centered
      title={
        stop && (
          <Group gap={8} wrap="nowrap">
            {stop.icon && <img src={stop.icon.default.url} alt="" height={16} style={{ width: 'auto' }} />}
            <Text fz="sm" fw={600} c={token.text}>
              {stop.title}
            </Text>
          </Group>
        )
      }
    >
      {stop?.image && (
        <>
          {/* Chips are small (192 px), so they show square rather than stretched wide. */}
          <Image
            src={stop.image.url}
            alt={`${stop.title}, ${stop.image.caption}`}
            radius="md"
            bg={token.background}
            style={{ aspectRatio: 1, maxHeight: '55vh', objectFit: 'cover' }}
          />
          <Group justify="space-between" gap={12} mt={12}>
            {details?.map(({ label, value }) => (
              <Stack key={label} gap={2} miw={0}>
                <Text fz="var(--mantine-font-size-xxs)" c={token.textSecondary}>
                  {label}
                </Text>
                <Text fz="xs" fw={600} c={token.text}>
                  {value}
                </Text>
              </Stack>
            ))}
          </Group>
          <Group gap={8} align="center" mt={12}>
            <IconButton label="Previous image" icon={<ChevronLeft size={16} />} onClick={() => step(-1)} />
            <Text fz="xs" c={token.textSecondary} style={{ fontVariantNumeric: 'tabular-nums' }}>
              {index! + 1} of {stops.length}
            </Text>
            <IconButton label="Next image" icon={<ChevronRight size={16} />} onClick={() => step(1)} />
            <Button
              variant="subtle"
              size="compact-xs"
              ml="auto"
              onClick={() => (onGoTo(stop), onChange(null))}
            >
              Show on map
            </Button>
          </Group>
        </>
      )}
    </Modal>
  )
}
