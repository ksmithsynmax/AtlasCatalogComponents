import { useEffect, useRef, useState, type ChangeEvent, type ReactNode, type RefObject } from 'react'
import {
  ActionIcon,
  Box,
  Button,
  Group,
  Menu,
  Paper,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  Title,
  UnstyledButton,
} from '@mantine/core'
import {
  Check,
  ChevronDown,
  ChevronUp,
  DotsHorizontal,
  Edit05,
  Globe01,
  Image01,
  Moon01,
  Plus,
  Sun,
  Trash01,
  Upload01,
  XClose,
} from '@untitledui/icons'
import { useMediaQuery } from '@mantine/hooks'
import { useBrand } from '../../ThemeProvider'
import { brands, token } from '../../theme'
import { headerImageLibrary, type HeaderImage } from './headerImages'
import { logos } from '../../logos/logos'
import { GlobeBackdrop } from '../GlobeBackdrop'

export type { HeaderImage } from './headerImages'

/** A report page shown as an editable tab under the Atlas panel header. */
export interface HeaderPage {
  id: string
  label: string
}

/** One labelled column in the hero's "How scoring works" card. */
export interface ScoringSection {
  label: string
  body: string
}

const DEFAULT_PAGES: HeaderPage[] = [{ id: 'page-1', label: 'Page 1' }]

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
  /** Heading of the "How scoring works" card (hero). */
  scoringTitle?: string
  /** Column sections shown in the "How scoring works" card (hero). */
  scoringSections?: ScoringSection[]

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

  /**
   * Report pages shown as editable tabs under the body. **Atlas (panel) only** —
   * the Editorial hero navigates via the left `SideNav` rail, so page tabs are
   * never rendered there. Omit to start from a single default page.
   */
  pages?: HeaderPage[]
  /**
   * Opt in to the page tabs + dashed "Add page" control in the Atlas panel
   * header. Defaults to `false`.
   */
  showPages?: boolean
  /** Fired when the "Add page" button is pressed (in addition to the Header's own state). */
  onAddPage?: () => void

  /**
   * Report page list used **only** by the Editorial hero's mobile menu (where
   * the left `SideNav` rail is collapsed into a hamburger). Independent of
   * `pages` so it never affects the Atlas panel's tabs. Omit when there's a
   * single page / nothing to navigate.
   */
  navPages?: HeaderPage[]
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
  // Pages (Atlas panel tabs)
  showPages: boolean
  pages: HeaderPage[]
  activePageId: string
  setActivePage: (id: string) => void
  addPage: () => void
  renamePage: (id: string, label: string) => void
  removePage: (id: string) => void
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
  pages: initialPages,
  showPages = false,
  onAddPage,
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

  // Pages: self-managed tabs. The first page is "home" and can't be removed;
  // new pages default to "Page N" until the user renames them.
  const [pages, setPages] = useState<HeaderPage[]>(() =>
    initialPages && initialPages.length > 0 ? initialPages : DEFAULT_PAGES,
  )
  const [activePageId, setActivePageId] = useState<string>(() => pages[0]?.id ?? DEFAULT_PAGES[0].id)
  const setActivePage = (id: string) => setActivePageId(id)
  const addPage = () => {
    onAddPage?.()
    const id = `page-${crypto.randomUUID().slice(0, 8)}`
    setPages((current) => [...current, { id, label: `Page ${current.length + 1}` }])
    setActivePageId(id)
  }
  const renamePage = (id: string, label: string) => {
    const next = label.trim()
    if (!next) return
    setPages((current) => current.map((page) => (page.id === id ? { ...page, label: next } : page)))
  }
  const removePage = (id: string) => {
    setPages((current) => {
      if (current.length < 2 || current[0]?.id === id) return current
      return current.filter((page) => page.id !== id)
    })
    setActivePageId((active) => (active === id ? pages[0]?.id ?? DEFAULT_PAGES[0].id : active))
  }

  return {
    editable,
    showPages,
    pages,
    activePageId,
    setActivePage,
    addPage,
    renamePage,
    removePage,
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

/**
 * Sentinel radio value for the brand default (no image) in the Background image
 * menu. Chosen to never collide with a real image `id`.
 */
const DEFAULT_BACKGROUND = '__default__'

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
  const { brand } = useBrand()
  // The "no image" default differs by brand: Editorial falls back to the
  // animated globe backdrop, Atlas to its empty panel. Listing it as a
  // selectable item lets the user switch back after picking an image.
  const isEditorial = brand === 'editorial'
  const defaultLabel = isEditorial ? 'Animated globe (default)' : 'No background (default)'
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
                  value={currentImage?.id ?? DEFAULT_BACKGROUND}
                  onChange={(id) =>
                    changeImage(
                      id === DEFAULT_BACKGROUND
                        ? null
                        : imageLibrary.find((item) => item.id === id) ?? null,
                    )
                  }
                >
                  {/* The brand default (globe / none) — selecting it reverts to
                      the starting backdrop. */}
                  <Menu.RadioItem
                    value={DEFAULT_BACKGROUND}
                    closeMenuOnClick
                    rightSection={
                      <Box
                        style={{
                          width: 44,
                          height: 26,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: 4,
                          backgroundColor: token.card,
                          color: token.textSecondary,
                        }}
                      >
                        <Globe01 size={16} />
                      </Box>
                    }
                  >
                    {defaultLabel}
                  </Menu.RadioItem>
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

/* ------------------------------------------------------------------ */
/* Atlas panel: editable page tabs                                     */
/* ------------------------------------------------------------------ */

/** A single page pill: click to select, pencil to rename, × to remove. */
function PageTab({
  page,
  active,
  editable,
  removable,
  onSelect,
  onRename,
  onRemove,
}: {
  page: HeaderPage
  active: boolean
  editable: boolean
  removable: boolean
  onSelect: () => void
  onRename: (label: string) => void
  onRemove: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(page.label)

  const open = () => {
    setDraft(page.label)
    setEditing(true)
  }
  const commit = () => {
    setEditing(false)
    const next = draft.trim()
    if (next && next !== page.label) onRename(next)
  }

  return (
    <Box style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
      <UnstyledButton
        role="tab"
        aria-selected={active}
        onClick={active ? undefined : onSelect}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          minHeight: 32,
          padding: '4px 12px',
          borderRadius: 'var(--atlas-button-radius)',
          border: `1px solid ${active ? token.primary : 'var(--mantine-color-default-border)'}`,
          backgroundColor: active
            ? 'color-mix(in srgb, var(--color-primary) 12%, transparent)'
            : 'transparent',
          color: active ? token.text : token.textSecondary,
          fontSize: 'var(--mantine-font-size-sm)',
          fontWeight: 500,
          cursor: active ? 'default' : 'pointer',
        }}
      >
        {editing ? (
          <input
            autoFocus
            value={draft}
            aria-label="Page name"
            onChange={(event) => setDraft(event.currentTarget.value)}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                commit()
              } else if (event.key === 'Escape') {
                event.preventDefault()
                setEditing(false)
              }
            }}
            style={{
              background: 'transparent',
              border: 0,
              outline: 'none',
              padding: 0,
              color: 'inherit',
              font: 'inherit',
              width: `${Math.max(draft.length, 4)}ch`,
            }}
          />
        ) : (
          <>
            <span>{page.label}</span>
            {editable && active && (
              <ActionIcon
                component="span"
                variant="subtle"
                color="gray"
                size="xs"
                aria-label={`Edit ${page.label}`}
                onClick={(event) => {
                  event.stopPropagation()
                  open()
                }}
              >
                <Edit05 size={13} color={token.textSecondary} />
              </ActionIcon>
            )}
          </>
        )}
      </UnstyledButton>
      {editable && removable && (
        <ActionIcon
          variant="subtle"
          color="gray"
          size="sm"
          aria-label={`Remove ${page.label}`}
          onClick={onRemove}
        >
          <XClose size={12} color={token.textSecondary} />
        </ActionIcon>
      )}
    </Box>
  )
}

