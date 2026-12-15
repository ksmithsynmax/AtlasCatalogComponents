import { Box, Stack } from '@mantine/core'
import { useBrand } from '../../ThemeProvider'
import { Header } from '../../components/Header'
import { Playback, type PlaybackProps } from '../../components/Playback'
import { Section } from '../../components/Section'
import { SideNavReport } from '../../components/SideNav'
import { token } from '../../theme'

const noop = () => {}

/**
 * Default content for every editable field. Exported so the Storybook Controls
 * panel can pre-fill its inputs from the same source of truth the component uses.
 */
export const vesselOfInterestDefaults = {
  category: 'Atlas · Vessel of interest',
  title: 'Untitled vessel',
  description:
    "Bottom line up front. Name a vessel or drop a track in chat and Atlas replaces this with where it's been, where it went dark, and why it matters.",
  overviewTitle: 'Vessel overview',
  overviewSubtitle: "The vessel's path, detections and deception.",
  playbackTitle: 'Untitled vessel',
  playbackSubtitle: 'Load a track to replay its path',
} satisfies Required<Omit<VesselOfInterestProps, 'editable' | 'playback'>>

export interface VesselOfInterestProps {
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
  /** "Vessel overview" section title. */
  overviewTitle?: string
  /** "Vessel overview" section subtitle. */
  overviewSubtitle?: string
  /** Title shown inside the Playback canvas. */
  playbackTitle?: string
  /** Subtitle shown inside the Playback canvas. */
  playbackSubtitle?: string
  /**
   * Extra {@link Playback} props spread onto the canvas — e.g. a real `track`,
   * `stops`, `describe`, and export config to replay an actual vessel. Omit for
   * the empty starter canvas. Anything set here overrides the base props above.
   */
  playback?: Partial<PlaybackProps>
}

/**
 * Vessel of Interest — the second Atlas template. Like {@link AreaOfInterest} it
 * opens with the {@link Header} up top, then a {@link Section} ("Vessel
 * overview") wrapping the {@link Playback} component as the starting canvas: an
 * empty track ready to replay a vessel's path once one is loaded. Built only
 * from catalog components and driven by our tokens, so toggling Brand / color
 * scheme restyles the whole template at once.
 */
export function VesselOfInterest({
  editable = false,
  category = vesselOfInterestDefaults.category,
  title = vesselOfInterestDefaults.title,
  description = vesselOfInterestDefaults.description,
  overviewTitle = vesselOfInterestDefaults.overviewTitle,
  overviewSubtitle = vesselOfInterestDefaults.overviewSubtitle,
  playbackTitle = vesselOfInterestDefaults.playbackTitle,
  playbackSubtitle = vesselOfInterestDefaults.playbackSubtitle,
  playback,
}: VesselOfInterestProps) {
  const { brand } = useBrand()
  const isEditorial = brand === 'editorial'
  // Atlas spaces components 8px apart; Editorial keeps its roomier rhythm.
  const componentGap = brand === 'atlas' ? 8 : 'md'
  // Section shows its pencils only when edit handlers are supplied.
  const sectionEdit = editable
    ? { onEditTitle: noop, onEditSubtitle: noop, onOpenMenu: noop }
    : {}

  // The one content section, shared by both layouts.
  const overviewSection = (
    <Section title={overviewTitle} subtitle={overviewSubtitle} {...sectionEdit}>
      <Playback
        title={playbackTitle}
        subtitle={playbackSubtitle}
        subjectLabel="vessel"
        stopLabel="detection"
        height={560}
        {...playback}
      />
    </Section>
  )

  const header = (
    <Header
      editable={editable}
      showPages
      onAddPage={noop}
      category={category}
      title={title}
      description={description}
      onEditCategory={noop}
      onEditTitle={noop}
      onEditDescription={noop}
    />
  )

  // Atlas: the header above the single overview section, padded.
  if (!isEditorial) {
    return (
      <Box bg={token.background} p="md" style={{ minHeight: '100%' }}>
        <Stack gap={componentGap}>
          {header}
          {overviewSection}
        </Stack>
      </Box>
    )
  }

  // Editorial: a single-page report with the rail pinned flush to the left edge.
  return (
    <Box bg={token.background} style={{ minHeight: '100%' }}>
      <SideNavReport
        pages={[{ id: 'voi-overview', label: 'Overview', content: overviewSection }]}
        header={header}
        editable={editable}
        onEditPageLabel={editable ? noop : undefined}
      />
    </Box>
  )
}
