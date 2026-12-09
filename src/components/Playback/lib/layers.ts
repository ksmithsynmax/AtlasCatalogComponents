import type { MapViewState as DeckViewState } from '@deck.gl/core'
import { PathStyleExtension, type PathStyleExtensionProps } from '@deck.gl/extensions'
import { PathLayer, ScatterplotLayer, TextLayer } from '@deck.gl/layers'
import type { AtlasScheme } from '../../Map/_mapTheme'
import { HALO_RADIUS, productIconLayers, type IconLayerItem } from '../../Map/lib/iconLayers'
import { playbackHex, playbackRgba, type PlaybackPalette } from './color'
import { nearestLon, wrapLon, type RunKind, type TrackRun } from './track'
import type { PlaybackColor, PlaybackFrame, PlaybackMarker, PlaybackStop } from './types'

export const BASEMAP: Record<AtlasScheme, string> = {
  dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  light: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
}

/** Credit the basemap needs wherever the map is shown without its attribution control. */
export const BASEMAP_CREDIT = '© CARTO © OpenStreetMap contributors'

const RUN_STYLE: Record<RunKind, { color: PlaybackColor; dash: [number, number] }> = {
  genuine: { color: 'primary', dash: [0, 0] },
  spoofed: { color: 'accent1', dash: [7, 5] },
  // Imaged by satellite with no AIS: its own color (e.g. a product's dark-detection color), dashed.
  dark: { color: 'warning', dash: [7, 5] },
  gap: { color: 'textSecondary', dash: [1, 6] },
}

const UNREACHED_ALPHA = 80
/** The current position's halo tint, about 25%: softer than the product maps' selection halo. */
const HALO_FILL_ALPHA = 64
export const MARKER_ICONS = 'marker-icons'
/** Markers this close in time to a stop belong to it and give way to its halo. */
export const STOP_MARKER_WINDOW_MS = 36e5
/** Highest zoom when fitting a track, so a short track doesn't fill the view with one bay. */
export const FIT_MAX_ZOOM = 4

export const at = (lon: number, lat: number): [number, number] => [wrapLon(lon), lat]

const dashed = [new PathStyleExtension({ dash: true })]

/** Centres the (unwrapped) points and zooms to fit them, with some margin. */
export function fitTrack(
  points: { lon: number; lat: number }[],
  width: number,
  height: number,
  minZoom: number,
  maxZoom = FIT_MAX_ZOOM,
): DeckViewState {
  const lons = points.map((point) => point.lon)
  const lats = points.map((point) => point.lat)
  const [west, east] = [Math.min(...lons), Math.max(...lons)]
  const [south, north] = [Math.min(...lats), Math.max(...lats)]
  const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))
  const zoomX = Math.log2((width * 360) / (512 * Math.max(east - west, 1) * 1.2))
  const zoomY = Math.log2((height * 2 * Math.PI) / (512 * Math.max(mercY(north) - mercY(south), 0.01) * 1.6))
  return {
    longitude: (west + east) / 2,
    latitude: (south + north) / 2,
    zoom: Math.max(minZoom, Math.min(zoomX, zoomY, maxZoom)),
  }
}

interface MapLabel {
  position: [number, number]
  text: string
  anchor: 'start' | 'middle' | 'end'
  offset: [number, number]
}

export interface PlaybackLayerInput {
  /** Exact hex per token for the active brand + scheme. */
  palette: PlaybackPalette
  /** Marks the current stop. */
  accent: PlaybackColor
  runColors?: Partial<Record<RunKind, PlaybackColor>>
  fullRuns: TrackRun[]
  playedRuns: TrackRun[]
  /** False before playback starts: the full track shows strongly and every marker as reached. */
  active: boolean
  t: number
  position: { lon: number; lat: number }
  heading: number
  frame: PlaybackFrame | null
  /** The stop playback is paused on. */
  stop: PlaybackStop | null
  markers: PlaybackMarker[]
  hoveredStop?: PlaybackStop | null
  hoveredId?: string | null
  /** Multiplies every pixel size, e.g. for a video frame larger than the screen map. */
  scale?: number
  /** Markers and stops respond to the pointer. */
  pickable?: boolean
}

