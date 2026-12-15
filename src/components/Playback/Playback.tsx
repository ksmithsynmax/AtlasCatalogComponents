import '../Map/lib/maplibre'
import { FlyToInterpolator, MapView, type MapViewState as DeckViewState } from '@deck.gl/core'
import DeckGL from '@deck.gl/react'
import { ActionIcon, Box, Select, Slider, Tooltip, UnstyledButton, useComputedColorScheme } from '@mantine/core'
import { Button } from '../Button'
import { useClipboard, useElementSize } from '@mantine/hooks'
import { Check, FastBackward, Link01, Play, SkipBack, SkipForward, XClose } from '@untitledui/icons'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Map } from 'react-map-gl/maplibre'
import { brandAtlasPalette } from '../Map/_mapTheme'
import { token } from '../../theme'
import { useBrand } from '../../ThemeProvider'
import { IconButton } from '../Map/ui'
import type { MapViewState } from '../Map/types'
import { courseAt, formatUtc, inGap, nearestLon, positionAt, trackRuns, type RunKind } from './lib/track'
import { playbackCss } from './lib/color'
import { BASEMAP, fitTrack, MARKER_ICONS, playbackLayers, STOP_MARKER_WINDOW_MS } from './lib/layers'
import { PlaybackStory } from './PlaybackStory'
import classes from './Playback.module.css'
import type {
  PlaybackBadge,
  PlaybackColor,
  PlaybackChapter,
  PlaybackFrame,
  PlaybackMarker,
  PlaybackMoment,
  PlaybackStat,
  PlaybackStop,
  PlaybackTag,
  TrackGap,
  TrackPoint,
} from './lib/types'
import type { ActivityReportConfig } from './export/report/activityReport'
import { ActivityReportDialog } from './export/report/ActivityReportDialog'
import { usePlaybackClock } from './lib/usePlaybackClock'
import type { VideoBranding } from './export/video/overlays'
import { VideoExportDialog } from './export/video/VideoExportDialog'

const SPEEDS = [0.5, 1, 2, 4].map((days) => ({ value: String(days), label: `${days} d/s` }))
const SLIDER_STEPS = 1000
const FOLLOW_ZOOM = 4
const FOLLOW_EASE = 0.08
/** Idle (not following): a quiet neutral treatment. Following switches it back to the filled primary accent so the active state reads as "on". Mantine reads these as its button CSS vars. */
const IDLE_FOLLOW_STYLE = {
  '--button-bg': 'color-mix(in srgb, var(--color-text) 25%, var(--color-card))',
  '--button-hover': 'color-mix(in srgb, var(--color-text) 30%, var(--color-card))',
  '--button-color': 'var(--color-text)',
  '--button-bd': '1px solid var(--color-text)',
} as React.CSSProperties

/** Below this width the story panel moves under the map. */
const NARROW_WIDTH = 760
/** Stacked under the map, the map gets a fixed, mobile-friendly height and the story
    flows below it (the page scrolls) instead of being crammed into a short fixed slot. */
const NARROW_STAGE_HEIGHT = 'clamp(240px, 45vh, 420px)'

/** A shared time this close to a stop opens on the stop. Links round to the minute. */
const SHARE_MATCH_MS = 60e3

/** Shared so the memoized video and report data keep their identity between renders. */
const NO_GAPS: TrackGap[] = []

/** Zoom a picked stop flies to, unless already closer. */
const STOP_ZOOM = 3

