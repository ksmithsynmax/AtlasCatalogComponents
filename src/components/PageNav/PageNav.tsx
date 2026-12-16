import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { ActionIcon, Box, Menu, Stack, Text, UnstyledButton } from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import { Check, ChevronDown, Edit05, Trash01, Upload01 } from '@untitledui/icons'
import { useBrand } from '../../ThemeProvider'
import { AtlasLogo } from '../../logos/Atlas'
import { logos } from '../../logos/logos'
import { Button } from '../Button'
import classes from './PageNav.module.css'

/** `primary` wash marking the active link. Deliberately heavier than the
 *  subtle variant's 8% hover wash so the current page reads distinctly from a
 *  transient hover. */
const ACTIVE_BG = 'color-mix(in srgb, var(--color-primary) 22%, transparent)'

export interface PageNavItem {
  /** Stable value reported by `onChange` (and used to mark the active link). */
  value: string
  /** Visible link label. */
  label: ReactNode
}

export interface PageNavProps {
  /** The links to render, left to right. */
  items: PageNavItem[]
  /** Controlled active value. Omit for uncontrolled (see `defaultValue`). */
  value?: string
  /** Initial active value when uncontrolled. Defaults to the first item. */
  defaultValue?: string
  /** Fired with the newly-selected link value. */
  onChange?: (value: string) => void
  /**
   * Brand lockup shown on the left. Defaults to the SynMax Atlas lockup; pass
   * your own node (logo, wordmark, link) to override.
   */
  logo?: ReactNode
  /**
   * Where the links sit on the bar: hard against the right edge (default) or
   * centered between the logo and any right-side actions.
   */
  align?: 'right' | 'center'
  /** Optional right-aligned slot (e.g. a CTA `Button`). */
  actions?: ReactNode
  /**
   * Reveal authoring affordances: each link becomes inline-renameable (a pencil
   * opens a text field) and the logo becomes a dropdown picker over the logo
   * registry (like the Header). Edits are kept locally so the control is usable
   * on its own; `onRenameItem` also fires for a host that wants to persist them.
   * Defaults to `false`.
   */
  editable?: boolean
  /** Fired when a link is renamed (its `value` + the new label). Only when `editable`. */
  onRenameItem?: (value: string, label: string) => void
}

/** Pixel width below which the inline links collapse into the hamburger. */
const MOBILE_QUERY = '(max-width: 600px)'

/**
 * PageNav — the top (page-level) navigation bar. This is Atlas-only chrome
 * (Editorial reports navigate via the left `SideNav` rail), so it renders
 * nothing on other brands. The logo sits on the left; the links sit on the
 * right or centered (`align`), with the active link marked in the Atlas
 * `primary` token. On narrow screens the links collapse into a hamburger that
 * slides a partial-width panel in from the right (matching the hero menu).
 *
 * Selection is controlled (`value`/`onChange`) or uncontrolled (`defaultValue`).
 */
export function PageNav({
  items,
  value,
  defaultValue,
  onChange,
  logo,
  align = 'right',
  actions,
  editable = false,
  onRenameItem,
}: PageNavProps) {
  const { brand } = useBrand()
  const isMobile = useMediaQuery(MOBILE_QUERY)

  const isControlled = value !== undefined
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value)
  const active = isControlled ? value : internal
  const select = (v: string) => {
    if (!isControlled) setInternal(v)
    onChange?.(v)
  }

  // Editable state: local label overrides so renames stick on their own.
  const [labelOverrides, setLabelOverrides] = useState<Record<string, string>>({})
  const renameItem = (value: string, label: string) => {
    setLabelOverrides((map) => ({ ...map, [value]: label }))
    onRenameItem?.(value, label)
  }
  const labelFor = (it: PageNavItem): ReactNode => labelOverrides[it.value] ?? it.label

  // Atlas-only chrome: Editorial navigates via its left rail (SideNav) instead.
  if (brand !== 'atlas') return null

  const logoNode = editable ? (
    <LogoPicker />
  ) : (
    logo ?? <AtlasLogo style={{ height: 22, width: 'auto', display: 'block', color: 'var(--color-text)' }} />
  )

  const displayItems = items.map((it) => ({ ...it, label: labelFor(it) }))

  return (
    <Box component="nav" aria-label="Primary" className={classes.bar}>
      <Box className={classes.logo}>{logoNode}</Box>

      {isMobile ? (
        <MobilePageNav items={displayItems} active={active} onSelect={select} actions={actions} />
      ) : (
        <>
          <Box className={classes.links} data-align={align}>
            {items.map((it) => (
              <PageNavLink
                key={it.value}
                label={labelFor(it)}
                active={it.value === active}
                editable={editable}
                onSelect={() => select(it.value)}
                onRename={(label) => renameItem(it.value, label)}
              />
            ))}
          </Box>
          {actions && <Box className={classes.actions}>{actions}</Box>}
        </>
      )}
    </Box>
  )
}

