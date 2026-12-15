import { useState, type ReactNode } from 'react'
import { ActionIcon, Box, Group, Stack, Text } from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import { Edit05, Plus } from '@untitledui/icons'
import { useBrand } from '../../ThemeProvider'
import { brands } from '../../theme'
import classes from './SideNav.module.css'

export interface SideNavItem {
  /**
   * Stable value reported by `onChange`. When `scrollToSection` is on this also
   * identifies the target section's DOM `id` (an item `{ value: 'brief' }`
   * scrolls to `<section id="brief">`).
   */
  value: string
  /** Visible page name (shown uppercase in the rail). */
  label: string
}

export interface SideNavProps {
  /** The pages to navigate between, in order. */
  items: SideNavItem[]
  /** Controlled active value. Omit for uncontrolled (see `defaultValue`). */
  value?: string
  /** Initial active value when uncontrolled. Defaults to the first page. */
  defaultValue?: string
  /** Fired with the newly-selected page value. */
  onChange?: (value: string) => void
  /**
   * Add-a-page handler. When provided, the rail shows an "Add a page" control
   * below the list (an authoring affordance). Omit for a read-only rail.
   */
  onAddPage?: () => void
  /**
   * When `true`, clicking a page smooth-scrolls to the section whose `id`
   * matches the item's `value`. The host page marks each section with the
   * matching `id`. Defaults to `false`.
   */
  scrollToSection?: boolean
  /**
   * Reveal page-management affordances (the rail's drag handle, and later the
   * reorder arrows). Defaults to `false` — a clean read view.
   */
  editable?: boolean
  /**
   * Rename handler for a page. When set (and `editable`), each page label shows
   * a pencil; the handler receives the item's `value`. The pencil marks the
   * title as editable — wiring the actual rename is the host's job.
   */
  onEditLabel?: (value: string) => void
  /**
   * Explicit rail width (px). Omit to size to the longest item label (clamped
   * to the rail's min/max). In a {@link SideNavReport} this is supplied so the
   * full nav and the slim section markers share one width.
   */
  width?: number
}

/**
 * Rail width bounds. Instead of a single hard width, the rail sizes to its
 * longest page label: short reports (e.g. "Pricing") get a snug rail while
 * longer labels grow it — but only within these bounds, so it never collapses
 * to nothing or runs away. Every rail in one report is handed the *same*
 * computed width (see {@link railWidthFor} / {@link SideNavReport}) so the full
 * nav and the slim section markers keep a constant left edge while scrolling.
 */
const RAIL_MIN_WIDTH = 92
const RAIL_MAX_WIDTH = 240
/** Approx. advance of one uppercase label char (mono, 13px, 0.08em tracking). */
const RAIL_CHAR_WIDTH = 9.2
/** Horizontal chrome around the label: the item's 20px inset on each side. */
const RAIL_CHROME = 40

/**
 * Width the rail needs to fit its longest label, clamped to the min/max bounds.
 * Driven by the monospace label metrics so the text never clips under the cap.
 */
function railWidthFor(labels: string[]): number {
  const longest = labels.reduce((max, label) => Math.max(max, label.length), 0)
  const ideal = Math.ceil(longest * RAIL_CHAR_WIDTH) + RAIL_CHROME
  return Math.min(RAIL_MAX_WIDTH, Math.max(RAIL_MIN_WIDTH, ideal))
}

/** Vertical padding at the top/bottom of a rail; items supply their own inset. */
const RAIL_PAD_Y = 28

/** The resolved color set a rail renders with. */
interface RailColors {
  surface: string
  fg: string
  fgMuted: string
  accent: string
}

/**
 * The rail's fixed Editorial palette. `SideNav` is an Editorial-only component
 * (Atlas navigates via `Tabs` in its header), so the rail always renders as
 * near-black chrome in both light and dark mode — it never restyles for another
 * brand. Since the palette has no dedicated near-black surface, we use the
 * Editorial brand's darkest value — its ink (`light.text`, ~#0C0D11) — as the
 * surface, with the dark-scheme text/muted/primary on top. Every value is a
 * named Editorial palette token.
 */
const RAIL_COLORS: RailColors = {
  surface: brands.editorial.colors.light.text,
  fg: brands.editorial.colors.dark.text,
  fgMuted: brands.editorial.colors.dark.textSecondary,
  accent: brands.editorial.colors.dark.primary,
}

/**
 * The rail's inline rename pencil. Shown next to a page label in edit mode; it
 * marks the title as editable (wiring the rename is the host's job). `color`
 * keeps it legible on the near-black rail.
 */
function RailEditButton({ label, onEdit, color }: { label: string; onEdit: () => void; color: string }) {
  return (
    <ActionIcon
      variant="transparent"
      size="sm"
      aria-label={label}
      onClick={onEdit}
      className={classes.iconBtn}
      style={{ color, alignSelf: 'center', marginInlineEnd: 8 }}
    >
      <Edit05 width={14} height={14} color={color} />
    </ActionIcon>
  )
}