export interface PlaybackProps {
  /** Sorted by time, with unwrapped longitudes. Omit or pass `[]` for the empty starter. */
  track?: TrackPoint[]
  gaps?: TrackGap[]
  /** Sorted by time. */
  stops?: PlaybackStop[]
  /** Story chapters, sorted by start. The timeline lists stops flat when omitted. */
  chapters?: PlaybackChapter[]
  markers?: PlaybackMarker[]
  /** Card, labels and status for the current moment. Required once a track is loaded. */
  describe?: (moment: PlaybackMoment) => PlaybackFrame
  /** Fits the whole track when omitted. */
  initialViewState?: MapViewState
  /** Story panel heading, e.g. the vessel name. */
  title?: string
  subtitle?: string
  badge?: PlaybackBadge
  /** Marks the current stop: its map halo and its timeline card. Usually the domain accent. */
  accent?: PlaybackColor
  /** Headline numbers; feeds the video export. */
  stats?: PlaybackStat[]
  tags?: PlaybackTag[]
  /** What a stop is called in the controls, e.g. "detection". */
  stopLabel?: string
  /** What the follow button tracks, e.g. "vessel" for "Follow vessel". */
  subjectLabel?: string
  /** Line color per run kind, e.g. a product's AIS color for genuine runs. */
  runColors?: Partial<Record<RunKind, PlaybackColor>>
  /**
   * Total height: px, or any CSS length, e.g. `"100%"` to fill a cell. The map and
   * story panel take what's left. Width fills the parent.
   */
  height?: number | string
  /**
   * URL search param that holds a shared moment, e.g. "at" for `?at=2026-02-09T16:42Z`.
   * When set, the playback opens at that moment and shows a copy-link button.
   */
  shareParam?: string
  /** Turns on video export, with the brand shown on its title and end cards. */
  videoBranding?: VideoBranding
  /** Turns on the one-page activity report (preview, then PNG or PDF). */
  report?: ActivityReportConfig
  /** Skeleton the story and wash the map while data is loading. */
  loading?: boolean
}

/**
 * Replays a track in sped-up time on the shared deck.gl basemap. The played path draws
 * over a faded full track, markers light up as they're reached, and playback pauses on each stop.
 */
export function Playback(props: PlaybackProps) {
  if (props.loading || !props.track?.length || !props.describe) {
    return (
      <EmptyPlayback
        title={props.title}
        subtitle={props.subtitle}
        height={props.height}
        stopLabel={props.stopLabel}
        subjectLabel={props.subjectLabel}
        accent={props.accent}
        loading={props.loading}
      />
    )
  }
  return (
    <LoadedPlayback
      {...props}
      track={props.track}
      stops={props.stops ?? []}
      markers={props.markers ?? []}
      describe={props.describe}
    />
  )
}

