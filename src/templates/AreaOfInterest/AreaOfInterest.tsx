import { Box, Stack, Text } from '@mantine/core'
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

/** SYNMAX Intelligence lockup used in the template header. */
const Logo = (
  <Stack gap={1}>
    <Text fw={700} fz="lg" lh={1} c={token.text} style={{ letterSpacing: '0.04em' }}>
      SYNMAX
    </Text>
    <Text fz={9} lh={1} c={token.textSecondary} style={{ letterSpacing: '0.34em' }}>
      INTELLIGENCE
    </Text>
  </Stack>
)

/**
 * Area of Interest — the first Atlas template. It composes the catalog
 * components into a starting page: the {@link Header} up top, then a
 * {@link Section} ("Area overview") holding a {@link KpiGroup} with the area's
 * headline numbers and, below it, the area {@link AtlasMap}. Everything is
 * driven by our tokens, so toggling Brand / color scheme restyles the whole
 * template at once.
 */
export function AreaOfInterest() {
  const { brand } = useBrand()
  // Atlas spaces components 8px apart; Editorial keeps its roomier rhythm.
  const componentGap = brand === 'atlas' ? 8 : 'md'
  return (
    <Box bg={token.background} p="md" style={{ minHeight: '100%' }}>
      <Stack gap={componentGap}>
        <Header
          logo={Logo}
          category="Atlas · Area of interest"
          title="Untitled area"
          description="Bottom line up front. Name a strait, port, basin or corridor in chat and Atlas replaces this with what's happening there and why it matters."
          onEditCategory={noop}
          onEditTitle={noop}
          onEditDescription={noop}
          onAddPage={noop}
          onOpenMenu={noop}
          onOpenBrandMenu={noop}
          onToggleCollapse={noop}
        />

        <Section
          title="Area overview"
          subtitle="Headline numbers and the area map."
          onEditTitle={noop}
          onEditSubtitle={noop}
          onOpenMenu={noop}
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
