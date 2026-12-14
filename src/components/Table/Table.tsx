import type { ReactNode } from 'react'
import {
  ActionIcon,
  Box,
  Button,
  Group,
  Paper,
  Table as MantineTable,
  Text,
} from '@mantine/core'
import { Copy01, DotsGrid, DotsHorizontal, Edit05, Plus, Trash01 } from '@untitledui/icons'
import { useBrand } from '../../ThemeProvider'
import { brands, token } from '../../theme'
import classes from './Table.module.css'

/** Per-cell emphasis for the report variant. */
export type CellTone = 'default' | 'muted' | 'strong' | 'link' | 'mono'

export interface TableColumn {
  /** Stable key used to look up each row's cell value. */
  key: string
  /** Column header label. */
  label: string
  /** Horizontal alignment of the column (report variant). Defaults to left. */
  align?: 'left' | 'right'
  /** Cell emphasis (report variant). Defaults to `default`. */
  tone?: CellTone
}

/** A row is a map of column `key` → cell value. Missing values render as "—". */
export type TableRow = Record<string, ReactNode>

export interface TableProps {
  /** Title shown in the table's header. */
  title: string
  /** Column definitions, in display order. */
  columns: TableColumn[]
  /** Row data; each row keyed by column `key`. Defaults to empty. */
  rows?: TableRow[]

  /* ---- Report variant (Editorial) ---- */
  /** Secondary count shown beside the title, e.g. "3,532". */
  count?: ReactNode
  /** Caption/standfirst below the title. */
  caption?: string
  /** Footer range label, e.g. "Rows 1–100 of 3,532". */
  rowRangeLabel?: string
  onPrevious?: () => void
  onNext?: () => void

  /* ---- Builder variant (Atlas): each affordance renders only when set ---- */
  onEditTitle?: () => void
  onOpenMenu?: () => void
  onAddRow?: () => void
  onAddColumn?: () => void
  onDuplicate?: () => void
  onEditColumn?: (key: string) => void
  onDeleteColumn?: (key: string) => void
  onDeleteRow?: (index: number) => void
  /**
   * Quick inline edit: when set, hovering a cell reveals a pencil so a single
   * value can be changed without re-prompting. Receives the row index and
   * column key.
   */
  onEditCell?: (rowIndex: number, key: string) => void
}

const STRIP_BG = 'color-mix(in srgb, var(--color-text) 4%, var(--color-card))'
const BORDER = 'var(--mantine-color-default-border)'

/** Per-column minimum before a table scrolls horizontally instead of squishing. */
const MIN_COLUMN_WIDTH = 160
/** Width of the leading row-actions column when present. */
const ROW_ACTIONS_WIDTH = 44

/**
 * The min table width that triggers horizontal scroll (via
 * `Table.ScrollContainer`) once the viewport is narrower than the content.
 */
function tableMinWidth(columnCount: number, hasRowActions: boolean): number {
  return columnCount * MIN_COLUMN_WIDTH + (hasRowActions ? ROW_ACTIONS_WIDTH : 0)
}

/** Slim, muted horizontal scrollbar shared by both table variants.
 *  Thumb/track colors live in Table.module.css (`.scroll`). */
const SCROLLBAR_PROPS = {
  scrollbarSize: 6,
  className: classes.scroll,
} as const

/** Em dash for empty cells. */
const isEmpty = (v: ReactNode) => v === undefined || v === null || v === ''

function IconAction({
  label,
  onClick,
  children,
  className,
}: {
  label: string
  onClick?: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <ActionIcon
      variant="subtle"
      color="gray"
      size="sm"
      aria-label={label}
      onClick={onClick}
      className={className}
    >
      {children}
    </ActionIcon>
  )
}

/**
 * A themeable data table. Its layout is driven by the active brand's
 * `tableVariant`:
 * - Atlas (`builder`): an editable builder card with a title bar, toolbar, and
 *   per-row/column controls (each rendered only when its callback is provided).
 * - Editorial (`report`): a clean editorial report — title + count + caption,
 *   uppercase column headers, emphasis-styled cells, and Previous/Next paging.
 * All colors come from our `token.*` palette.
 */
export function Table(props: TableProps) {
  const { brand } = useBrand()
  return brands[brand].tableVariant === 'report' ? (
    <ReportTable {...props} />
  ) : (
    <BuilderTable {...props} />
  )
}