function LoadedPlayback({
  track,
  gaps = NO_GAPS,
  stops,
  chapters,
  markers,
  describe,
  initialViewState,
  title,
  subtitle,
  badge,
  accent = 'text',
  stats,
  tags,
  stopLabel = 'stop',
  subjectLabel = 'track',
  runColors,
  height = 600,
  shareParam,
  videoBranding,
  report,
}: PlaybackProps & {
  track: TrackPoint[]
  stops: PlaybackStop[]
  markers: PlaybackMarker[]
  describe: (moment: PlaybackMoment) => PlaybackFrame
}) {
  const { brand } = useBrand()
  const scheme = useComputedColorScheme('dark')
  const palette = useMemo(() => brandAtlasPalette(brand, scheme), [brand, scheme])
  const start = track[0].t
  const end = track[track.length - 1].t
  const clock = usePlaybackClock({ start, end, stops })
  const [active, setActive] = useState(false)
  const [follow, setFollow] = useState(false)
  const [videoOpen, setVideoOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const videoPlayback = useMemo(
    () => ({ track, gaps, stops, chapters, markers, describe, runColors, accent, title, subtitle, badge, stats }),
    [track, gaps, stops, chapters, markers, describe, runColors, accent, title, subtitle, badge, stats],
  )
  const reportPlayback = useMemo(
    () => ({ track, gaps, stops, markers, runColors, accent, badge }),
    [track, gaps, stops, markers, runColors, accent, badge],
  )
  const [viewState, setViewState] = useState<DeckViewState>(initialViewState ?? { longitude: 0, latitude: 20, zoom: 1 })
  const [minZoom, setMinZoom] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const fitted = useRef(initialViewState !== undefined)
  const interacting = useRef(false)
  const flyingUntil = useRef(0)
  const views = useMemo(() => new MapView({ repeat: true }), [])
  const { ref: rootRef, width: rootWidth } = useElementSize()
  const narrow = rootWidth > 0 && rootWidth < NARROW_WIDTH

  const position = positionAt(track, clock.t)
  const moment: PlaybackMoment = {
    t: clock.t,
    lon: position.lon,
    lat: position.lat,
    spoofed: track[Math.min(position.index + 1, track.length - 1)].spoofed,
    inGap: inGap(gaps, clock.t),
  }
  const frame = active ? describe(moment) : null
  const stop = clock.activeStop === null ? null : stops[clock.activeStop]

  const fullRuns = useMemo(() => trackRuns(track, gaps), [track, gaps])
  const playedRuns = active ? trackRuns(track, gaps, position) : []
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [hoveredCard, setHoveredCard] = useState<number | null>(null)
  /** The stop a marker belongs to: the nearest one in time, if it's within the stop window. */
  const stopOf = (marker: PlaybackMarker | undefined) => {
    if (!marker) return null
    let best: number | null = null
    stops.forEach((item, index) => {
      const gap = Math.abs(item.t - marker.t)
      if (gap <= STOP_MARKER_WINDOW_MS && (best === null || gap < Math.abs(stops[best].t - marker.t))) best = index
    })
    return best
  }
  const hoveredMapStop = hoveredId ? stopOf(markers.find((marker) => marker.id === hoveredId)) : null
  const heading = courseAt(track, position.index)

  useEffect(() => {
    if (!follow || !clock.playing || stop || interacting.current || performance.now() < flyingUntil.current) return
    setViewState((view) => {
      const lon = nearestLon(position.lon, view.longitude)
      return {
        ...view,
        longitude: view.longitude + (lon - view.longitude) * FOLLOW_EASE,
        latitude: view.latitude + (position.lat - view.latitude) * FOLLOW_EASE,
      }
    })
  }, [follow, clock.playing, clock.t, stop, position.lon, position.lat])

  // Zooming out stops where one world fills the width, so the track never shows twice.
  useEffect(() => {
    const element = stage.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height: stageHeight } = entry.contentRect
      if (width === 0) return
      const floor = Math.log2(width / 512)
      setMinZoom(floor)
      if (!fitted.current) {
        fitted.current = true
        setViewState(fitTrack(track, width, stageHeight, floor))
      } else setViewState((view) => (view.zoom < floor ? { ...view, zoom: floor } : view))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [track])

  const activate = () => setActive(true)
  const clipboard = useClipboard({ timeout: 1500 })

  // Opens at a shared moment: on its stop if there's one there, otherwise at that time.
  useEffect(() => {
    if (!shareParam) return
    const shared = Date.parse(new URLSearchParams(window.location.search).get(shareParam) ?? '')
    if (!Number.isFinite(shared) || shared < start || shared > end) return
    const index = stops.findIndex((item) => Math.abs(item.t - shared) < SHARE_MATCH_MS)
    const where = index >= 0 ? stops[index] : positionAt(track, shared)
    fitted.current = true
    setActive(true)
    if (index >= 0) clock.goTo(index)
    else clock.seek(shared)
    setViewState((view) => ({ ...view, longitude: where.lon, latitude: where.lat, zoom: STOP_ZOOM }))
    // Only on mount: later changes to the URL come from this component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const copyMomentLink = () => {
    if (!shareParam) return
    const url = new URL(window.location.href)
    url.searchParams.set(shareParam, new Date(clock.t).toISOString().slice(0, 16) + 'Z')
    clipboard.copy(url.toString())
  }

  const flyTo = (lon: number, lat: number, zoom: number) => {
    flyingUntil.current = performance.now() + 900
    setViewState((view) => ({
      ...view,
      longitude: nearestLon(lon, view.longitude),
      latitude: lat,
      zoom: Math.max(view.zoom, zoom),
      transitionDuration: 900,
      transitionInterpolator: new FlyToInterpolator(),
    }))
  }

  const selectStop = (index: number) => {
    activate()
    clock.goTo(index)
    flyTo(stops[index].lon, stops[index].lat, STOP_ZOOM)
  }

  const selectChapter = (index: number) => {
    if (!chapters) return
    activate()
    clock.seek(chapters[index].start)
    const where = positionAt(track, chapters[index].start)
    flyTo(where.lon, where.lat, STOP_ZOOM)
  }

  const passed = active ? stops.findLastIndex((item) => item.t <= clock.t) : -1
  const current = clock.activeStop ?? (passed < 0 ? null : passed)
  const currentChapter = chapters?.findLastIndex((chapter) => chapter.start <= clock.t) ?? -1
  const fraction = (time: number) => Math.min(1, Math.max(0, (time - start) / (end - start)))

  const toggleFollow = (on: boolean) => {
    setFollow(on)
    if (on && active) flyTo(position.lon, position.lat, FOLLOW_ZOOM)
  }

  const exit = () => {
    clock.reset()
    setActive(false)
    setFollow(false)
  }

  // Hovering a timeline card or the stop's icon on the map rings the same spot.
  const hovered = hoveredCard ?? hoveredMapStop
  const layers = playbackLayers({
    palette,
    accent,
    runColors,
    fullRuns,
    playedRuns,
    active,
    t: clock.t,
    position,
    heading,
    frame,
    stop,
    markers,
    hoveredStop: hovered !== null && hovered !== clock.activeStop ? stops[hovered] : null,
    hoveredId,
    pickable: true,
  })

  const status = !active
    ? `Press play to replay the path. Playback pauses at each ${stopLabel}.`
    : stop
      ? null
      : frame?.status

  const onKeyDown = (event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement
    if (target.closest('input, textarea, [role="slider"], [role="listbox"], [role="dialog"]')) return
    if (event.key === ' ' && !target.closest('button')) {
      event.preventDefault()
      activate()
      clock.toggle()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      activate()
      clock.next()
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      activate()
      clock.previous()
    }
  }

  return (
    <Box
      className={classes.frame}
      data-narrow={narrow || undefined}
      style={
        {
          '--playback-accent': playbackCss(accent),
          height: narrow ? undefined : height,
        } as React.CSSProperties
      }
    >
      {/* Focusable so the shortcuts work after clicking the map: Space plays or pauses, arrows step between stops. */}
      <Box
        ref={rootRef}
        className={classes.root}
        data-narrow={narrow || undefined}
        style={narrow ? ({ '--stage-height': NARROW_STAGE_HEIGHT } as React.CSSProperties) : undefined}
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <Box className={classes.stage}>
          <Box ref={stage} className={classes.map}>
            <DeckGL
              views={views}
              viewState={{ ...viewState, minZoom }}
              onViewStateChange={({ viewState: next }) => setViewState(next as DeckViewState)}
              onInteractionStateChange={(state) => {
                interacting.current = Boolean(state.isDragging || state.isPanning || state.isZooming)
                // Moving the map yourself hands the camera back to you, as in map apps.
                if (interacting.current) setFollow(false)
              }}
              controller
              layers={layers}
              onHover={({ object, layer }) => {
                const id =
                  layer?.id === MARKER_ICONS || layer?.id === 'markers' ? ((object as { id?: string } | undefined)?.id ?? null) : null
                if (id !== hoveredId) setHoveredId(id)
              }}
              onClick={({ object, layer }) => {
                if (layer?.id !== MARKER_ICONS && layer?.id !== 'markers') return
                const id = (object as { id?: string } | undefined)?.id
                const index = stopOf(markers.find((marker) => marker.id === id))
                if (index !== null) selectStop(index)
              }}
              getCursor={({ isHovering, isDragging }) => (isDragging ? 'grabbing' : isHovering ? 'pointer' : 'grab')}
              getTooltip={({ object }) =>
                object &&
                'tooltip' in object && {
                  text: (object as PlaybackMarker).tooltip,
                  style: {
                    padding: '4px 8px',
                    borderRadius: 'var(--atlas-radius)',
                    border: '1px solid var(--mantine-color-default-border)',
                    backgroundColor: 'var(--color-card)',
                    color: 'var(--color-text)',
                    fontSize: 'var(--mantine-font-size-xs)',
                    whiteSpace: 'pre-line',
                  },
                }
              }
            >
              <Map mapStyle={BASEMAP[scheme]} attributionControl={false} />
            </DeckGL>
            {active && (
              <Button
                size="xs"
                className={classes.follow}
                style={{
                  borderRadius: brand === 'editorial' ? '0' : 'var(--atlas-pill-radius)',
                  ...(follow ? {} : IDLE_FOLLOW_STYLE),
                }}
                aria-pressed={follow}
                onClick={() => toggleFollow(!follow)}
              >
                {follow ? `Following ${subjectLabel}` : `Follow ${subjectLabel}`}
              </Button>
            )}
          </Box>

          <Box className={classes.controls}>
            <Box component="p" className={classes.status}>
              {stop ? (
                <>
                  <b style={{ color: playbackCss(stop.color) }}>{stop.title}</b> · {stop.detail}
                </>
              ) : (
                status
              )}
            </Box>
            {chapters && chapters.length > 0 && (
              <Box className={classes.strip} aria-label="Chapters">
                {chapters.map((chapter, index) => {
                  const until = chapters[index + 1]?.start ?? end
                  return (
                    <Tooltip key={chapter.id} label={chapter.title} openDelay={150}>
                      <UnstyledButton
                        className={classes.segment}
                        data-active={(active && currentChapter === index) || undefined}
                        style={
                          {
                            left: `${fraction(chapter.start) * 100}%`,
                            // Subtract a few px so adjacent pills have a real gap
                            // between them and every end stays cleanly rounded.
                            width: `calc(${(fraction(until) - fraction(chapter.start)) * 100}% - 3px)`,
                            '--segment-color': playbackCss(chapter.color),
                          } as React.CSSProperties
                        }
                        aria-label={`Go to chapter: ${chapter.title}`}
                        onClick={() => selectChapter(index)}
                      />
                    </Tooltip>
                  )
                })}
                {stops.map((item) => (
                  <Box
                    component="span"
                    key={item.id}
                    className={classes.tick}
                    style={{ left: `${fraction(item.t) * 100}%` }}
                  />
                ))}
              </Box>
            )}
            <Slider
              className={classes.slider}
              size="sm"
              min={0}
              max={SLIDER_STEPS}
              label={null}
              value={Math.round((SLIDER_STEPS * (clock.t - start)) / (end - start))}
              onChange={(step) => {
                activate()
                clock.seek(start + ((end - start) * step) / SLIDER_STEPS)
              }}
              aria-label="Playback position"
            />
            <Box className={classes.controlRow}>
              <IconButton
                label="Back to start"
                icon={<FastBackward size={16} fill="currentColor" />}
                onClick={() => (activate(), clock.reset())}
              />
              <IconButton
                label={`Previous ${stopLabel}`}
                icon={<SkipBack size={16} fill="currentColor" />}
                onClick={() => (activate(), clock.previous())}
              />
              <ActionIcon
                size={40}
                radius="sm"
                style={{ borderRadius: brand === 'editorial' ? '0' : 'var(--atlas-pill-radius)' }}
                color={token.primary}
                className={classes.play}
                aria-label={clock.playing ? 'Pause' : 'Play'}
                onClick={() => (activate(), clock.toggle())}
              >
                {clock.playing ? <PauseIcon /> : <Play size={18} fill="currentColor" />}
              </ActionIcon>
              <IconButton
                label={`Next ${stopLabel}`}
                icon={<SkipForward size={16} fill="currentColor" />}
                onClick={() => (activate(), clock.next())}
              />
              <Box component="span" className={classes.clock}>
                {active ? formatUtc(clock.t) : '--'}
              </Box>
              <Select
                className={classes.speed}
                size="xs"
                w={92}
                data={SPEEDS}
                value={String(clock.speed)}
                onChange={(value) => value && clock.setSpeed(Number(value))}
                allowDeselect={false}
                aria-label="Playback speed"
              />
              {shareParam && active && (
                <IconButton
                  label={clipboard.copied ? 'Link copied' : 'Copy link to this moment'}
                  icon={clipboard.copied ? <Check size={16} /> : <Link01 size={16} />}
                  onClick={copyMomentLink}
                />
              )}
              <IconButton label="Exit playback" icon={<XClose size={16} />} onClick={exit} />
            </Box>
          </Box>
        </Box>

        <PlaybackStory
          title={title}
          subtitle={subtitle}
          badge={badge}
          tags={tags}
          stops={stops}
          current={current}
          atStop={stop !== null}
          t={clock.t}
          frame={frame}
          stopLabel={stopLabel}
          chapters={chapters}
          highlighted={hoveredMapStop}
          onHover={setHoveredCard}
          onSelect={selectStop}
          onSelectChapter={selectChapter}
          onCreateVideo={videoBranding ? () => setVideoOpen(true) : undefined}
          onOpenReport={report ? () => setReportOpen(true) : undefined}
        />
      </Box>
      {report && (
        <ActivityReportDialog
          opened={reportOpen}
          onClose={() => setReportOpen(false)}
          playback={reportPlayback}
          config={report}
          name={title}
        />
      )}
      {videoBranding && (
        <VideoExportDialog
          opened={videoOpen}
          onClose={() => setVideoOpen(false)}
          playback={videoPlayback}
          branding={videoBranding}
          scheme={scheme}
        />
      )}
    </Box>
  )
}

/** Filled pause bars to match the filled play icon; the icon set only has outline pause icons. */
function PauseIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <rect x={5} y={4} width={5} height={16} rx={1.5} />
      <rect x={14} y={4} width={5} height={16} rx={1.5} />
    </svg>
  )
}

