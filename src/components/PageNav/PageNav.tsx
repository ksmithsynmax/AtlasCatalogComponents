import { useState } from 'react'
import { Box, Stack, Text, useComputedColorScheme } from '@mantine/core'
import { useBrand } from '../../ThemeProvider'
import { brands, token } from '../../theme'
import classes from './PageNav.module.css'

export interface PageItem {
  /** Stable value reported by `onChange`. */
  value: string
  /** Visible page name (shown uppercase in the rail). */
  label: string
}

export interface PageNavProps {
  /** The pages to navigate between, in order. */
  items: PageItem[]
  /** Controlled active value. Omit for uncontrolled (see `defaultValue`). */
  value?: string
  /** Initial active value when uncontrolled. Defaults to the first page. */
  defaultValue?: string
  /** Fired with the newly-selected page value. */
  onChange?: (value: string) => void
  /**
   * Reveal page-management affordances (the rail's drag handle, and later the
   * reorder arrows). Defaults to `false` — a clean read view.
   */
  editable?: boolean
}

/** The resolved color set a rail renders with. */
interface RailColors {
  surface: string
  fg: string
  fgMuted: string
  accent: string
}

/**
 * PageNav — page-level navigation for a report: a vertical, numbered left rail.
 * Both brands share the same layout; only the colors change (from our tokens,
 * so the Brand toolbar restyles it):
 *
 * - **Atlas** uses the `card` surface with `text` labels and a teal `primary`
 *   active accent.
 * - **Editorial** inverts to a dark band (its scheme flipped relative to the
 *   page, like the KPI band) with a `primary` active accent.
 *
 * This is page-level chrome and owns its presentation — fully independent of the
 * inline `Tabs` primitive. `editable` reveals authoring affordances (drag handle
 * now; reorder next).
 */
export function PageNav({ items, value, defaultValue, onChange, editable = false }: PageNavProps) {
  const { brand } = useBrand()
  const scheme = useComputedColorScheme('dark')

  const colors: RailColors =
    brand === 'editorial'
      ? (() => {
          // Flip to the opposite scheme so the rail reads as a dark chrome on a
          // light page (and vice versa) — the same inversion the KPI band uses.
          const opposite = brands[brand].colors[scheme === 'dark' ? 'light' : 'dark']
          return {
            surface: opposite.card,
            fg: opposite.text,
            fgMuted: opposite.textSecondary,
            accent: token.primary,
          }
        })()
      : {
          surface: token.card,
          fg: token.text,
          fgMuted: token.textSecondary,
          accent: token.primary,
        }

  const isControlled = value !== undefined
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value)
  const active = isControlled ? value : internal
  const select = (v: string) => {
    if (!isControlled) setInternal(v)
    onChange?.(v)
  }

  return (
    <Box bg={colors.surface} p="xl" style={{ height: '100%', minWidth: 200, color: colors.fg }}>
      <Stack gap="xl">
        {/* Drag handle (page management) — only in edit mode. */}
        {editable && <DotGrid color={colors.fgMuted} />}

        <Stack gap="lg">
          {items.map((it, i) => {
            const isActive = it.value === active
            return (
              <button
                key={it.value}
                type="button"
                onClick={() => select(it.value)}
                className={classes.item}
                style={{
                  borderLeft: `2px solid ${isActive ? colors.accent : 'transparent'}`,
                  paddingLeft: 12,
                }}
              >
                <Text ff="monospace" fz="xs" style={{ color: colors.fgMuted, letterSpacing: '0.08em' }}>
                  {String(i + 1).padStart(2, '0')}
                </Text>
                <Text
                  ff="monospace"
                  fz="sm"
                  fw={700}
                  tt="uppercase"
                  style={{ color: isActive ? colors.fg : colors.fgMuted, letterSpacing: '0.08em' }}
                >
                  {it.label}
                </Text>
              </button>
            )
          })}
        </Stack>
      </Stack>
    </Box>
  )
}

/** The 6-dot drag handle shown at the top of the rail in edit mode. */
function DotGrid({ color }: { color: string }) {
  return (
    <Box
      aria-hidden
      style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 3px)', gap: 4, opacity: 0.6 }}
    >
      {Array.from({ length: 15 }).map((_, i) => (
        <Box key={i} style={{ width: 3, height: 3, borderRadius: 1, backgroundColor: color }} />
      ))}
    </Box>
  )
}
