import type { ReactNode } from 'react'
import { ActionIcon, Box, Group, Paper, Stack, Text, Title } from '@mantine/core'
import { DotsGrid, DotsHorizontal, Edit05 } from '@untitledui/icons'
import { useBrand } from '../../ThemeProvider'
import { brands, token } from '../../theme'

export interface SectionProps {
  /** Heading text. Hidden when `showTitle` is false. */
  title?: string
  /** Supporting line under the title (an uppercase kicker in Editorial). Hidden when `showSubtitle` is false. */
  subtitle?: string
  /** Toggle the title on/off (the editor's control; defaults on). */
  showTitle?: boolean
  /** Toggle the subtitle on/off (the editor's control; defaults on). */
  showSubtitle?: boolean
  /** The component(s) the section holds. Empty shows the drop placeholder. */
  children?: ReactNode
  /** Placeholder shown in the empty drop zone. */
  emptyLabel?: string
  /** Optional right-aligned header action (e.g. an export button). */
  action?: ReactNode
  /**
   * Override the painted surface color. Defaults to the brand's natural
   * surface (Atlas card → `token.card`, Editorial → `token.background`). Pass
   * `'transparent'` to let a parent card show through (e.g. grouping several
   * Editorial sections inside one shared surface).
   */
  background?: string

  /* ---- Editor affordances (card variant): each renders only when set ---- */
  onEditTitle?: () => void
  onEditSubtitle?: () => void
  onOpenMenu?: () => void
}

const BORDER = 'var(--mantine-color-default-border)'
// Editorial section eyebrow: the Briefing skill's mono label spacing (`.sx-lb`).
const KICKER_STYLE = { letterSpacing: '0.1em' as const }

/**
 * A titled container that holds another component. Its layout follows the
 * active brand (Atlas → a bordered card, Editorial → a full-bleed editorial
 * header), but the content and props are the same — it restyles per theme.
 * The title and subtitle are each toggleable via `showTitle` / `showSubtitle`
 * (the editor's controls). All colors come from our `token.*` palette.
 */
export function Section(props: SectionProps) {
  const { brand } = useBrand()
  return brands[brand].headerVariant === 'hero' ? (
    <EditorialSection {...props} />
  ) : (
    <CardSection {...props} />
  )
}

/** Shared empty drop zone. */
function DropZone({ emptyLabel, radius }: { emptyLabel: string; radius: number }) {
  return (
    <Box
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 140,
        padding: 16,
        border: `1px dashed ${BORDER}`,
        borderRadius: radius,
      }}
    >
      <Box c={token.textSecondary} style={{ position: 'absolute', top: 10, left: 10, display: 'flex', opacity: 0.6 }} aria-hidden>
        <DotsGrid size={16} />
      </Box>
      <Text fz="sm" c={token.textSecondary}>
        {emptyLabel}
      </Text>
    </Box>
  )
}

/* ------------------------------------------------------------------ */
/* Card variant (Atlas)                                                */
/* ------------------------------------------------------------------ */

/** Muted, quiet icon button for the section's editor affordances. */
function IconAction({ label, onClick, children }: { label: string; onClick?: () => void; children: ReactNode }) {
  return (
    <ActionIcon variant="subtle" color="gray" size="sm" aria-label={label} onClick={onClick}>
      {children}
    </ActionIcon>
  )
}

