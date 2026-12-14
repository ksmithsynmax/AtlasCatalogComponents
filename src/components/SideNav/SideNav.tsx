import { useState, type ReactNode } from 'react'
import { ActionIcon, Box, Stack, Text } from '@mantine/core'
import { Plus } from '@untitledui/icons'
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
}

/**
 * Shared rail width. Every rail — the full numbered nav and each slim section
 * marker — is exactly this wide and never grows or shrinks, so the rail (and the
 * content beside it) keeps a constant left edge as the reader scrolls between
 * sections.
 */
const RAIL_WIDTH = 112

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
}: SideNavProps) {
  const { brand } = useBrand()
  const colors = RAIL_COLORS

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
      style={{ width: RAIL_WIDTH, flex: '0 0 auto', color: colors.fg, paddingBlock: RAIL_PAD_Y }}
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
            return (
              <button
                key={it.value}
                type="button"
                onClick={() => select(it.value)}
                className={classes.item}
                // 4px inset accent bar on the active page (no layout shift).
                style={{ boxShadow: isActive ? `inset 4px 0 0 0 ${colors.accent}` : undefined }}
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
}

/**
 * SideNavSection — the slim left strip shown beside each section *below* the
 * first. It marks the current section (number + name) and offers a back-to-top
 * control, so the reader always knows where they are and can jump back up. Pair
 * it with `SideNav` (on the first section) to build a scrolling report.
 */
export function SideNavSection({ index, label, onBackToTop }: SideNavSectionProps) {
  const { brand } = useBrand()
  const colors = RAIL_COLORS

  // Editorial-only chrome: Atlas navigates via its header Tabs instead.
  if (brand !== 'editorial') return null

  return (
    <Box
      bg={colors.surface}
      px={20}
      style={{ width: RAIL_WIDTH, flex: '0 0 auto', color: colors.fg, paddingBlock: RAIL_PAD_Y }}
    >
      <Stack gap="lg">
        <DotGrid color={colors.fgMuted} />
        <Stack gap={8}>
          <Text ff="monospace" fz={12} fw={500} style={{ color: colors.fgMuted, letterSpacing: '0.08em' }}>
            {String(index).padStart(2, '0')}
          </Text>
          <Text
            ff="monospace"
            fz={13}
            fw={600}
            tt="uppercase"
            style={{ color: colors.fg, letterSpacing: '0.08em', whiteSpace: 'nowrap' }}
          >
            {label}
          </Text>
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
export function SideNavReport({ pages, header }: SideNavReportProps) {
  const topId = pages[0]?.id
  const scrollToTop = () =>
    document.getElementById(topId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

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
            <SideNav items={pages.map((p) => ({ value: p.id, label: p.label }))} scrollToSection />
          ) : (
            <SideNavSection index={i + 1} label={page.label} onBackToTop={scrollToTop} />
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