/* ------------------------------------------------------------------ */
/* Builder variant (Atlas)                                             */
/* ------------------------------------------------------------------ */

function BuilderTable({
  title,
  columns,
  rows = [],
  onEditTitle,
  onOpenMenu,
  onAddRow,
  onAddColumn,
  onDuplicate,
  onEditColumn,
  onDeleteColumn,
  onDeleteRow,
  onEditCell,
}: TableProps) {
  return (
    <Paper withBorder bg={token.card} style={{ overflow: 'hidden' }}>
      {/* Title bar */}
      <Group justify="space-between" wrap="nowrap" px="md" py="sm">
        <Group gap={10} wrap="nowrap">
          <DotsGrid size={16} color={token.textSecondary} />
          <Text fw={600} c={token.text}>
            {title}
          </Text>
        </Group>
        <Group gap={2} wrap="nowrap">
          {onEditTitle && (
            <IconAction label="Edit table" onClick={onEditTitle}>
              <Edit05 size={16} color={token.textSecondary} />
            </IconAction>
          )}
          {onOpenMenu && (
            <IconAction label="More options" onClick={onOpenMenu}>
              <DotsHorizontal size={16} color={token.textSecondary} />
            </IconAction>
          )}
        </Group>
      </Group>

      {/* Toolbar */}
      <Group
        justify="space-between"
        wrap="nowrap"
        px="md"
        py={8}
        style={{ borderTop: `1px solid ${BORDER}` }}
      >
        <Text fz="sm" c={token.textSecondary}>
          {rows.length} {rows.length === 1 ? 'row' : 'rows'}
        </Text>
        <Group gap={4} wrap="nowrap">
          {onAddRow && (
            <Button
              variant="subtle"
              color="gray"
              size="xs"
              leftSection={<Plus size={14} color={token.textSecondary} />}
              styles={{ label: { color: token.textSecondary, fontWeight: 500 } }}
              onClick={onAddRow}
            >
              Add row
            </Button>
          )}
          {onAddColumn && (
            <Button
              variant="subtle"
              color="gray"
              size="xs"
              leftSection={<Plus size={14} color={token.textSecondary} />}
              styles={{ label: { color: token.textSecondary, fontWeight: 500 } }}
              onClick={onAddColumn}
            >
              Add column
            </Button>
          )}
          {onDuplicate && (
            <IconAction label="Duplicate table" onClick={onDuplicate}>
              <Copy01 size={16} color={token.textSecondary} />
            </IconAction>
          )}
        </Group>
      </Group>

      {/* Grid — scrolls horizontally when the columns + controls exceed the card */}
      <MantineTable.ScrollContainer
        minWidth={tableMinWidth(columns.length, true)}
        style={{ borderTop: `1px solid ${BORDER}` }}
        {...SCROLLBAR_PROPS}
      >
        <MantineTable
          withRowBorders
          borderColor={BORDER}
          verticalSpacing="sm"
          horizontalSpacing="md"
        >
        <MantineTable.Thead style={{ backgroundColor: STRIP_BG }}>
          <MantineTable.Tr>
            <MantineTable.Th style={{ width: 44 }} aria-label="Row actions" />
            {columns.map((col) => {
              return (
                <MantineTable.Th key={col.key} style={{ whiteSpace: 'nowrap' }}>
                  <Group gap={6} wrap="nowrap">
                    <Text fz="sm" fw={500} c={token.textSecondary} style={{ whiteSpace: 'nowrap' }}>
                      {col.label}
                    </Text>
                    {onEditColumn && (
                      <IconAction
                        label={`Edit ${col.label} column`}
                        onClick={() => onEditColumn(col.key)}
                      >
                        <Edit05 size={14} color={token.textSecondary} />
                      </IconAction>
                    )}
                    {onDeleteColumn && (
                      <IconAction
                        label={`Delete ${col.label} column`}
                        onClick={() => onDeleteColumn(col.key)}
                      >
                        <Trash01 size={14} color={token.textSecondary} />
                      </IconAction>
                    )}
                  </Group>
                </MantineTable.Th>
              )
            })}
          </MantineTable.Tr>
        </MantineTable.Thead>

        <MantineTable.Tbody>
          {rows.map((row, rowIndex) => (
            <MantineTable.Tr key={rowIndex}>
              <MantineTable.Td>
                {onDeleteRow && (
                  <IconAction
                    label={`Delete row ${rowIndex + 1}`}
                    onClick={() => onDeleteRow(rowIndex)}
                  >
                    <Trash01 size={14} color={token.textSecondary} />
                  </IconAction>
                )}
              </MantineTable.Td>
              {columns.map((col) => {
                const value = row[col.key]
                return (
                  <MantineTable.Td key={col.key} className={onEditCell ? classes.cell : undefined}>
                    <Group gap={6} wrap="nowrap">
                      <Text fz="sm" c={isEmpty(value) ? token.textSecondary : token.text}>
                        {isEmpty(value) ? '—' : value}
                      </Text>
                      {onEditCell && (
                        <IconAction
                          label={`Edit ${col.label}`}
                          onClick={() => onEditCell(rowIndex, col.key)}
                          className={classes.editButton}
                        >
                          <Edit05 size={13} color={token.textSecondary} />
                        </IconAction>
                      )}
                    </Group>
                  </MantineTable.Td>
                )
              })}
            </MantineTable.Tr>
          ))}
        </MantineTable.Tbody>
        </MantineTable>
      </MantineTable.ScrollContainer>

      {rows.length === 0 && <Box py="xs" />}
    </Paper>
  )
}

