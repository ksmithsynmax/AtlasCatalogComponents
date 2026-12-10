import { Box, SimpleGrid, Stack, Text } from '@mantine/core'
import { useBrand } from '../../ThemeProvider'
import { Header } from '../../components/Header'
import { KpiGroup } from '../../components/Kpi'
import { Section } from '../../components/Section'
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

const DETAIL_ROWS: TableRow[] = [4, 3, 2, 1].map((n) => ({
  period: `Period ${n}`,
  metric: '—',
  baseline: '—',
  change: '—',
  details: <ViewDetails />,
}))

/** "View details" cell — a token-colored link affordance. */
function ViewDetails() {
  return (
    <Text fz="sm" c={token.primary} style={{ cursor: 'pointer' }}>
      View details
    </Text>
  )
}

export interface MonitorTrendsForecastProps {
  /**
   * Show the editing affordances — the Header's pencils / branding / background
   * menu and the Section / Table pencils. Defaults to `false` (a clean read view).
   */
  editable?: boolean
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
export function MonitorTrendsForecast({ editable = false }: MonitorTrendsForecastProps) {
  const { brand } = useBrand()
  // Atlas spaces components 8px apart; Editorial keeps its roomier rhythm.
  const componentGap = brand === 'atlas' ? 8 : 'md'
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

  return (
    <Box bg={token.background} p="md" style={{ minHeight: '100%' }}>
      <Stack gap={componentGap}>
        <Header
          editable={editable}
          category="Atlas · Monitor trends and forecast"
          title="Monitor trends and forecast"
          publishedLabel="Updated [date]"
          description="Bottom line up front. Name a region, a metric, or a forecast horizon in chat and Atlas replaces this with what changed, why it matters, and the next step."
          onEditCategory={noop}
          onEditTitle={noop}
          onEditDescription={noop}
        />

        <Section
          title="What changed"
          subtitle="Implications and why it matters"
          {...sectionEdit}
        >
          <Stack gap={componentGap}>
            {/* The region / time-range / baseline filter row goes here once the
                filter component exists. */}
            <KpiGroup
              items={[
                { label: 'Headline metric', value: '—' },
                { label: 'Period change', value: '—' },
                { label: 'Comparison', value: '—' },
              ]}
            />
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing={componentGap}>
              <TimeSeriesChart title="Chart" height={300} editable={editable} />
              <BarChart title="Metric vs baseline" height={300} editable={editable} />
            </SimpleGrid>
            <Table
              title="Detail table"
              columns={DETAIL_COLUMNS}
              rows={DETAIL_ROWS}
              {...tableEdit}
            />
          </Stack>
        </Section>
      </Stack>
    </Box>
  )
}