/** Map, story panel and disabled controls until a track is loaded. */
function EmptyPlayback({
  title = 'Untitled track',
  subtitle = 'Load a track to replay its path',
  height = 600,
  stopLabel = 'stop',
  accent = 'text',
  loading = false,
}: Pick<PlaybackProps, 'title' | 'subtitle' | 'height' | 'stopLabel' | 'subjectLabel' | 'accent' | 'loading'>) {
  const { brand } = useBrand()
  const scheme = useComputedColorScheme('dark')
  const views = useMemo(() => new MapView({ repeat: true }), [])
  const { ref: rootRef, width: rootWidth } = useElementSize()
  const narrow = rootWidth > 0 && rootWidth < NARROW_WIDTH
  const [viewState, setViewState] = useState<DeckViewState>({ longitude: 10, latitude: 20, zoom: 1.4 })

  return (
    <Box
      className={classes.frame}
      data-narrow={narrow || undefined}
      aria-busy={loading || undefined}
      style={
        {
          '--playback-accent': playbackCss(accent),
          height: narrow ? undefined : height,
        } as React.CSSProperties
      }
    >
      <Box
        ref={rootRef}
        className={classes.root}
        data-narrow={narrow || undefined}
        style={narrow ? ({ '--stage-height': NARROW_STAGE_HEIGHT } as React.CSSProperties) : undefined}
        tabIndex={-1}
      >
        <Box className={classes.stage}>
          <Box className={classes.map}>
            <DeckGL
              views={views}
              viewState={viewState}
              onViewStateChange={({ viewState: next }) => setViewState(next as DeckViewState)}
              controller
              layers={[]}
              getCursor={({ isDragging }) => (isDragging ? 'grabbing' : 'grab')}
            >
              <Map mapStyle={BASEMAP[scheme]} attributionControl={false} />
            </DeckGL>
            {loading && <Box className={classes.mapWash} aria-hidden />}
          </Box>
          <Box className={classes.controls}>
            <Box component="p" className={classes.status}>
              {loading ? 'Loading…' : 'Load a track to replay its path.'}
            </Box>
            <Slider
              className={classes.slider}
              size="sm"
              min={0}
              max={SLIDER_STEPS}
              label={null}
              value={0}
              disabled
              aria-label="Playback position"
            />
            <Box className={classes.controlRow}>
              <IconButton label="Back to start" icon={<FastBackward size={16} fill="currentColor" />} disabled />
              <IconButton label={`Previous ${stopLabel}`} icon={<SkipBack size={16} fill="currentColor" />} disabled />
              <ActionIcon
                size={40}
                radius="sm"
                style={{ borderRadius: brand === 'editorial' ? '0' : 'var(--atlas-pill-radius)' }}
                color={token.primary}
                className={classes.play}
                aria-label="Play"
                disabled
              >
                <Play size={18} fill="currentColor" />
              </ActionIcon>
              <IconButton label={`Next ${stopLabel}`} icon={<SkipForward size={16} fill="currentColor" />} disabled />
              <Box component="span" className={classes.clock}>
                --
              </Box>
              <Select
                className={classes.speed}
                size="xs"
                w={92}
                data={SPEEDS}
                value="1"
                disabled
                allowDeselect={false}
                aria-label="Playback speed"
              />
            </Box>
          </Box>
        </Box>
        <PlaybackStory
          title={title}
          subtitle={subtitle}
          stops={[]}
          current={null}
          atStop={false}
          t={0}
          frame={null}
          stopLabel={stopLabel}
          loading={loading}
          onSelect={() => undefined}
          onSelectChapter={() => undefined}
        />
      </Box>
    </Box>
  )
}
