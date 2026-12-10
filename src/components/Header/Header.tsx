import { useRef, useState, type ChangeEvent, type ReactNode, type RefObject } from 'react'
import {
  ActionIcon,
  Box,
  Button,
  Group,
  Menu,
  Paper,
  Stack,
  Switch,
  Text,
  Title,
  UnstyledButton,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core'
import {
  Check,
  ChevronDown,
  ChevronUp,
  DotsHorizontal,
  Edit05,
  Image01,
  Trash01,
  Upload01,
} from '@untitledui/icons'
import { useBrand } from '../../ThemeProvider'
import { brands, token } from '../../theme'
import { headerImageLibrary, type HeaderImage } from './headerImages'
import { logos } from '../../logos/logos'

export type { HeaderImage } from './headerImages'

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

  /** Whether the card is collapsed (panel). Omit `onToggleCollapse` to let the Header manage this itself. */
  collapsed?: boolean
  onToggleCollapse?: () => void

  /**
   * Background image behind the panel header (panel). Text sits on a gradient
   * of the card color so it stays readable in both schemes. Omit
   * `onImageChange` to let the Header manage the selection itself.
   */
  image?: HeaderImage | null
  /** Selectable images shown in the "Background image" menu. Defaults to the bundled satellite library. */
  imageLibrary?: HeaderImage[]
  onImageChange?: (image: HeaderImage | null) => void
  /**
   * Edit state. When `true`, reveals every authoring affordance — field pencils,
   * the branding dropdown, the background-image menu, and page add/rename/remove.
   * When `false` (default) the Header is a clean read view; tabs stay navigable.
   */
  editable?: boolean
  onEditCategory?: () => void
  onEditTitle?: () => void
  onEditDescription?: () => void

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

/* ------------------------------------------------------------------ */
/* Shared: collapse + background-image (both variants)                 */
/* ------------------------------------------------------------------ */

/** Atlas panel: left-to-right fade of the card color so left-aligned text reads. */
const PANEL_IMAGE_GRADIENT =
  'linear-gradient(90deg, var(--color-card) 0%, ' +
  'color-mix(in srgb, var(--color-card) 92%, transparent) 40%, ' +
  'color-mix(in srgb, var(--color-card) 55%, transparent) 75%, ' +
  'color-mix(in srgb, var(--color-card) 25%, transparent) 100%)'

/**
 * Editorial hero: full-bleed vertical scrim of the page background — readable
 * meta at the top and headline at the bottom, image showing through the middle.
 */
const HERO_IMAGE_GRADIENT =
  'linear-gradient(180deg, ' +
  'color-mix(in srgb, var(--color-background) 78%, transparent) 0%, ' +
  'color-mix(in srgb, var(--color-background) 30%, transparent) 32%, ' +
  'color-mix(in srgb, var(--color-background) 55%, transparent) 62%, ' +
  'var(--color-background) 100%)'

interface HeaderControlsState {
  editable: boolean
  isCollapsed: boolean
  toggleCollapse: () => void
  currentImage: HeaderImage | null
  changeImage: (next: HeaderImage | null) => void
  imageLibrary: HeaderImage[]
  uploadRef: RefObject<HTMLInputElement | null>
  onUpload: (event: ChangeEvent<HTMLInputElement>) => void
  // Logo / branding
  selectedLogoName: string
  selectLogo: (name: string) => void
  uploadedLogo: string | null
  logoRemoved: boolean
  removeLogo: () => void
  logoUploadRef: RefObject<HTMLInputElement | null>
  onUploadLogo: (event: ChangeEvent<HTMLInputElement>) => void
}

/**
 * Collapse + background-image state shared by both header variants. Each is
 * controlled when its handler (`onToggleCollapse` / `onImageChange`) is supplied,
 * otherwise self-managed so the Header works standalone (e.g. in Storybook).
 */
function useHeaderControls({
  editable = false,
  collapsed = false,
  onToggleCollapse,
  image,
  imageLibrary = headerImageLibrary,
  onImageChange,
}: HeaderProps): HeaderControlsState {
  const collapseControlled = onToggleCollapse != null
  const [internalCollapsed, setInternalCollapsed] = useState(collapsed)
  const isCollapsed = collapseControlled ? collapsed : internalCollapsed
  const toggleCollapse = () => {
    if (collapseControlled) onToggleCollapse!()
    else setInternalCollapsed((v) => !v)
  }

  const imageControlled = onImageChange != null
  const [internalImage, setInternalImage] = useState<HeaderImage | null>(image ?? null)
  const currentImage = imageControlled ? image ?? null : internalImage
  const changeImage = (next: HeaderImage | null) => {
    if (imageControlled) onImageChange!(next)
    else setInternalImage(next)
  }

  const uploadRef = useRef<HTMLInputElement>(null)
  const onUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => changeImage({ label: file.name, src: String(reader.result) })
    reader.readAsDataURL(file)
  }

  // Logo / branding: pick from the logo registry, upload a custom image, or remove it.
  const [selectedLogoName, setSelectedLogoName] = useState(logos[0]?.name ?? '')
  const [uploadedLogo, setUploadedLogo] = useState<string | null>(null)
  const [logoRemoved, setLogoRemoved] = useState(false)
  const selectLogo = (name: string) => {
    setLogoRemoved(false)
    setUploadedLogo(null)
    setSelectedLogoName(name)
  }
  const removeLogo = () => {
    setUploadedLogo(null)
    setLogoRemoved(true)
  }
  const logoUploadRef = useRef<HTMLInputElement>(null)
  const onUploadLogo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setLogoRemoved(false)
      setUploadedLogo(String(reader.result))
    }
    reader.readAsDataURL(file)
  }

  return {
    editable,
    isCollapsed,
    toggleCollapse,
    currentImage,
    changeImage,
    imageLibrary,
    uploadRef,
    onUpload,
    selectedLogoName,
    selectLogo,
    uploadedLogo,
    logoRemoved,
    removeLogo,
    logoUploadRef,
    onUploadLogo,
  }
}