/** Row of editable page tabs + a dashed "Add page" button. Atlas panel only. */
function PageTabs({ state }: { state: HeaderControlsState }) {
  const { editable, showPages, pages, activePageId, setActivePage, addPage, renamePage, removePage } = state
  const homeId = pages[0]?.id
  if (!showPages) return null
  // A lone first page needs no tab — the header title already names it. Show the
  // page pills only once there's more than one page to navigate between.
  const showTabs = pages.length > 1
  // Read mode with nothing to navigate and no "Add page" affordance: show nothing.
  if (!editable && !showTabs) return null
  return (
    <Group gap={8} align="center" wrap="wrap" role="tablist" aria-label="Report pages">
      {showTabs &&
        pages.map((page) => (
          <PageTab
            key={page.id}
            page={page}
            active={page.id === activePageId}
            editable={editable}
            removable={page.id !== homeId}
            onSelect={() => setActivePage(page.id)}
            onRename={(label) => renamePage(page.id, label)}
            onRemove={() => removePage(page.id)}
          />
        ))}
      {editable && (
        <Button
          variant="default"
          size="xs"
          leftSection={<Plus size={14} />}
          style={{ borderStyle: 'dashed', cursor: 'pointer' }}
          onClick={addPage}
        >
          Add page
        </Button>
      )}
    </Group>
  )
}

