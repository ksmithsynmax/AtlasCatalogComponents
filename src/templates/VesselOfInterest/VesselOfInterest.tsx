import { Box, Stack } from '@mantine/core'
import { useBrand } from '../../ThemeProvider'
import { Header } from '../../components/Header'
import { Playback } from '../../components/Playback'
import { Section } from '../../components/Section'
import { token } from '../../theme'

const noop = () => {}

export interface VesselOfInterestProps {
  /**
   * Show the editing affordances — the Header's pencils / branding / background
   * menu and the Section's title / subtitle pencils. Defaults to `false` (a
   * clean read view).
   */
  editable?: boolean
}

/**
 * Vessel of Interest — the second Atlas template. Like {@link AreaOfInterest} it
 * opens with the {@link Header} up top, then a {@link Section} ("Vessel
 * overview") wrapping the {@link Playback} component as the starting canvas: an
 * empty track ready to replay a vessel's path once one is loaded. Built only
 * from catalog components and driven by our tokens, so toggling Brand / color
 * scheme restyles the whole template at once.
 */
export function VesselOfInterest({ editable = false }: VesselOfInterestProps) {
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
          category="Atlas · Vessel of interest"
          title="Untitled vessel"
          description="Bottom line up front. Name a vessel or drop a track in chat and Atlas replaces this with where it's been, where it went dark, and why it matters."
          onEditCategory={noop}
          onEditTitle={noop}
          onEditDescription={noop}
        />

        <Section
          title="Vessel overview"
          subtitle="The vessel's path, detections and deception."
          {...sectionEdit}
        >
          <Playback
            title="Untitled vessel"
            subtitle="Load a track to replay its path"
            subjectLabel="vessel"
            stopLabel="detection"
            height={560}
          />
        </Section>
      </Stack>
    </Box>
  )
}
