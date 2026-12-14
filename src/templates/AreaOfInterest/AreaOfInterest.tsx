import { Box, Stack } from '@mantine/core'
import { useBrand } from '../../ThemeProvider'
import { Header } from '../../components/Header'
import { KpiGroup } from '../../components/Kpi'
import { Section } from '../../components/Section'
import { SideNavReport } from '../../components/SideNav'
import { AtlasMap, combineMapKits } from '../../components/Map'
import { MapIcon } from '../../components/Map/icons'
import { token } from '../../theme'

/* The Atlas "Area of interest" map: Theia + Hyperion + Vulcan combined, so the
 * filter panel stacks Ship / Wellpad / Facility sections. Built once at module
 * load since the template always shows the same combined map. */
const combined = combineMapKits(['theia', 'hyperion', 'vulcan'])

const noop = () => {}

/** One headline number in the area-overview KPI group. */
export interface AreaKpi {
  label: string
  value: string
}

/**
 * Default content for every editable field. Exported so the Storybook Controls
 * panel can pre-fill its inputs from the same source of truth the component uses.
 */
export const areaOfInterestDefaults = {
  category: 'Atlas · Area of interest',
  title: 'Untitled area',
  description:
    "Bottom line up front. Name a strait, port, basin or corridor in chat and Atlas replaces this with what's happening there and why it matters.",
  overviewTitle: 'Area overview',
  overviewSubtitle: 'Headline numbers and the area map.',
  kpis: [
    { label: 'Vessels in area', value: '—' },
    { label: 'Wells in area', value: '—' },
    { label: 'Facilities in area', value: '—' },
    { label: 'Notable events', value: '—' },
  ] as AreaKpi[],
} satisfies Required<Omit<AreaOfInterestProps, 'editable'>>

export interface AreaOfInterestProps {
  /**
   * Show the editing affordances — the Header's pencils / branding / background
   * menu and the Section's title / subtitle pencils. Defaults to `false` (a
   * clean read view).
   */
  editable?: boolean
  /** Header eyebrow / category line. */
  category?: string
  /** Header title. */
  title?: string
  /** Header lead paragraph. */
  description?: string
  /** "Area overview" section title. */
  overviewTitle?: string
  /** "Area overview" section subtitle. */
  overviewSubtitle?: string
  /** Headline numbers shown above the map. */
  kpis?: AreaKpi[]
}

/**
 * Area of Interest — the first Atlas template. It composes the catalog
 * components into a starting page: the {@link Header} up top, then a
 * {@link Section} ("Area overview") holding a {@link KpiGroup} with the area's
 * headline numbers and, below it, the area {@link AtlasMap}. Everything is
 * driven by our tokens, so toggling Brand / color scheme restyles the whole
 * template at once.
 */
export function AreaOfInterest({
  editable = false,
  category = areaOfInterestDefaults.category,
  title = areaOfInterestDefaults.title,
  description = areaOfInterestDefaults.description,
  overviewTitle = areaOfInterestDefaults.overviewTitle,
  overviewSubtitle = areaOfInterestDefaults.overviewSubtitle,
  kpis = areaOfInterestDefaults.kpis,
}: AreaOfInterestProps) {
  const { brand } = useBrand()
  const isEditorial = brand === 'editorial'
  // Atlas spaces components 8px apart; Editorial keeps its roomier rhythm.
  const componentGap = brand === 'atlas' ? 8 : 'md'
  // Section shows its pencils only when edit handlers are supplied.
  const sectionEdit = editable
    ? { onEditTitle: noop, onEditSubtitle: noop, onOpenMenu: noop }
    : {}

  // Content pieces, shared by both layouts so nothing is duplicated.
  const kpiGroup = <KpiGroup items={kpis} onEditItem={editable ? noop : undefined} />
  const areaMap = (
    <AtlasMap
      kinds={combined.kinds}
      features={combined.features}
      filters={{ ...combined.filters!, icon: MapIcon }}
      layers={combined.layers}
      initialViewState={{ longitude: 18, latitude: 28, zoom: 2.2 }}
      drawAreas
      dockPanel
      height={380}
    />
  )

  // Editorial splits the overview into two paged sections (headline numbers, then
  // the map); Atlas keeps them together in one section.
  const pages = [
    {
      id: 'aoi-overview',
      label: 'Overview',
      content: (
        <Section title={overviewTitle} subtitle={overviewSubtitle} {...sectionEdit}>
          {kpiGroup}
        </Section>
      ),
    },
    {
      id: 'aoi-map',
      label: 'Map',
      content: (
        <Section title="Area map" subtitle="Vessels, wells and facilities in view" {...sectionEdit}>
          {areaMap}
        </Section>
      ),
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
      description={description}
      onEditCategory={noop}
      onEditTitle={noop}
      onEditDescription={noop}
    />
  )

  // Atlas: the header above one "Area overview" section (KPIs + map), padded.
  if (!isEditorial) {
    return (
      <Box bg={token.background} p="md" style={{ minHeight: '100%' }}>
        <Stack gap={componentGap}>
          {header}
          <Section title={overviewTitle} subtitle={overviewSubtitle} {...sectionEdit}>
            <Stack gap={componentGap}>
              {kpiGroup}
              {areaMap}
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