function PanelHeader(props: HeaderProps) {
  const { category, title, description, logo, publishedLabel, onEditCategory, onEditTitle, onEditDescription } = props
  const state = useHeaderControls(props)
  const { editable, isCollapsed, currentImage } = state
  const { colorScheme, toggleColorScheme } = useBrand()
  const isMobile = useMediaQuery(MOBILE_QUERY)

  // The prepared/valid-until pill. On desktop it stays on the top row (no wrap);
  // on mobile it drops to its own line below the logo so it can't overflow — the
  // text is allowed to wrap and the border only hugs the content.
  const publishedPill = publishedLabel ? (
    <Box
      style={{
        border: '1px solid var(--mantine-color-default-border)',
        borderRadius: 'var(--atlas-pill-radius)',
        padding: '2px 10px',
        ...(isMobile ? { display: 'inline-block', maxWidth: '100%' } : { whiteSpace: 'nowrap' }),
      }}
    >
      <Text fz={10} fw={500} c={token.textSecondary} style={{ fontFamily: 'var(--atlas-eyebrow-font)' }}>
        {publishedLabel}
      </Text>
    </Box>
  ) : null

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
            {!isMobile && publishedPill}
            {/* Dark-mode toggle — a compact icon button matching the panel's
                other controls, kept in the always-visible row so it works even
                when the header is collapsed. Parity with the Editorial hero. */}
            <ActionIcon
              variant="subtle"
              color="gray"
              size="sm"
              aria-label="Toggle dark mode"
              aria-pressed={colorScheme === 'dark'}
              onClick={toggleColorScheme}
            >
              {colorScheme === 'dark' ? (
                <Moon01 size={16} color={token.textSecondary} />
              ) : (
                <Sun size={16} color={token.textSecondary} />
              )}
            </ActionIcon>
            <HeaderControls state={state} />
          </Group>
        </Group>

        {/* Mobile: the pill lives on its own line so it never overflows the row. */}
        {isMobile && publishedPill && <Box mt={8}>{publishedPill}</Box>}

        {/* Body + footer: hidden when collapsed */}
        {!isCollapsed && (
          <>
            <Stack gap={6} mt="lg">
              <Group gap={6} align="center" wrap="nowrap">
                <Text
                  tt="uppercase"
                  fw={500}
                  fz={10}
                  c={token.primary}
                  style={{ letterSpacing: '0.1em', fontFamily: 'var(--atlas-eyebrow-font)' }}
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

            {state.showPages && (
              <Box mt="lg">
                <PageTabs state={state} />
              </Box>
            )}
          </>
        )}
      </Box>
    </Paper>
  )
}

/* ------------------------------------------------------------------ */
/* Hero variant (full-width brief)                                     */
/* ------------------------------------------------------------------ */

// Matches the Section eyebrow's tracking (`KICKER_STYLE`, 0.1em) so the hero
// mono labels read identically to the section mono labels.
const META_STYLE = { letterSpacing: '0.1em' as const }

/**
 * Editorial hero buttons: solid page-background fill (so a background image
 * can't bleed through), thin muted border (derived from tokens), `text` label,
 * square corners (from the brand radius).
 */
const HERO_BUTTON_STYLES = {
  root: {
    backgroundColor: token.background,
    borderColor: 'var(--mantine-color-default-border)',
    color: token.text,
  },
} as const

/**
 * Boxy dark-mode switch: square track with a `text`-colored border and a
 * square `text` thumb. Solid page-background fill so a background image can't
 * bleed through behind the track.
 */
const HERO_SWITCH_STYLES = {
  // Match the 48px control height of the hero buttons (mockup: 88×48 track,
  // 36px square thumb). The size vars live on the track so they override the
  // `size="lg"` vars set on the root and still cascade to the thumb (keeping
  // the checked-position math correct).
  track: {
    '--switch-height': '48px',
    '--switch-width': '88px',
    '--switch-thumb-size': '36px',
    // Match the thumb's horizontal inset to its vertical gap so the thumb sits
    // evenly in the track: (height − 2×border − thumb) / 2 = (48 − 3 − 36) / 2 = 4.5px.
    // (Mantine's `lg` default is only 3px, which left the right side tighter.)
    '--switch-track-label-padding': '4.5px',
    backgroundColor: token.background,
    border: `1.5px solid ${token.text}`,
    borderRadius: 2,
  } as React.CSSProperties,
  thumb: {
    backgroundColor: token.text,
    borderColor: token.text,
    borderRadius: 1,
  },
} as const