/* ------------------------------------------------------------------ */
/* Report variant (Editorial)                                          */
/* ------------------------------------------------------------------ */

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'

/** Resolve a cell's color/weight/font from its column tone. */
function toneStyle(tone: CellTone = 'default') {
  switch (tone) {
    case 'muted':
      return { color: token.textSecondary }
    case 'strong':
      return { color: token.text, fontWeight: 600 }
    case 'link':
      return { color: token.primary }
    case 'mono':
      return { color: token.textSecondary, fontFamily: MONO }
    default:
      return { color: token.text }
  }
}

function ReportTable({
  title,
  columns,
  rows = [],
  count,
  caption,
  rowRangeLabel,
  onPrevious,
  onNext,
  onEditTitle,
  onOpenMenu,
  onAddRow,
  onAddColumn,
  onDuplicate,
  onEditColumn,
  onDeleteColumn,
  onDeleteRow,
  onEditCell,
}: TableProps) {
  const showRowActions = Boolean(onDeleteRow)
  const hasToolbar = Boolean(onAddRow || onAddColumn || onDuplicate)
  return (
    <Box bg={token.card} py="lg">
      {/* Heading — padded to align with the cell text (cells keep their own
          horizontal spacing, so the row borders below run full-bleed). */}
      <Box px="lg">
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <Box>
            <Group gap={8} align="baseline" wrap="nowrap">
              <Text fw={700} fz="lg" c={token.text}>
                {title}
              </Text>
              {count !== undefined && (
                <Text fz="sm" c={token.textSecondary}>
                  {count}
                </Text>
              )}
            </Group>
            {caption && (
              <Text fz="sm" c={token.textSecondary} mt={4}>
                {caption}
              </Text>
            )}
          </Box>
          {(onEditTitle || onOpenMenu) && (
            <Group gap={2} wrap="nowrap">
              {onEditTitle && (
                <IconAction label="Edit table" onClick={onEditTitle}>
                  <Edit05 size={16} color={token.textSecondary} />
                </IconAction>
              )}
              {onOpenMenu && (
                <IconAction label="More options" onClick={onOpenMenu}>
                  <DotsHorizontal size={16} color={token.textSecondary} />
                </IconAction>
              )}
            </Group>
          )}
        </Group>

        {hasToolbar && (
          <Group gap={4} wrap="nowrap" mt="sm">
            {onAddRow && (
              <Button
                variant="subtle"
                color="gray"
                size="xs"
                leftSection={<Plus size={14} color={token.textSecondary} />}
                styles={{ root: { paddingInline: 0 }, label: { color: token.textSecondary, fontWeight: 500 } }}
                onClick={onAddRow}
              >
                Add row
              </Button>
            )}
            {onAddColumn && (
              <Button
                variant="subtle"
                color="gray"
                size="xs"
                leftSection={<Plus size={14} color={token.textSecondary} />}
                styles={{ label: { color: token.textSecondary, fontWeight: 500 } }}
                onClick={onAddColumn}
              >
                Add column
              </Button>
            )}
            {onDuplicate && (
              <IconAction label="Duplicate table" onClick={onDuplicate}>
                <Copy01 size={16} color={token.textSecondary} />
              </IconAction>
            )}
          </Group>
        )}
      </Box>

      <MantineTable.ScrollContainer
        minWidth={tableMinWidth(columns.length, showRowActions)}
        mt="md"
        {...SCROLLBAR_PROPS}
      >
        <MantineTable
          withRowBorders
          borderColor={BORDER}
          verticalSpacing="md"
          horizontalSpacing="lg"
          layout="auto"
          style={{
            borderTop: `1px solid ${BORDER}`,
            borderBottom: `1px solid ${BORDER}`,
          }}
        >
        <MantineTable.Thead>
          <MantineTable.Tr>
            {showRowActions && <MantineTable.Th style={{ width: 44 }} aria-label="Row actions" />}
            {columns.map((col) => {
              const alignRight = col.align === 'right'
              return (
                <MantineTable.Th
                  key={col.key}
                  style={{ textAlign: col.align ?? 'left', whiteSpace: 'nowrap' }}
                >
                  <Group
                    gap={6}
                    wrap="nowrap"
                    justify={alignRight ? 'flex-end' : 'flex-start'}
                  >
                    <Text
                      component="span"
                      fz={11}
                      fw={600}
                      c={token.textSecondary}
                      tt="uppercase"
                      style={{ letterSpacing: '0.08em' }}
                    >
                      {col.label}
                    </Text>
                    {onEditColumn && (
                      <IconAction
                        label={`Edit ${col.label} column`}
                        onClick={() => onEditColumn(col.key)}
                      >
                        <Edit05 size={14} color={token.textSecondary} />
                      </IconAction>
                    )}
                    {onDeleteColumn && (
                      <IconAction
                        label={`Delete ${col.label} column`}
                        onClick={() => onDeleteColumn(col.key)}
                      >
                        <Trash01 size={14} color={token.textSecondary} />
                      </IconAction>
                    )}
                  </Group>
                </MantineTable.Th>
              )
            })}
          </MantineTable.Tr>
        </MantineTable.Thead>

        <MantineTable.Tbody>
          {rows.map((row, rowIndex) => (
            <MantineTable.Tr key={rowIndex}>
              {showRowActions && (
                <MantineTable.Td>
                  {onDeleteRow && (
                    <IconAction
                      label={`Delete row ${rowIndex + 1}`}
                      onClick={() => onDeleteRow(rowIndex)}
                    >
                      <Trash01 size={14} color={token.textSecondary} />
                    </IconAction>
                  )}
                </MantineTable.Td>
              )}
              {columns.map((col) => {
                const value = row[col.key]
                const alignRight = col.align === 'right'
                return (
                  <MantineTable.Td
                    key={col.key}
                    className={onEditCell ? classes.cell : undefined}
                    style={{ textAlign: col.align ?? 'left', whiteSpace: 'nowrap' }}
                  >
                    <Group gap={6} wrap="nowrap" justify={alignRight ? 'flex-end' : 'flex-start'}>
                      <Text
                        component="span"
                        fz="sm"
                        style={isEmpty(value) ? { color: token.textSecondary } : toneStyle(col.tone)}
                      >
                        {isEmpty(value) ? '—' : value}
                      </Text>
                      {onEditCell && (
                        <IconAction
                          label={`Edit ${col.label}`}
                          onClick={() => onEditCell(rowIndex, col.key)}
                          className={classes.editButton}
                        >
                          <Edit05 size={13} color={token.textSecondary} />
                        </IconAction>
                      )}
                    </Group>
                  </MantineTable.Td>
                )
              })}
            </MantineTable.Tr>
          ))}
        </MantineTable.Tbody>
        </MantineTable>
      </MantineTable.ScrollContainer>

      {/* Footer / pagination — padded to match the heading and cell text. */}
      {(rowRangeLabel || onPrevious || onNext) && (
        <Group justify="space-between" align="center" wrap="nowrap" mt="md" px="lg">
          <Text fz="sm" c={token.textSecondary}>
            {rowRangeLabel}
          </Text>
          <Group gap={8} wrap="nowrap">
            {onPrevious && (
              <Button variant="default" size="sm" onClick={onPrevious}>
                Previous
              </Button>
            )}
            {onNext && (
              <Button
                variant="default"
                size="sm"
                styles={{ root: { borderColor: token.text }, label: { color: token.text } }}
                onClick={onNext}
              >
                Next
              </Button>
            )}
          </Group>
        </Group>
      )}
    </Box>
  )
}