/**
 * One desktop link: a small `subtle` Button that selects on click, with the
 * active link marked by a heavier `primary` wash + bolder label. In edit mode it
 * carries a pencil that swaps the label for an inline field (Enter / blur commit,
 * Escape cancels) — mirroring the Header's editable page tabs.
 */
function PageNavLink({
  label,
  active,
  editable,
  onSelect,
  onRename,
}: {
  label: ReactNode
  active: boolean
  editable: boolean
  onSelect: () => void
  onRename: (label: string) => void
}) {
  const asText = typeof label === 'string' ? label : ''
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(asText)

  const open = () => {
    setDraft(asText)
    setEditing(true)
  }
  const commit = () => {
    setEditing(false)
    const next = draft.trim()
    if (next && next !== asText) onRename(next)
  }

  return (
    <Button
      variant="subtle"
      size="xs"
      aria-current={active ? 'page' : undefined}
      onClick={editing ? undefined : onSelect}
      styles={active ? { root: { backgroundColor: ACTIVE_BG }, label: { fontWeight: 700 } } : undefined}
    >
      {editing ? (
        <input
          autoFocus
          value={draft}
          aria-label="Link name"
          onClick={(event) => event.stopPropagation()}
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
        <Box component="span" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span>{label}</span>
          {editable && (
            <ActionIcon
              component="span"
              variant="subtle"
              color="gray"
              size="xs"
              aria-label={asText ? `Edit ${asText}` : 'Edit link'}
              onClick={(event) => {
                event.stopPropagation()
                open()
              }}
            >
              <Edit05 size={12} />
            </ActionIcon>
          )}
        </Box>
      )}
    </Button>
  )
}

/**
 * The editable logo control: the current lockup plus a chevron, opening a menu
 * of the logo registry (a check marks the active one), with options to upload a
 * custom image or remove the logo entirely. Matches the Header's branding picker.
 */
function LogoPicker() {
  const [selectedName, setSelectedName] = useState('Atlas')
  const [uploaded, setUploaded] = useState<string | null>(null)
  const [removed, setRemoved] = useState(false)
  const uploadRef = useRef<HTMLInputElement>(null)

  const Selected = logos.find((l) => l.name === selectedName)?.Component ?? logos[0]?.Component

  const pickRegistry = (name: string) => {
    setRemoved(false)
    setUploaded(null)
    setSelectedName(name)
  }
  const onUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setRemoved(false)
      setUploaded(typeof reader.result === 'string' ? reader.result : null)
    }
    reader.readAsDataURL(file)
    event.currentTarget.value = ''
  }
  const remove = () => {
    setUploaded(null)
    setRemoved(true)
  }

  // Removing reserves the lockup height so the bar doesn't reflow.
  const lockup = removed ? (
    <Box aria-hidden style={{ height: 22 }} />
  ) : uploaded ? (
    <img src={uploaded} alt="Logo" style={{ height: 22, display: 'block' }} />
  ) : (
    Selected && <Selected height={22} />
  )

  return (
    <>
      <Menu position="bottom-start" width={320} withinPortal>
        <Menu.Target>
          <UnstyledButton
            aria-label="Change logo"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--color-text)', lineHeight: 0 }}
          >
            {lockup}
            <ChevronDown size={16} color="var(--color-text-secondary)" />
          </UnstyledButton>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>Logo</Menu.Label>
          {logos.map((opt) => {
            const Comp = opt.Component
            const isActive = !removed && !uploaded && opt.name === selectedName
            return (
              <Menu.Item
                key={opt.name}
                leftSection={<Check size={16} color="var(--color-primary)" style={{ opacity: isActive ? 1 : 0 }} />}
                onClick={() => pickRegistry(opt.name)}
              >
                <Box style={{ color: 'var(--color-text)', display: 'flex' }}>
                  <Comp height={18} />
                </Box>
              </Menu.Item>
            )
          })}
          <Menu.Divider />
          <Menu.Item leftSection={<Upload01 size={16} />} onClick={() => uploadRef.current?.click()}>
            Upload your own…
          </Menu.Item>
          <Menu.Item leftSection={<Trash01 size={16} />} disabled={removed} onClick={remove}>
            Remove logo
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
      <input ref={uploadRef} type="file" accept="image/*" hidden onChange={onUpload} />
    </>
  )
}