/** Below this width the hero collapses its rail + actions into one menu. */
const MOBILE_QUERY = '(max-width: 600px)'

/**
 * Three-bar hamburger that morphs into an X. Driven purely by the `open` flag:
 * the top/bottom bars rotate to cross and the middle bar fades out, all on the
 * same easing so the swap reads as one smooth motion. Bars use the `text` token.
 */
function AnimatedMenuIcon({ open }: { open: boolean }) {
  // 18×14 box with three full-width bars at y = 0 / 6 / 12 (so the gap between
  // bar centers is 6px). Opening slides the outer bars to the vertical center
  // (6px) and rotates them ±45°, so the two diagonals are the same length and
  // cross exactly in the middle; the center bar fades out.
  const bar: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    borderRadius: 2,
    backgroundColor: 'currentColor',
    transformOrigin: 'center',
    transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease',
  }
  return (
    <Box aria-hidden style={{ position: 'relative', width: 18, height: 14 }}>
      <Box style={{ ...bar, top: 0, transform: open ? 'translateY(6px) rotate(45deg)' : 'none' }} />
      <Box style={{ ...bar, top: 6, opacity: open ? 0 : 1, transform: open ? 'scaleX(0)' : 'none' }} />
      <Box style={{ ...bar, top: 12, transform: open ? 'translateY(-6px) rotate(-45deg)' : 'none' }} />
    </Box>
  )
}

/**
 * A tappable row inside the mobile slide-out. Inline styles can't express a
 * `:hover`, so the hover tint is driven by local state — a quiet `text`-tinted
 * wash matching Mantine's dropdown hover.
 */
function MobileMenuRow({ onClick, children }: { onClick?: () => void; children: ReactNode }) {
  const [hovered, setHovered] = useState(false)
  return (
    <UnstyledButton
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        padding: '12px 10px',
        borderRadius: 8,
        color: token.text,
        fontSize: 'var(--mantine-font-size-sm)',
        textAlign: 'left',
        backgroundColor: hovered
          ? 'color-mix(in srgb, var(--color-text) 8%, transparent)'
          : 'transparent',
        transition: 'background-color 150ms ease',
      }}
    >
      {children}
    </UnstyledButton>
  )
}

/**
 * Mobile hero menu: on narrow screens the page links, the action buttons
 * (scoring / help), and the dark-mode toggle all collapse into a single
 * hamburger. Opening it slides a partial-width panel in from the right (rather
 * than dropping a menu down) and morphs the hamburger into a close X. Page links
 * scroll to their section; the dark-mode row flips the theme in place. Colors
 * come from the palette tokens.
 */