/**
 * SideNav — page-level navigation for a report: a vertical, numbered left rail.
 * This is Editorial-only chrome (Atlas navigates via `Tabs` in its header), so
 * it always renders the near-black Editorial rail (see `RAIL_COLORS`).
 *
 * With `scrollToSection`, clicking a page scrolls the report to that section;
 * pair it with a `SideNavSection` on each subsequent section to show the
 * current section and a back-to-top control. `editable` reveals authoring
 * affordances (drag handle now; reorder next). Selection is also reported via
 * `onChange`. This is page-level chrome and owns its presentation — fully
 * independent of the inline `Tabs` primitive.
 */
export function SideNav({
  items,
  value,
  defaultValue,
  onChange,
  onAddPage,
  scrollToSection = false,
  editable = false,
  onEditLabel,
  width,
}: SideNavProps) {
  const { brand } = useBrand()
  const colors = RAIL_COLORS
  const railWidth = width ?? railWidthFor(items.map((it) => it.label))

  const isControlled = value !== undefined
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value)
  const active = isControlled ? value : internal
  const select = (v: string) => {
    if (!isControlled) setInternal(v)
    onChange?.(v)
    if (scrollToSection) {
      document.getElementById(v)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  // Editorial-only chrome: Atlas navigates via its header Tabs instead.
  if (brand !== 'editorial') return null

  return (
    <Box
      bg={colors.surface}
      style={{ width: railWidth, flex: '0 0 auto', color: colors.fg, paddingBlock: RAIL_PAD_Y }}
    >
      <Stack gap="xl">
        {/* Drag handle (page management) — only in edit mode. */}
        {editable && (
          <Box px={20}>
            <DotGrid color={colors.fgMuted} />
          </Box>
        )}

        <Stack gap={4}>
          {items.map((it, i) => {
            const isActive = it.value === active
            const showPencil = editable && Boolean(onEditLabel)
            return (
              <Group key={it.value} gap={0} align="stretch" wrap="nowrap">
                <button
                  type="button"
                  onClick={() => select(it.value)}
                  className={classes.item}
                  // 4px inset accent bar on the active page (no layout shift).
                  style={{
                    boxShadow: isActive ? `inset 4px 0 0 0 ${colors.accent}` : undefined,
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <Text ff="monospace" fz={12} fw={500} style={{ color: colors.fgMuted, letterSpacing: '0.08em' }}>
                    {String(i + 1).padStart(2, '0')}
                  </Text>
                  <Text
                    ff="monospace"
                    fz={13}
                    fw={600}
                    tt="uppercase"
                    style={{ color: colors.fg, letterSpacing: '0.08em', whiteSpace: 'nowrap' }}
                  >
                    {it.label}
                  </Text>
                </button>
                {showPencil && (
                  <RailEditButton
                    label={`Rename ${it.label}`}
                    color={colors.fgMuted}
                    onEdit={() => onEditLabel?.(it.value)}
                  />
                )}
              </Group>
            )
          })}
        </Stack>

        {/* Add a page (authoring affordance) — only when a handler is given. */}
        {onAddPage && (
          <Box px={20}>
              <ActionIcon
                variant="transparent"
                aria-label="Add a page"
                onClick={onAddPage}
                className={classes.iconBtn}
                style={{ color: colors.fgMuted }}
              >
              <Plus size={18} color={colors.fgMuted} />
            </ActionIcon>
          </Box>
        )}
      </Stack>
    </Box>
  )
}

export interface SideNavSectionProps {
  /** The section's position in the report (1-based); shown zero-padded. */
  index: number
  /** The section's name (shown uppercase). */
  label: string
  /**
   * Back-to-top handler. When provided, the rail shows the ↑ control that
   * returns the reader to the top of the report. Omit for a label-only rail.
   */
  onBackToTop?: () => void
  /**
   * Rename handler. When set, the section label shows a pencil marking the
   * title as editable (wiring the rename is the host's job).
   */
  onEditLabel?: () => void
  /**
   * Explicit rail width (px). Omit to size to this label (clamped to the rail's
   * min/max). In a {@link SideNavReport} this is supplied so every marker shares
   * the full nav's width and keeps a constant left edge.
   */
  width?: number
}

/**
 * SideNavSection — the slim left strip shown beside each section *below* the
 * first. It marks the current section (number + name) and offers a back-to-top
 * control, so the reader always knows where they are and can jump back up. Pair
 * it with `SideNav` (on the first section) to build a scrolling report.
 */
export function SideNavSection({ index, label, onBackToTop, onEditLabel, width }: SideNavSectionProps) {
  const { brand } = useBrand()
  const colors = RAIL_COLORS
  const railWidth = width ?? railWidthFor([label])

  // Editorial-only chrome: Atlas navigates via its header Tabs instead.
  if (brand !== 'editorial') return null

  return (
    <Box
      bg={colors.surface}
      px={20}
      style={{ width: railWidth, flex: '0 0 auto', color: colors.fg, paddingBlock: RAIL_PAD_Y }}
    >
      <Stack gap="lg">
        <DotGrid color={colors.fgMuted} />
        <Stack gap={8}>
          <Text ff="monospace" fz={12} fw={500} style={{ color: colors.fgMuted, letterSpacing: '0.08em' }}>
            {String(index).padStart(2, '0')}
          </Text>
          <Group gap={6} align="center" wrap="nowrap">
            <Text
              ff="monospace"
              fz={13}
              fw={600}
              tt="uppercase"
              style={{ color: colors.fg, letterSpacing: '0.08em', whiteSpace: 'nowrap' }}
            >
              {label}
            </Text>
            {onEditLabel && (
              <ActionIcon
                variant="transparent"
                size="sm"
                aria-label={`Rename ${label}`}
                onClick={onEditLabel}
                className={classes.iconBtn}
                style={{ color: colors.fgMuted }}
              >
                <Edit05 width={14} height={14} color={colors.fgMuted} />
              </ActionIcon>
            )}
          </Group>
        </Stack>
        {onBackToTop && (
          <ActionIcon
            variant="transparent"
            size={44}
            aria-label="Back to top"
            title="Back to top"
            onClick={onBackToTop}
            className={classes.iconBtn}
            style={{ color: colors.fg }}
          >
            <BackToTopIcon color={colors.fg} />
          </ActionIcon>
        )}
      </Stack>
    </Box>
  )
}

/** One page in a {@link SideNavReport}. */
export interface SideNavReportPage {
  /** DOM `id` + scroll target + nav value. */
  id: string
  /** Visible page name (shown uppercase in the rail). */
  label: string
  /** The page's body (typically a `Section`, `Table`, etc.). */
  content: ReactNode
}

export interface SideNavReportProps {
  /** The report's pages, in order. */
  pages: SideNavReportPage[]
  /**
   * Chrome rendered in the first page's content column, above its body and
   * beside the full rail — typically the report `Header`.
   */
  header?: ReactNode
  /**
   * Edit state: each page title in the rail shows a rename pencil (and the
   * full rail shows its drag handle). The pencil marks the title as editable;
   * wiring the rename is the host's job. Defaults to `false`.
   */
  editable?: boolean
  /** Rename handler; receives the page `id`. Only used when `editable`. */
  onEditPageLabel?: (id: string) => void
}

/**
 * SideNavReport — the Editorial report layout: the rail is pinned flush to the
 * left edge and runs the full height of the page (beside the header and every
 * section), with the content column to its right. The first page carries the
 * full numbered `SideNav`; each page below gets a slim `SideNavSection` with a
 * back-to-top control, and clicking a page scrolls to it. Pages sit flush (no
 * gaps) so the rail is continuous. Render it inside a full-bleed, unpadded
 * container so the rail touches the left edge.
 */
export function SideNavReport({ pages, header, editable = false, onEditPageLabel }: SideNavReportProps) {
  const topId = pages[0]?.id
  const scrollToTop = () =>
    document.getElementById(topId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  // One width for the whole report — sized to the longest page label — so the
  // full nav and every slim section marker share a constant left edge.
  const railWidth = railWidthFor(pages.map((p) => p.label))

  // On mobile the left rail is dropped entirely — navigation moves into the
  // hero's hamburger menu (see `HeroMobileMenu`). Sections stack full-width.
  const isMobile = useMediaQuery('(max-width: 600px)')
  if (isMobile) {
    return (
      <>
        {pages.map((page, i) => (
          <Box key={page.id} id={page.id} component="section">
            {i === 0 && header}
            {page.content}
          </Box>
        ))}
      </>
    )
  }

  return (
    <>
      {pages.map((page, i) => (
        <Box
          key={page.id}
          id={page.id}
          component="section"
          style={{ display: 'flex', alignItems: 'stretch' }}
        >
          {i === 0 ? (
            <SideNav
              items={pages.map((p) => ({ value: p.id, label: p.label }))}
              scrollToSection
              editable={editable}
              onEditLabel={editable && onEditPageLabel ? onEditPageLabel : undefined}
              width={railWidth}
            />
          ) : (
            <SideNavSection
              index={i + 1}
              label={page.label}
              onBackToTop={scrollToTop}
              onEditLabel={editable && onEditPageLabel ? () => onEditPageLabel(page.id) : undefined}
              width={railWidth}
            />
          )}
          <Box style={{ flex: 1, minWidth: 0 }}>
            {i === 0 && header}
            {page.content}
          </Box>
        </Box>
      ))}
    </>
  )
}

/** The back-to-top arrow — the mockup's exact glyph (tall, thin, square caps). */
function BackToTopIcon({ color }: { color: string }) {
  return (
    <svg
      aria-hidden
      width={24}
      height={28}
      viewBox="0 0 24 28"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="square"
    >
      <path d="M12 26V3M3 12l9-9 9 9" />
    </svg>
  )
}

/**
 * The dot-grid handle — a 5×5 matrix of dots in a ~32px square, matching the
 * brief's rail marker.
 */
function DotGrid({ color }: { color: string }) {
  return (
    <Box
      aria-hidden
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 2.5px)',
        gap: 5,
        width: 'fit-content',
      }}
    >
      {Array.from({ length: 25 }).map((_, i) => (
        <Box key={i} style={{ width: 2.5, height: 2.5, borderRadius: '50%', backgroundColor: color }} />
      ))}
    </Box>
  )
}
