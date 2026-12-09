import type { ReactNode } from 'react'
import { ActionIcon, Box, Group, Stack, Text, UnstyledButton } from '@mantine/core'
import { ChevronDown } from '@untitledui/icons'
import { token } from '../../../theme'
import classes from './events.module.css'

/** The card frame: a bordered surface, a full-card click target, and padded content. */
export function CardShell({
  selected,
  media,
  onClick,
  ariaLabel,
  children,
}: {
  selected: boolean
  media?: ReactNode
  onClick: () => void
  ariaLabel: string
  children: ReactNode
}) {
  return (
    <Box component="article" className={classes.card} data-selected={selected || undefined}>
      <UnstyledButton className={classes.hit} onClick={onClick} aria-label={ariaLabel} />
      {media}
      <Stack gap={10} px={16} py={14} style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        {children}
      </Stack>
    </Box>
  )
}

/** A muted, uppercase, letter-spaced overline label. */
export function Overline({ children }: { children: ReactNode }) {
  return (
    <Text tt="uppercase" fz="xs" fw={600} c={token.textSecondary} style={{ letterSpacing: '0.04em' }}>
      {children}
    </Text>
  )
}

/** Icon + kind label on the left, date on the right, optional expand toggle. */
export function KindRow({
  iconUrl,
  label,
  dateLabel,
  expand,
}: {
  iconUrl: string
  label: string
  dateLabel: string
  expand?: ReactNode
}) {
  return (
    <Group gap={8} wrap="nowrap">
      <img src={iconUrl} alt="" height={16} style={{ flex: 'none', width: 'auto' }} />
      <Overline>{label}</Overline>
      <Text fz="xs" fw={500} c={token.textSecondary} style={{ marginInlineStart: 'auto', whiteSpace: 'nowrap' }}>
        {dateLabel}
      </Text>
      {expand}
    </Group>
  )
}

export function ExpandButton({ open, onToggle, label }: { open: boolean; onToggle: () => void; label: string }) {
  return (
    <ActionIcon
      variant="subtle"
      color="gray"
      size={28}
      aria-expanded={open}
      aria-label={label}
      style={{ position: 'relative', zIndex: 1, margin: '-6px -8px -6px 0' }}
      onClick={(event) => {
        event.stopPropagation()
        onToggle()
      }}
    >
      <ChevronDown size={16} style={{ transition: 'transform 120ms', transform: open ? 'rotate(180deg)' : undefined }} />
    </ActionIcon>
  )
}

export function ClusterList({ ariaLabel, children }: { ariaLabel: string; children: ReactNode }) {
  return (
    <Stack component="ul" gap={4} className={classes.nested} aria-label={ariaLabel}>
      {children}
    </Stack>
  )
}

export function NestedHit({
  selected,
  onClick,
  ariaLabel,
  children,
}: {
  selected: boolean
  onClick: () => void
  ariaLabel: string
  children: ReactNode
}) {
  return (
    <Box component="li">
      <UnstyledButton
        className={classes.nestedHit}
        data-selected={selected || undefined}
        onClick={onClick}
        aria-label={ariaLabel}
      >
        {children}
      </UnstyledButton>
    </Box>
  )
}

export function Detail({ children }: { children: ReactNode }) {
  return (
    <Text fz="sm" fw={600} c={token.text}>
      {children}
    </Text>
  )
}

export function Where({ children }: { children: ReactNode }) {
  return (
    <Text fz="xs" c={token.textSecondary}>
      {children}
    </Text>
  )
}

/** A name line over a muted meta line, used for pads and facility sites. */
export function NameMeta({ name, meta }: { name: ReactNode; meta: ReactNode }) {
  return (
    <Stack gap={2} miw={0}>
      <Text fz="sm" fw={600} c={token.text}>
        {name}
      </Text>
      <Text fz="xs" c={token.textSecondary}>
        {meta}
      </Text>
    </Stack>
  )
}