function HeroMobileMenu({
  pages,
  scoringLabel,
  helpLabel,
  colorScheme,
  toggleColorScheme,
  onScoring,
}: {
  pages?: HeaderPage[]
  scoringLabel: string
  helpLabel: string
  colorScheme: 'light' | 'dark'
  toggleColorScheme: () => void
  onScoring?: () => void
}) {
  const [opened, setOpened] = useState(false)
  const close = () => setOpened(false)

  // Close on Escape while open — matches the dismissal a dropdown gave for free.
  useEffect(() => {
    if (!opened) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [opened])

  const scrollTo = (id: string) => {
    close()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <ActionIcon
        size={48}
        aria-label={opened ? 'Close menu' : 'Menu'}
        aria-expanded={opened}
        onClick={() => setOpened((v) => !v)}
        styles={{
          root: {
            position: 'relative',
            // Float above the sliding panel so the morphing X stays tappable.
            zIndex: 1002,
            backgroundColor: token.background,
            borderColor: 'var(--mantine-color-default-border)',
            borderWidth: 1,
            borderStyle: 'solid',
            color: token.text,
            borderRadius: 'var(--atlas-button-radius)',
          },
        }}
      >
        <AnimatedMenuIcon open={opened} />
      </ActionIcon>

      {/* Dimming scrim — fades in behind the panel and closes on tap. Doesn't
          fully black out the page so the content stays visible underneath. */}
      <Box
        aria-hidden
        onClick={close}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1000,
          backgroundColor: 'color-mix(in srgb, var(--color-background) 55%, transparent)',
          opacity: opened ? 1 : 0,
          pointerEvents: opened ? 'auto' : 'none',
          transition: 'opacity 300ms ease',
        }}
      />

      {/* Slide-out panel: pinned to the right edge, partial width so it never
          covers the whole viewport. Slides in/out via a transform transition. */}
      <Box
        role="dialog"
        aria-label="Menu"
        aria-hidden={!opened}
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          zIndex: 1001,
          width: 'min(320px, 85vw)',
          backgroundColor: token.card,
          borderLeft: '1px solid var(--mantine-color-default-border)',
          boxShadow: '-8px 0 24px color-mix(in srgb, var(--color-background) 40%, transparent)',
          transform: opened ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          overflowY: 'auto',
          // Clear the floating trigger button that sits top-right.
          padding: '72px 16px 24px',
        }}
      >
        <Stack gap={4}>
          {pages && pages.length > 1 && (
            <>
              <Text
                ff="monospace"
                tt="uppercase"
                fz={10}
                fw={500}
                c={token.textSecondary}
                style={{ letterSpacing: '0.1em', padding: '0 10px 4px' }}
              >
                Pages
              </Text>
              {pages.map((p, i) => (
                <MobileMenuRow key={p.id} onClick={() => scrollTo(p.id)}>
                  <Text ff="monospace" fz={12} fw={500} tt="uppercase" style={{ letterSpacing: '0.08em' }}>
                    {`${String(i + 1).padStart(2, '0')}  ${p.label}`}
                  </Text>
                </MobileMenuRow>
              ))}
              <Box
                style={{
                  height: 1,
                  backgroundColor: 'var(--mantine-color-default-border)',
                  margin: '8px 10px',
                }}
              />
            </>
          )}

          <MobileMenuRow
            onClick={() => {
              close()
              onScoring?.()
            }}
          >
            {scoringLabel}
          </MobileMenuRow>
          <MobileMenuRow onClick={close}>{helpLabel}</MobileMenuRow>

          <Box
            style={{
              height: 1,
              backgroundColor: 'var(--mantine-color-default-border)',
              margin: '8px 10px',
            }}
          />

          <MobileMenuRow onClick={toggleColorScheme}>
            {colorScheme === 'dark' ? <Moon01 width={16} height={16} /> : <Sun width={16} height={16} />}
            <Text style={{ flex: 1 }}>Dark mode</Text>
            <Switch
              size="sm"
              checked={colorScheme === 'dark'}
              withThumbIndicator={false}
              readOnly
              tabIndex={-1}
              aria-hidden
              style={{ pointerEvents: 'none' }}
            />
          </MobileMenuRow>
        </Stack>
      </Box>
    </>
  )
}

/** Default copy for the "How scoring works" card. */
const DEFAULT_SCORING_SECTIONS: ScoringSection[] = [
  {
    label: 'Merging',
    body: '3,532 reports were merged into 2,250 incidents by grouping reports with matching titles, the same named ship, or the same place within 72 hours.',
  },
  {
    label: 'Corroboration',
    body: 'Our own score from the number of independent sources and the source grade: Higher, Medium, or Low for a single source.',
  },
  {
    label: 'Ship check',
    body: "Incidents with an IMO or MMSI were matched to SynMax AIS tracking, and the ship's AIS position closest to the report time was compared with the event location.",
  },
  {
    label: 'Caveats',
    body: "Dates are publication times, not event times. Approximate locations are country or region centres and can't be checked. An AIS mismatch can mean the wrong ship or a wrongly placed event.",
  },
]

/**
 * The "How scoring works" card: a titled panel with a Close button and a set of
 * labelled columns. Shown in the hero when the user opens scoring. Token-driven;
 * sits on the `card` surface over the hero `background`.
 */