/**
 * The hamburger shown on narrow screens: it floats on the right of the bar and
 * opens a partial-width slide-out panel listing the links, mirroring the
 * Header's hero menu (animated X, dimming scrim, Escape to close).
 */
function MobilePageNav({
  items,
  active,
  onSelect,
  actions,
}: {
  items: PageNavItem[]
  active: string | undefined
  onSelect: (value: string) => void
  actions?: ReactNode
}) {
  const [opened, setOpened] = useState(false)
  const close = () => setOpened(false)

  // Close on Escape while open.
  useEffect(() => {
    if (!opened) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [opened])

  return (
    <Box style={{ marginInlineStart: 'auto', display: 'flex' }}>
      <ActionIcon
        size={44}
        aria-label={opened ? 'Close menu' : 'Menu'}
        aria-expanded={opened}
        onClick={() => setOpened((v) => !v)}
        styles={{
          root: {
            position: 'relative',
            zIndex: 1002,
            backgroundColor: 'var(--color-card)',
            borderColor: 'var(--mantine-color-default-border)',
            borderWidth: 1,
            borderStyle: 'solid',
            color: 'var(--color-text)',
            borderRadius: 'var(--atlas-button-radius)',
          },
        }}
      >
        <AnimatedMenuIcon open={opened} />
      </ActionIcon>

      {/* Dimming scrim — fades in behind the panel and closes on tap. */}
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

      {/* Slide-out panel pinned to the right edge, partial width. */}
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
          backgroundColor: 'var(--color-card)',
          borderLeft: '1px solid var(--mantine-color-default-border)',
          boxShadow: '-8px 0 24px color-mix(in srgb, var(--color-background) 40%, transparent)',
          transform: opened ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          overflowY: 'auto',
          padding: '72px 16px 24px',
        }}
      >
        <Stack gap={4}>
          {items.map((it) => (
            <MobileNavRow
              key={it.value}
              active={it.value === active}
              onClick={() => {
                close()
                onSelect(it.value)
              }}
            >
              {it.label}
            </MobileNavRow>
          ))}

          {actions && (
            <>
              <Box
                style={{
                  height: 1,
                  backgroundColor: 'var(--mantine-color-default-border)',
                  margin: '8px 10px',
                }}
              />
              <Box px={10} pt={4}>
                {actions}
              </Box>
            </>
          )}
        </Stack>
      </Box>
    </Box>
  )
}

/**
 * The hamburger that morphs into a close X. Three bars in an 18×14 box: opening
 * slides the outer bars to the vertical center and rotates them ±45° so they
 * cross in the middle, while the center bar fades out.
 */
function AnimatedMenuIcon({ open }: { open: boolean }) {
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
 * A tappable row inside the mobile slide-out. The hover tint is driven by local
 * state (inline styles can't express `:hover`); the active row uses the Atlas
 * `primary` token to match the desktop bar.
 */
function MobileNavRow({ active, onClick, children }: { active: boolean; onClick?: () => void; children: ReactNode }) {
  const [hovered, setHovered] = useState(false)
  const background = active
    ? 'color-mix(in srgb, var(--color-primary) 12%, transparent)'
    : hovered
      ? 'color-mix(in srgb, var(--color-text) 8%, transparent)'
      : 'transparent'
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
        borderRadius: 'var(--atlas-button-radius)',
        color: active ? 'var(--color-primary)' : 'var(--color-text)',
        fontSize: 'var(--mantine-font-size-sm)',
        fontWeight: 500,
        textAlign: 'left',
        backgroundColor: background,
        transition: 'background-color 150ms ease, color 150ms ease',
      }}
    >
      <Text component="span" style={{ color: 'inherit' }}>
        {children}
      </Text>
    </UnstyledButton>
  )
}