/** Current logo + chevron that opens the "Branding" menu (registry logos + upload). */
function BrandLogoMenu({ state, height = 22 }: { state: HeaderControlsState; height?: number }) {
  const {
    editable,
    selectedLogoName,
    selectLogo,
    uploadedLogo,
    logoRemoved,
    removeLogo,
    logoUploadRef,
    onUploadLogo,
  } = state
  const Selected = logos.find((l) => l.name === selectedLogoName)?.Component ?? logos[0]?.Component

  const logoNode = logoRemoved ? (
    // Reserve the logo's height so removing it doesn't reflow the header.
    <Box aria-hidden style={{ height }} />
  ) : uploadedLogo ? (
    <img src={uploadedLogo} alt="Logo" style={{ height, display: 'block' }} />
  ) : (
    Selected && <Selected height={height} />
  )

  // Read mode: show the logo on its own, no chevron / branding menu.
  if (!editable) {
    return (
      <Box style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--color-text)', lineHeight: 0 }}>
        {logoNode}
      </Box>
    )
  }

  return (
    <>
      <Menu position="bottom-start" width={360} withinPortal>
        <Menu.Target>
          <UnstyledButton
            aria-label="Change branding"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              color: 'var(--color-text)',
              lineHeight: 0,
            }}
          >
            {logoNode}
            <ChevronDown size={16} color={token.textSecondary} />
          </UnstyledButton>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>Branding</Menu.Label>
          {logos.map((opt) => {
            const Comp = opt.Component
            const active = !logoRemoved && !uploadedLogo && opt.name === selectedLogoName
            return (
              <Menu.Item
                key={opt.name}
                leftSection={
                  <Check size={16} color={token.primary} style={{ opacity: active ? 1 : 0 }} />
                }
                onClick={() => selectLogo(opt.name)}
              >
                <Box style={{ color: 'var(--color-text)', display: 'flex' }}>
                  <Comp height={18} />
                </Box>
              </Menu.Item>
            )
          })}
          <Menu.Divider />
          <Menu.Item
            leftSection={<Upload01 size={16} />}
            onClick={() => logoUploadRef.current?.click()}
          >
            Upload logo…
          </Menu.Item>
          <Menu.Item
            leftSection={<Trash01 size={16} />}
            disabled={logoRemoved}
            onClick={removeLogo}
          >
            Remove logo
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
      <input ref={logoUploadRef} type="file" accept="image/*" hidden onChange={onUploadLogo} />
    </>
  )
}