function ScoringCard({
  title,
  sections,
  onClose,
  editable = false,
}: {
  title: string
  sections: ScoringSection[]
  onClose: () => void
  editable?: boolean
}) {
  return (
    <Paper bg={token.card} p={{ base: 'lg', sm: 28 }}>
      <Group justify="space-between" align="flex-start" wrap="nowrap" mb="lg">
        <Group gap="sm" align="center" wrap="nowrap">
          <Title order={3} c={token.text} style={{ margin: 0, fontWeight: 700 }}>
            {title}
          </Title>
          {editable && <EditButton label="Edit scoring title" />}
        </Group>
        <Button
          variant="default"
          size="sm"
          styles={{
            root: {
              // A lifted surface (card tinted toward text) so the button reads as
              // solid on the card, with the usual hairline border + text label.
              backgroundColor: 'color-mix(in srgb, var(--color-text) 8%, var(--color-card))',
              borderColor: 'var(--mantine-color-default-border)',
              color: token.text,
            },
          }}
          onClick={onClose}
        >
          Close
        </Button>
      </Group>
      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="xl">
        {sections.map((section) => (
          <Stack key={section.label} gap={8}>
            <Group gap={6} align="center" wrap="nowrap">
              <Text ff="monospace" tt="uppercase" fz={10} fw={500} c={token.textSecondary} style={META_STYLE}>
                {section.label}
              </Text>
              {editable && <EditButton label={`Edit ${section.label} heading`} />}
            </Group>
            <Group gap={6} align="flex-start" wrap="nowrap">
              <Text fz={13} c={token.textSecondary} style={{ lineHeight: 1.6 }}>
                {section.body}
              </Text>
              {editable && <EditButton label={`Edit ${section.label} text`} />}
            </Group>
          </Stack>
        ))}
      </SimpleGrid>
    </Paper>
  )
}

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
    scoringTitle = 'How scoring works',
    scoringSections = DEFAULT_SCORING_SECTIONS,
    editable = false,
    onEditCategory,
    onEditTitle,
    onEditDescription,
    navPages,
  } = props
  const { colorScheme, toggleColorScheme } = useBrand()
  const isMobile = useMediaQuery(MOBILE_QUERY)
  const [scoringOpen, setScoringOpen] = useState(false)
  const openScoring = () => setScoringOpen(true)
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
      {/* Default backdrop: the animated dotted-globe. Only when no image is set
          — the Background image control overrides it. */}
      {!currentImage && !isCollapsed && <GlobeBackdrop />}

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
          <Stack gap={20}>
            {/* Meta bar */}
            <Group justify="space-between" align="center" wrap="wrap">
              <Group gap={6} align="center" wrap="nowrap">
                <Text ff="monospace" tt="uppercase" fz={10} fw={500} c={token.textSecondary} style={META_STYLE}>
                  {category}
                </Text>
                {editable && <EditButton label="Edit category" onClick={onEditCategory} />}
              </Group>
              {/* Mobile (< 600px): the actions + dark-mode + page links collapse
                  into one hamburger menu. Desktop/tablet: the inline cluster.
                  `marginLeft: auto` keeps it pinned right even when it wraps onto
                  its own line on narrower (tablet) widths — flex-wrap applies
                  `space-between` per line, which would otherwise left-align a
                  lone wrapped item. */}
              {isMobile ? (
                <Group gap={6} align="center" wrap="nowrap" style={{ marginLeft: 'auto' }}>
                  <HeroMobileMenu
                    pages={navPages}
                    scoringLabel={scoringLabel}
                    helpLabel={helpLabel}
                    colorScheme={colorScheme}
                    toggleColorScheme={toggleColorScheme}
                    onScoring={openScoring}
                  />
                  <HeaderControls state={state} />
                </Group>
              ) : (
                <Group gap="md" align="center" wrap="nowrap" style={{ marginLeft: 'auto' }}>
                  <Button variant="default" size="sm" styles={HERO_BUTTON_STYLES} onClick={openScoring}>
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
              )}
            </Group>

            {/* "How scoring works" card — toggled by the scoring action. */}
            {scoringOpen && (
              <ScoringCard
                title={scoringTitle}
                sections={scoringSections}
                onClose={() => setScoringOpen(false)}
                editable={editable}
              />
            )}

            {/* Logo + published */}
            <Group justify="space-between" align="flex-end" wrap="wrap">
              {logo ?? <BrandLogoMenu state={state} height={32} />}
              {publishedLabel && (
                <Text ff="monospace" tt="uppercase" fz={10} fw={500} c={token.textSecondary} style={META_STYLE}>
                  {publishedLabel}
                </Text>
              )}
            </Group>

            {/* Headline */}
            <Group gap="sm" align="flex-start" wrap="nowrap">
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
              {editable && <EditButton label="Edit title" onClick={onEditTitle} />}
            </Group>

            {/* Lead paragraph */}
            <Group gap={6} align="flex-start" wrap="nowrap" maw={640}>
              <Text fz={16} c={token.textSecondary}>{description}</Text>
              {editable && <EditButton label="Edit description" onClick={onEditDescription} />}
            </Group>
          </Stack>
        )}
      </Box>
    </Box>
  )
}