/** deck.gl layers for one moment of a playback: the track, markers, the vessel and its labels. */
export function playbackLayers({
  palette,
  accent,
  runColors,
  fullRuns,
  playedRuns,
  active,
  t,
  position,
  heading,
  frame,
  stop,
  markers,
  hoveredStop = null,
  hoveredId = null,
  scale = 1,
  pickable = false,
}: PlaybackLayerInput) {
  const px = (value: number) => value * scale
  const rgba = (color: PlaybackColor, alpha = 255) => playbackRgba(color, palette, alpha)
  const reached = (marker: PlaybackMarker) => !active || marker.t <= t + 60e3
  const iconMarkers = markers.filter((marker) => marker.icon)
  const dotMarkers = markers.filter((marker) => !marker.icon)
  const runLayer = (id: string, data: TrackRun[], width: number, alpha: number) =>
    new PathLayer<TrackRun, PathStyleExtensionProps<TrackRun>>({
      id,
      data,
      getPath: (run) => run.path,
      getColor: (run) => rgba(runColors?.[run.kind] ?? RUN_STYLE[run.kind].color, alpha),
      getDashArray: (run) => RUN_STYLE[run.kind].dash,
      dashJustified: true,
      widthUnits: 'pixels',
      getWidth: px(width),
      capRounded: true,
      jointRounded: true,
      wrapLongitude: true,
      extensions: dashed,
    })

  const vessel = at(position.lon, position.lat)
  const companionLon = frame?.companion ? nearestLon(frame.companion.lon, position.lon) : 0
  const companion = frame?.companion ? at(companionLon, frame.companion.lat) : null
  const positionIcons: IconLayerItem[] = []
  const positionDots: { position: [number, number]; color: PlaybackColor }[] = []
  if (companion && frame?.companion) {
    if (frame.companion.icon) {
      positionIcons.push({
        id: 'companion',
        position: companion,
        icon: frame.companion.icon,
        heading: frame.companion.heading ?? heading,
      })
    } else
      positionDots.push({
        position: companion,
        color: frame.companion.color,
      })
  }
  if (frame?.vesselIcon) {
    positionIcons.push({
      id: 'vessel',
      position: vessel,
      icon: frame.vesselIcon,
      heading,
    })
  } else if (frame) positionDots.push({ position: vessel, color: frame.vesselColor })

  // At a stop, the vessel or companion sitting on it gets the halo.
  const haloTarget = stop
    ? positionIcons.reduce<IconLayerItem | null>((nearest, item) => {
        const gap = (item: IconLayerItem) => Math.hypot(nearestLon(item.position[0], stop.lon) - stop.lon, item.position[1] - stop.lat)
        return !nearest || gap(item) < gap(nearest) ? item : nearest
      }, null)
    : null
  if (haloTarget) haloTarget.halo = true
  const underHalo = (marker: PlaybackMarker) =>
    haloTarget !== null && stop !== null && Math.abs(marker.t - stop.t) <= STOP_MARKER_WINDOW_MS

  const labelGap = px(haloTarget ? 24 : 14)
  const labels: MapLabel[] = []
  if (frame)
    labels.push({
      position: vessel,
      text: frame.vesselLabel,
      anchor: 'start',
      offset: [labelGap, 0],
    })
  if (companion && frame?.companion) {
    labels.push(
      {
        position: companion,
        text: frame.companion.label,
        anchor: 'end',
        offset: [-labelGap, 0],
      },
      {
        position: at((position.lon + companionLon) / 2, (vessel[1] + companion[1]) / 2),
        text: frame.companion.linkLabel,
        anchor: 'middle',
        offset: [0, 0],
      },
    )
  }

  return [
    runLayer('track', fullRuns, 2, active ? 40 : 180),
    runLayer('played', playedRuns, 3, 245),
    // Under the markers so the hovered icon draws on top; the backdrop hides the track beneath.
    ...(hoveredStop
      ? [
          new ScatterplotLayer<PlaybackStop>({
            id: 'hover-backdrop',
            data: [hoveredStop],
            radiusUnits: 'pixels',
            getPosition: (item) => at(item.lon, item.lat),
            getRadius: px(HALO_RADIUS),
            getFillColor: rgba('card'),
          }),
          new ScatterplotLayer<PlaybackStop>({
            id: 'hover-ring',
            data: [hoveredStop],
            radiusUnits: 'pixels',
            getPosition: (item) => at(item.lon, item.lat),
            getRadius: px(HALO_RADIUS),
            getFillColor: rgba('text', HALO_FILL_ALPHA),
            stroked: true,
            lineWidthUnits: 'pixels',
            getLineWidth: px(2),
            getLineColor: rgba('text'),
          }),
        ]
      : []),
    new ScatterplotLayer<PlaybackMarker>({
      id: 'markers',
      data: dotMarkers,
      pickable,
      radiusUnits: 'pixels',
      getPosition: (marker) => at(marker.lon, marker.lat),
      getRadius: px(5),
      getFillColor: (marker) => rgba(marker.color, reached(marker) ? 255 : UNREACHED_ALPHA),
      stroked: true,
      lineWidthUnits: 'pixels',
      getLineWidth: px(1),
      getLineColor: rgba('background'),
      updateTriggers: { getFillColor: [active, t, palette] },
    }),
    ...productIconLayers(
      MARKER_ICONS,
      iconMarkers
        .filter((marker) => !underHalo(marker))
        .map((marker) => ({
          id: marker.id,
          position: at(marker.lon, marker.lat),
          icon: marker.icon!,
          heading: marker.heading,
          alpha: reached(marker) ? 255 : UNREACHED_ALPHA,
          tooltip: marker.tooltip,
        })),
      { hoveredId, pickable, scale },
    ),
    stop &&
      !haloTarget &&
      new ScatterplotLayer<PlaybackStop>({
        id: 'stop-ring',
        data: [stop],
        radiusUnits: 'pixels',
        getPosition: (item) => at(item.lon, item.lat),
        getRadius: px(17),
        filled: false,
        stroked: true,
        lineWidthUnits: 'pixels',
        getLineWidth: px(3),
        getLineColor: rgba(accent),
      }),
    companion &&
      new PathLayer<[number, number][], PathStyleExtensionProps<[number, number][]>>({
        id: 'companion-link',
        data: [
          [
            [position.lon, position.lat],
            [companionLon, companion[1]],
          ],
        ],
        getPath: (path: [number, number][]) => path,
        wrapLongitude: true,
        getColor: rgba('text', 230),
        getDashArray: [4, 4],
        widthUnits: 'pixels',
        getWidth: px(1.5),
        extensions: dashed,
      }),
    ...productIconLayers('position-icons', positionIcons, {
      haloBackdrop: palette.card,
      haloColor: playbackHex(accent, palette),
      haloFillAlpha: HALO_FILL_ALPHA,
      scale,
    }),
    positionDots.length > 0 &&
      new ScatterplotLayer<{
        position: [number, number]
        color: PlaybackColor
      }>({
        id: 'positions',
        data: positionDots,
        radiusUnits: 'pixels',
        getPosition: (item) => item.position,
        getRadius: px(7),
        getFillColor: (item) => rgba(item.color),
        stroked: true,
        lineWidthUnits: 'pixels',
        getLineWidth: px(2),
        getLineColor: rgba('text'),
      }),
    labels.length > 0 &&
      new TextLayer<MapLabel>({
        id: 'labels',
        data: labels,
        getPosition: (label) => label.position,
        getText: (label) => label.text,
        getTextAnchor: (label) => label.anchor,
        getPixelOffset: (label) => label.offset,
        getAlignmentBaseline: 'center',
        getSize: px(10),
        fontFamily: 'Inter Variable, sans-serif',
        fontWeight: 600,
        getColor: rgba('text'),
        background: true,
        getBackgroundColor: rgba('card', 235),
        backgroundPadding: [px(6), px(3)],
      }),
  ]
}