/** Collapse toggle + "Background image" menu, shared by both header variants. */
function HeaderControls({
  state,
  iconColor = token.textSecondary,
}: {
  state: HeaderControlsState
  iconColor?: string
}) {
  const { editable, isCollapsed, toggleCollapse, currentImage, changeImage, imageLibrary, uploadRef, onUpload } =
    state
  return (
    <Group
      gap={2}
      align="center"
      wrap="nowrap"
      style={
        currentImage ? { backgroundColor: token.card, borderRadius: 8, padding: 2 } : undefined
      }
    >
      <ActionIcon
        variant="subtle"
        color="gray"
        size="sm"
        aria-label={isCollapsed ? 'Expand' : 'Collapse'}
        aria-expanded={!isCollapsed}
        onClick={toggleCollapse}
      >
        {isCollapsed ? (
          <ChevronDown size={16} color={iconColor} />
        ) : (
          <ChevronUp size={16} color={iconColor} />
        )}
      </ActionIcon>

      {editable && (
      <Menu position="bottom-end" width={240} withinPortal>
        <Menu.Target>
          <ActionIcon variant="subtle" color="gray" size="sm" aria-label="More options">
            <DotsHorizontal size={16} color={iconColor} />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Sub position="left-start">
            <Menu.Sub.Target>
              <Menu.Sub.Item leftSection={<Image01 size={16} />}>Background image</Menu.Sub.Item>
            </Menu.Sub.Target>
            <Menu.Sub.Dropdown>
              {imageLibrary.length > 0 && (
                <Menu.RadioGroup
                  value={currentImage?.id ?? null}
                  onChange={(id) =>
                    changeImage(imageLibrary.find((item) => item.id === id) ?? null)
                  }
                >
                  {imageLibrary.map((item) => (
                    <Menu.RadioItem
                      key={item.id ?? item.src}
                      value={item.id ?? item.src}
                      closeMenuOnClick
                      rightSection={
                        <img
                          src={item.src}
                          alt=""
                          style={{
                            width: 44,
                            height: 26,
                            objectFit: 'cover',
                            borderRadius: 4,
                            display: 'block',
                          }}
                        />
                      }
                    >
                      {item.label}
                    </Menu.RadioItem>
                  ))}
                </Menu.RadioGroup>
              )}
              <Menu.Divider />
              <Menu.Item
                leftSection={<Upload01 size={16} />}
                onClick={() => uploadRef.current?.click()}
              >
                Upload your own…
              </Menu.Item>
              <Menu.Item
                leftSection={<Trash01 size={16} />}
                disabled={!currentImage}
                onClick={() => changeImage(null)}
              >
                Remove image
              </Menu.Item>
            </Menu.Sub.Dropdown>
          </Menu.Sub>
        </Menu.Dropdown>
      </Menu>
      )}

      {editable && <input ref={uploadRef} type="file" accept="image/*" hidden onChange={onUpload} />}
    </Group>
  )
}