function CardSection({
  title,
  subtitle,
  showTitle = true,
  showSubtitle = true,
  children,
  emptyLabel = 'Drop a component',
  action,
  background,
  onEditTitle,
  onEditSubtitle,
  onOpenMenu,
}: SectionProps) {
  const { brand } = useBrand()
  const radius = brands[brand].radii.card
  const hasTitle = showTitle && Boolean(title)
  const hasSubtitle = showSubtitle && Boolean(subtitle)

  return (
    <Paper withBorder bg={background ?? token.card} p="lg">
      {(hasTitle || hasSubtitle || action || onOpenMenu) && (
        <Group justify="space-between" align="flex-start" wrap="nowrap" mb="md">
          <Group gap="sm" align="flex-start" wrap="nowrap">
            <Box c={token.textSecondary} mt={2} style={{ display: 'flex', cursor: 'grab' }} aria-hidden>
              <DotsGrid size={18} />
            </Box>
            <Stack gap={2}>
              {hasTitle && (
                <Group gap={6} wrap="nowrap">
                  <Text fw={700} fz="lg" c={token.text}>
                    {title}
                  </Text>
                  {onEditTitle && (
                    <IconAction label="Edit title" onClick={onEditTitle}>
                      <Edit05 size={14} />
                    </IconAction>
                  )}
                </Group>
              )}
              {hasSubtitle && (
                <Group gap={6} wrap="nowrap">
                  <Text fz="sm" c={token.textSecondary}>
                    {subtitle}
                  </Text>
                  {onEditSubtitle && (
                    <IconAction label="Edit subtitle" onClick={onEditSubtitle}>
                      <Edit05 size={13} />
                    </IconAction>
                  )}
                </Group>
              )}
            </Stack>
          </Group>
          <Group gap={4} align="center" wrap="nowrap">
            {action}
            {onOpenMenu && (
              <IconAction label="Section options" onClick={onOpenMenu}>
                <DotsHorizontal size={16} />
              </IconAction>
            )}
          </Group>
        </Group>
      )}

      {children ?? <DropZone emptyLabel={emptyLabel} radius={radius} />}
    </Paper>
  )
}

/* ------------------------------------------------------------------ */
/* Editorial variant (full-bleed header)                               */
/* ------------------------------------------------------------------ */

function EditorialSection({
  title,
  subtitle,
  showTitle = true,
  showSubtitle = true,
  children,
  emptyLabel = 'Drop a component',
  action,
  background,
  onEditTitle,
  onEditSubtitle,
  onOpenMenu,
}: SectionProps) {
  const radius = brands.editorial.radii.card
  const hasTitle = showTitle && Boolean(title)
  const hasSubtitle = showSubtitle && Boolean(subtitle)

  return (
    <Box w="100%" bg={background ?? token.background} px={{ base: 'lg', sm: 40 }} py={{ base: 'lg', sm: 32 }}>
      {(hasTitle || hasSubtitle || action || onOpenMenu) && (
        <Group justify="space-between" align="flex-end" wrap="nowrap" mb={28}>
          <Stack gap={6}>
            {hasSubtitle && (
              <Group gap={10} align="center" wrap="nowrap">
                <Box w={8} h={8} bg={token.primary} style={{ flex: 'none' }} aria-hidden />
                <Text tt="uppercase" fz={10} fw={500} c={token.textSecondary} style={{ ...KICKER_STYLE, fontFamily: 'var(--atlas-eyebrow-font)' }}>
                  {subtitle}
                </Text>
                {onEditSubtitle && (
                  <IconAction label="Edit subtitle" onClick={onEditSubtitle}>
                    <Edit05 size={13} />
                  </IconAction>
                )}
              </Group>
            )}
            {hasTitle && (
              <Group gap="sm" align="center" wrap="nowrap">
                <Title
                  order={2}
                  c={token.text}
                  style={{
                    margin: 0,
                    fontWeight: 800,
                    lineHeight: 1.03,
                    letterSpacing: '-0.01em',
                    fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
                  }}
                >
                  {title}
                </Title>
                {onEditTitle && (
                  <IconAction label="Edit title" onClick={onEditTitle}>
                    <Edit05 size={16} />
                  </IconAction>
                )}
              </Group>
            )}
          </Stack>
          <Group gap={4} align="center" wrap="nowrap">
            {action}
            {onOpenMenu && (
              <IconAction label="Section options" onClick={onOpenMenu}>
                <DotsHorizontal size={16} />
              </IconAction>
            )}
          </Group>
        </Group>
      )}

      {children ?? <DropZone emptyLabel={emptyLabel} radius={radius} />}
    </Box>
  )
}
