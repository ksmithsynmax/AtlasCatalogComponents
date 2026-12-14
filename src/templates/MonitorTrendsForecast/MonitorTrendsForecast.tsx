import { Box, SimpleGrid, Stack, Text } from '@mantine/core'
import { useBrand } from '../../ThemeProvider'
import { Header } from '../../components/Header'
import { KpiGroup } from '../../components/Kpi'
import { Section } from '../../components/Section'
import { SideNavReport } from '../../components/SideNav'
import { Table, type TableColumn, type TableRow } from '../../components/Table'
import { BarChart } from '../../charts/BarChart'
import { TimeSeriesChart } from '../../charts/TimeSeriesChart'
import { token } from '../../theme'

const noop = () => {}

const DETAIL_COLUMNS: TableColumn[] = [
  { key: 'period', label: 'Period' },
  { key: 'metric', label: 'Metric' },
  { key: 'baseline', label: 'Baseline' },
  { key: 'change', label: 'Change' },
  { key: 'details', label: 'Details' },
]

/** One headline number in the "What changed" KPI group. */
export interface TrendsKpi {
  label: string
  value: string
}

/**
 * A detail-table row's editable (text) cells. The `details` column is a rendered
 * "View details" link injected by the component, so it stays out of the data.
 */
export interface TrendsDetailRow {
  period: string
  metric: string
  baseline: string
  change: string
}

/** "View details" cell — a token-colored link affordance. */
function ViewDetails() {
  return (
    <Text fz="sm" c={token.primary} style={{ cursor: 'pointer' }}>
      View details
    </Text>
  )
}

/**
 * Default content for every editable field. Exported so the Storybook Controls
 * panel can pre-fill its inputs from the same source of truth the component uses.
 */
export const monitorTrendsForecastDefaults = {
  category: 'Atlas · Monitor trends and forecast',
  title: 'Monitor trends and forecast',
  publishedLabel: 'Updated [date]',
  description:
    'Bottom line up front. Name a region, a metric, or a forecast horizon in chat and Atlas replaces this with what changed, why it matters, and the next step.',
  changedTitle: 'What changed',
  changedSubtitle: 'Implications and why it matters',
  kpis: [
    { label: 'Headline metric', value: '—' },
    { label: 'Period change', value: '—' },
    { label: 'Comparison', value: '—' },
  ] as TrendsKpi[],
  detailRows: [4, 3, 2, 1].map((n) => ({
    period: `Period ${n}`,
    metric: '—',
    baseline: '—',
    change: '—',
  })) as TrendsDetailRow[],
} satisfies Required<Omit<MonitorTrendsForecastProps, 'editable'>>

export interface MonitorTrendsForecastProps {
  /**
   * Show the editing affordances — the Header's pencils / branding / background
   * menu and the Section / Table pencils. Defaults to `false` (a clean read view).
   */
  editable?: boolean
  /** Header eyebrow / category line. */
  category?: string
  /** Header title. */
  title?: string
  /** Header metadata line, e.g. the updated date. */
  publishedLabel?: string
  /** Header lead paragraph. */
  description?: string
  /** "What changed" section title. */
  changedTitle?: string
  /** "What changed" section subtitle. */
  changedSubtitle?: string
  /** Headline numbers above the charts. */
  kpis?: TrendsKpi[]
  /** Detail-table rows (text cells; the "View details" link is added per row). */
  detailRows?: TrendsDetailRow[]
}

/**
 * Monitor Trends and Forecast — an Atlas analysis template. The {@link Header}
 * up top, then a "What changed" {@link Section} holding the headline
 * {@link KpiGroup}, two charts side by side (a {@link TimeSeriesChart} and a
 * {@link BarChart} vs baseline), and a "Detail table" ({@link Table}) of per-
 * period figures. Built only from catalog components and driven by our tokens,
 * so toggling Brand / color scheme restyles the whole template at once.
 *
 * NOTE: the region / time-range / baseline dropdown filter row from the design
 * is intentionally left out until a dedicated filter component exists.
 */