function PanelHeader(props: HeaderProps) {
  const { category, title, description, logo, publishedLabel, onEditCategory, onEditTitle, onEditDescription } = props
  const state = useHeaderControls(props)
  const { editable, isCollapsed, currentImage } = state

  return (
    <Paper
      withBorder
      p="xl"
      style={{
        position: 'relative',
        overflow: 'hidden',
        // Longhand `backgroundColor` (not Mantine's `bg`, which emits a `background`
        // shorthand that would wipe out `backgroundImage`).
        backgroundColor: token.card,
        ...(currentImage && {
          backgroundImage: `url(${currentImage.src})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }),
      }}
    >
      {/* Readability overlay: only when an image is set */}
      {currentImage && (
        <Box
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            background: PANEL_IMAGE_GRADIENT,
            pointerEvents: 'none',
          }}
        />
      )}

      <Box style={{ position: 'relative' }}>
        {/* Top row: brand lockup + window controls */}
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <Group gap={6} align="center" wrap="nowrap">
            {logo ?? <BrandLogoMenu state={state} height={isCollapsed ? 20 : 24} />}
            {isCollapsed && (
              <Title order={4} c={token.text} ml="xs" style={{ lineHeight: 1 }}>
                {title}
              </Title>
            )}
          </Group>

          <Group gap={8} align="center" wrap="nowrap">
            {publishedLabel && (
              <Box
                style={{
                  border: '1px solid var(--mantine-color-default-border)',
                  borderRadius: 'var(--atlas-pill-radius)',
                  padding: '2px 10px',
                  whiteSpace: 'nowrap',
                }}
              >
                <Text fz="xs" c={token.textSecondary}>
                  {publishedLabel}
                </Text>
              </Box>
            )}
            <HeaderControls state={state} />
          </Group>
        </Group>

        {/* Body + footer: hidden when collapsed */}
        {!isCollapsed && (
          <>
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
                {editable && <EditButton label="Edit category" onClick={onEditCategory} />}
              </Group>

              <Group gap={8} align="center" wrap="nowrap">
                <Title order={2} c={token.text}>
                  {title}
                </Title>
                {editable && <EditButton label="Edit title" onClick={onEditTitle} />}
              </Group>

              <Group gap={12} align="flex-start" wrap="nowrap">
                <Text fs="italic" c={token.textSecondary} style={{ flex: 1 }}>
                  {description}
                </Text>
                {editable && <EditButton label="Edit description" onClick={onEditDescription} />}
              </Group>
            </Stack>
          </>
        )}
      </Box>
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

function HeroHeader(props: HeaderProps) {
  const {
    category,
    title,
    titleAccent,
    description,
    publishedLabel,
    logo,
    scoringLabel = 'How scoring works',
    helpLabel = 'Help',
  } = props
  const { toggleColorScheme } = useMantineColorScheme()
  const colorScheme = useComputedColorScheme('dark')
  const state = useHeaderControls(props)
  const { isCollapsed, currentImage } = state

  return (
    <Box
      w="100%"
      px={{ base: 'lg', sm: 48 }}
      py={{ base: 'lg', sm: isCollapsed ? 20 : 40 }}
      style={{
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: token.background,
        ...(currentImage && {
          backgroundImage: `url(${currentImage.src})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }),
      }}
    >
      {/* Full-bleed readability scrim: only when an image is set */}
      {currentImage && (
        <Box
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            background: HERO_IMAGE_GRADIENT,
            pointerEvents: 'none',
          }}
        />
      )}

      <Box style={{ position: 'relative' }}>
        {isCollapsed ? (
          /* Collapsed: one slim row — logo + headline inline, controls on the right */
          <Group justify="space-between" align="center" wrap="nowrap">
            <Group gap="lg" align="center" wrap="nowrap">
              {logo ?? <BrandLogoMenu state={state} height={24} />}
              <Text
                fw={800}
                c={token.text}
                style={{
                  fontSize: 'clamp(1.25rem, 3vw, 1.75rem)',
                  letterSpacing: '-0.01em',
                  lineHeight: 1,
                }}
              >
                {title}
              </Text>
            </Group>
            <HeaderControls state={state} />
          </Group>
        ) : (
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
                <HeaderControls state={state} />
              </Group>
            </Group>

            {/* Logo + published */}
            <Group justify="space-between" align="flex-end" wrap="wrap">
              {logo ?? <BrandLogoMenu state={state} height={32} />}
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
        )}
      </Box>
    </Box>
  )
}
