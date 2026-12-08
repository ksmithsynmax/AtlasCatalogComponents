import type { ReactNode } from 'react'
import {
  ActionIcon,
  Box,
  Button,
  Group,
  Paper,
  Stack,
  Switch,
  Text,
  Title,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core'
import {
  ChevronDown,
  ChevronUp,
  DotsHorizontal,
  Edit05,
  Plus,
} from '@untitledui/icons'
import { useBrand } from '../../ThemeProvider'
import { brands, token } from '../../theme'

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

export interface HeaderProps {
  /** Eyebrow / meta label shown above the title. */
  category: string
  /** Main title. */
  title: string
  /** Supporting "bottom line up front" description. */
  description: string
  /** Brand lockup. Defaults to a placeholder until the real logo is supplied. */
  logo?: ReactNode

  /** Accent continuation of the headline, rendered in the primary token (hero). */
  titleAccent?: string
  /** Small right-aligned meta, e.g. "Reports published 5–13 Oct 2026" (hero). */
  publishedLabel?: string
  /** Secondary action labels (hero). */
  scoringLabel?: string
  helpLabel?: string

  /** Whether the card is collapsed (panel). */
  collapsed?: boolean
  onToggleCollapse?: () => void
  onOpenMenu?: () => void
  onOpenBrandMenu?: () => void
  onEditCategory?: () => void
  onEditTitle?: () => void
  onEditDescription?: () => void
  onAddPage?: () => void
}

/**
 * The shared Header. Its layout is driven by the active brand's
 * `headerVariant` (Atlas → `panel`, Editorial → `hero`) — same content and
 * props, restyled per theme. All colors come from our `token.*` palette.
 */
export function Header(props: HeaderProps) {
  const { brand } = useBrand()
  return brands[brand].headerVariant === 'hero' ? (
    <HeroHeader {...props} />
  ) : (
    <PanelHeader {...props} />
  )
}

const DEFAULT_LOGO = (
  <Text fw={700} fz="lg" lh={1} c={token.text}>
    Logo
  </Text>
)

/* ------------------------------------------------------------------ */
/* Panel variant (card)                                                */
/* ------------------------------------------------------------------ */

/** Small dimmed, square edit affordance used beside editable fields. */
function EditButton({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <ActionIcon
      variant="subtle"
      color="gray"
      size="sm"
      aria-label={label}
      onClick={onClick}
    >
      <Edit05 size={15} color={token.textSecondary} />
    </ActionIcon>
  )
}

function PanelHeader({
  category,
  title,
  description,
  logo = DEFAULT_LOGO,
  collapsed = false,
  onToggleCollapse,
  onOpenMenu,
  onOpenBrandMenu,
  onEditCategory,
  onEditTitle,
  onEditDescription,
  onAddPage,
}: HeaderProps) {
  return (
    <Paper withBorder p="xl" maw={720} bg={token.card}>
      {/* Top row: brand lockup + window controls */}
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Group gap={6} align="center" wrap="nowrap">
          {logo}
          <ActionIcon
            variant="subtle"
            color="gray"
            size="sm"
            aria-label="Switch workspace"
            onClick={onOpenBrandMenu}
          >
            <ChevronDown size={16} color={token.textSecondary} />
          </ActionIcon>
        </Group>

        <Group gap={2} align="center" wrap="nowrap">
          <ActionIcon
            variant="subtle"
            color="gray"
            size="sm"
            aria-label={collapsed ? 'Expand' : 'Collapse'}
            onClick={onToggleCollapse}
          >
            {collapsed ? (
              <ChevronDown size={16} color={token.textSecondary} />
            ) : (
              <ChevronUp size={16} color={token.textSecondary} />
            )}
          </ActionIcon>
          <ActionIcon
            variant="subtle"
            color="gray"
            size="sm"
            aria-label="More options"
            onClick={onOpenMenu}
          >
            <DotsHorizontal size={16} color={token.textSecondary} />
          </ActionIcon>
        </Group>
      </Group>

      {/* Body */}
      <Stack gap={6} mt="lg">
        <Group gap={6} align="center" wrap="nowrap">
          <Text
            tt="uppercase"
            fw={700}
            fz="sm"
            c={token.primary}
            style={{ letterSpacing: '0.05em' }}
          >
            {category}
          </Text>
          <EditButton label="Edit category" onClick={onEditCategory} />
        </Group>

        <Group gap={8} align="center" wrap="nowrap">
          <Title order={2} c={token.text}>
            {title}
          </Title>
          <EditButton label="Edit title" onClick={onEditTitle} />
        </Group>

        <Group gap={12} align="flex-start" wrap="nowrap">
          <Text fs="italic" c={token.textSecondary} style={{ flex: 1 }}>
            {description}
          </Text>
          <EditButton label="Edit description" onClick={onEditDescription} />
        </Group>
      </Stack>

      {/* Footer action */}
      <Group mt="lg">
        <Button
          variant="default"
          size="xs"
          leftSection={<Plus size={14} />}
          style={{ borderStyle: 'dashed', cursor: 'pointer' }}
          onClick={onAddPage}
        >
          Add page
        </Button>
      </Group>
    </Paper>
  )
}

/* ------------------------------------------------------------------ */
/* Hero variant (full-width brief)                                     */
/* ------------------------------------------------------------------ */

const META_STYLE = { letterSpacing: '0.14em' as const }

/**
 * Editorial hero buttons: transparent fill, thin muted border (derived from
 * tokens), `text` label, square corners (from the brand radius).
 */
const HERO_BUTTON_STYLES = {
  root: {
    backgroundColor: 'transparent',
    borderColor: 'var(--mantine-color-default-border)',
    color: token.text,
  },
} as const

/**
 * Boxy dark-mode switch: square track with a `text`-colored border and a
 * square `text` thumb, transparent in both states.
 */
const HERO_SWITCH_STYLES = {
  track: {
    backgroundColor: 'transparent',
    border: `1.5px solid ${token.text}`,
    borderRadius: 2,
  },
  thumb: {
    backgroundColor: token.text,
    borderColor: token.text,
    borderRadius: 1,
  },
} as const

function HeroHeader({
  category,
  title,
  titleAccent,
  description,
  publishedLabel,
  logo = DEFAULT_LOGO,
  scoringLabel = 'How scoring works',
  helpLabel = 'Help',
}: HeaderProps) {
  const { toggleColorScheme } = useMantineColorScheme()
  const colorScheme = useComputedColorScheme('dark')

  return (
    <Box
      w="100%"
      bg={token.background}
      px={{ base: 'lg', sm: 48 }}
      py={{ base: 'lg', sm: 40 }}
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      <Stack gap={28}>
        {/* Meta bar */}
        <Group justify="space-between" align="center" wrap="wrap">
          <Text tt="uppercase" fz="xs" fw={600} c={token.textSecondary} style={META_STYLE}>
            {category}
          </Text>
          <Group gap="md" align="center" wrap="nowrap">
            <Button variant="default" size="sm" styles={HERO_BUTTON_STYLES}>
              {scoringLabel}
            </Button>
            <Button variant="default" size="sm" styles={HERO_BUTTON_STYLES}>
              {helpLabel}
            </Button>
            <Group gap={12} align="center" wrap="nowrap">
              <Text tt="uppercase" fz="xs" fw={600} c={token.textSecondary} style={META_STYLE}>
                Dark mode
              </Text>
              <Switch
                size="lg"
                checked={colorScheme === 'dark'}
                onChange={toggleColorScheme}
                withThumbIndicator={false}
                styles={HERO_SWITCH_STYLES}
                aria-label="Toggle dark mode"
              />
            </Group>
          </Group>
        </Group>

        {/* Logo + published */}
        <Group justify="space-between" align="flex-end" wrap="wrap">
          {logo}
          {publishedLabel && (
            <Text tt="uppercase" fz="xs" fw={600} c={token.textSecondary} style={META_STYLE}>
              {publishedLabel}
            </Text>
          )}
        </Group>

        {/* Headline */}
        <Title
          order={1}
          style={{
            margin: 0,
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: '-0.01em',
            fontSize: 'clamp(2.25rem, 6vw, 4rem)',
          }}
        >
          <Box component="span" display="block" c={token.text}>
            {title}
          </Box>
          {titleAccent && (
            <Box component="span" display="block" c={token.primary}>
              {titleAccent}
            </Box>
          )}
        </Title>

        {/* Lead paragraph */}
        <Text c={token.textSecondary} maw={640}>
          {description}
        </Text>
      </Stack>
    </Box>
  )
}
