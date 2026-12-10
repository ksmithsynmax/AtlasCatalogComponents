import { Box, Stack } from '@mantine/core'
import { useBrand } from '../../ThemeProvider'
import { Header } from '../../components/Header'
import { KpiGroup } from '../../components/Kpi'
import { Section } from '../../components/Section'
import { AtlasMap, combineMapKits } from '../../components/Map'
import { MapIcon } from '../../components/Map/icons'
import { token } from '../../theme'

/* The Atlas "Area of interest" map: Theia + Hyperion + Vulcan combined, so the
 * filter panel stacks Ship / Wellpad / Facility sections. Built once at module
 * load since the template always shows the same combined map. */
const combined = combineMapKits(['theia', 'hyperion', 'vulcan'])

const noop = () => {}

export interface AreaOfInterestProps {
  /**
   * Show the editing affordances — the Header's pencils / branding / background
   * menu and the Section's title / subtitle pencils. Defaults to `false` (a
   * clean read view).
   */
  editable?: boolean
}

/**
 * Area of Interest — the first Atlas template. It composes the catalog
 * components into a starting page: the {@link Header} up top, then a
 * {@link Section} ("Area overview") holding a {@link KpiGroup} with the area's
 * headline numbers and, below it, the area {@link AtlasMap}. Everything is
 * driven by our tokens, so toggling Brand / color scheme restyles the whole
 * template at once.
 */
export function AreaOfInterest({ editable = false }: AreaOfInterestProps) {
  const { brand } = useBrand()
  // Atlas spaces components 8px apart; Editorial keeps its roomier rhythm.
  const componentGap = brand === 'atlas' ? 8 : 'md'
  // Section shows its pencils only when edit handlers are supplied.
  const sectionEdit = editable
    ? { onEditTitle: noop, onEditSubtitle: noop, onOpenMenu: noop }
    : {}
  return (
    <Box bg={token.background} p="md" style={{ minHeight: '100%' }}>
      <Stack gap={componentGap}>
        <Header
          editable={editable}
          category="Atlas · Area of interest"
          title="Untitled area"
          description="Bottom line up front. Name a strait, port, basin or corridor in chat and Atlas replaces this with what's happening there and why it matters."
          onEditCategory={noop}
          onEditTitle={noop}
          onEditDescription={noop}
        />

        <Section
          title="Area overview"
          subtitle="Headline numbers and the area map."
          {...sectionEdit}
        >
          <Stack gap={componentGap}>
            <KpiGroup
              items={[
                { label: 'Vessels in area', value: '—' },
                { label: 'Wells in area', value: '—' },
                { label: 'Facilities in area', value: '—' },
                { label: 'Notable events', value: '—' },
              ]}
            />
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
          </Stack>
        </Section>
      </Stack>
    </Box>
  )
}