export function MonitorTrendsForecast({
  editable = false,
  category = monitorTrendsForecastDefaults.category,
  title = monitorTrendsForecastDefaults.title,
  publishedLabel = monitorTrendsForecastDefaults.publishedLabel,
  description = monitorTrendsForecastDefaults.description,
  changedTitle = monitorTrendsForecastDefaults.changedTitle,
  changedSubtitle = monitorTrendsForecastDefaults.changedSubtitle,
  kpis = monitorTrendsForecastDefaults.kpis,
  detailRows = monitorTrendsForecastDefaults.detailRows,
}: MonitorTrendsForecastProps) {
  const { brand } = useBrand()
  const isEditorial = brand === 'editorial'
  // Atlas spaces components 8px apart; Editorial keeps its roomier rhythm.
  const componentGap = brand === 'atlas' ? 8 : 'md'
  // The "View details" link is a rendered affordance, so inject it per row
  // rather than carrying JSX in the editable (text-only) row data.
  const rows: TableRow[] = detailRows.map((row) => ({ ...row, details: <ViewDetails /> }))
  // Sections / tables show their pencils only when edit handlers are supplied.
  const sectionEdit = editable
    ? { onEditTitle: noop, onEditSubtitle: noop, onOpenMenu: noop }
    : {}
  const tableEdit = editable
    ? {
        onEditTitle: noop,
        onOpenMenu: noop,
        onAddRow: noop,
        onAddColumn: noop,
        onEditColumn: noop,
        onDeleteColumn: noop,
        onDeleteRow: noop,
      }
    : {}

  // Content pieces, shared by both layouts so nothing is duplicated.
  const kpiGroup = <KpiGroup items={kpis} onEditItem={editable ? noop : undefined} />
  const charts = (
    <SimpleGrid cols={{ base: 1, md: 2 }} spacing={componentGap}>
      <TimeSeriesChart title="Chart" height={300} editable={editable} />
      <BarChart title="Metric vs baseline" height={300} editable={editable} />
    </SimpleGrid>
  )
  const detailTable = (
    <Table title="Detail table" columns={DETAIL_COLUMNS} rows={rows} {...tableEdit} />
  )

  // Editorial splits "What changed" into three paged sections (headline numbers,
  // the charts, then the detail table); Atlas keeps them in one section.
  const pages = [
    {
      id: 'mtf-overview',
      label: 'Overview',
      content: (
        <Section title={changedTitle} subtitle={changedSubtitle} {...sectionEdit}>
          {kpiGroup}
        </Section>
      ),
    },
    {
      id: 'mtf-trends',
      label: 'Trends',
      content: (
        <Section title="Trends" subtitle="How the metric moved over the period" {...sectionEdit}>
          {charts}
        </Section>
      ),
    },
    {
      id: 'mtf-detail',
      label: 'Detail',
      // Wrapped in a title-less Section so the table gets the same horizontal
      // inset as the sibling pages (it carries its own "Detail table" header).
      content: <Section>{detailTable}</Section>,
    },
  ]

  const header = (
    <Header
      editable={editable}
      showPages
      navPages={pages.map((p) => ({ id: p.id, label: p.label }))}
      onAddPage={noop}
      category={category}
      title={title}
      publishedLabel={publishedLabel}
      description={description}
      onEditCategory={noop}
      onEditTitle={noop}
      onEditDescription={noop}
    />
  )

  // Atlas: the header above one "What changed" section (KPIs + charts + table).
  if (!isEditorial) {
    return (
      <Box bg={token.background} p="md" style={{ minHeight: '100%' }}>
        <Stack gap={componentGap}>
          {header}
          <Section title={changedTitle} subtitle={changedSubtitle} {...sectionEdit}>
            <Stack gap={componentGap}>
              {/* The region / time-range / baseline filter row goes here once the
                  filter component exists. */}
              {kpiGroup}
              {charts}
              {detailTable}
            </Stack>
          </Section>
        </Stack>
      </Box>
    )
  }

  // Editorial: a full-bleed report with the rail pinned flush to the left edge.
  return (
    <Box bg={token.background} style={{ minHeight: '100%' }}>
      <SideNavReport pages={pages} header={header} editable={editable} onEditPageLabel={editable ? noop : undefined} />
    </Box>
  )
}
