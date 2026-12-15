import { theiaIcons } from '../../Map/kit/theiaIcons'
import hormuzSingleShip from './images/hormuz-single-ship.jpg'
import omanSingleShip from './images/oman-single-ship.png'
import spoofTwoVessels from './images/spoof-two-vessels.jpg'
import stsTwoTankers from './images/sts-two-tankers.jpg'
import aisUnderway from './images/ais-underway.jpg'
import { SYNMAX_MARK_PATH, SYNMAX_WORDMARK_PATHS } from '../lib/synmaxMark'
import { bearing, distanceKm, formatCoords } from '../lib/track'
import type { ActivityReportConfig } from '../export/report/activityReport'
import type { VideoBranding } from '../export/video/overlays'
import type {
  PlaybackChapter,
  PlaybackColor,
  PlaybackFrame,
  PlaybackMarker,
  PlaybackMoment,
  PlaybackStat,
  PlaybackStop,
  PlaybackTag,
  TrackGap,
  TrackPoint,
} from '../lib/types'

/**
 * The detection colors as `PlaybackColor` hex. `theiaIcons[*].color` is typed as a
 * plain `string`, so assert the known hex once here instead of casting at each use.
 */
const DET_AIS = theiaIcons.ais.color as PlaybackColor
const DET_DARK = theiaIcons.dark.color as PlaybackColor
const DET_SPOOF = theiaIcons.spoofedPosition.color as PlaybackColor
const DET_STS = theiaIcons.sts.color as PlaybackColor

/**
 * A hand-crafted maritime story, so the Example `Playback` story lights up every
 * feature (track, detections, spoofing, chapters, video + report export) without
 * shipping a real dataset or a loader. A tanker transits the Strait of Hormuz,
 * goes dark, broadcasts a spoofed AIS position, meets another ship, then resumes.
 */

const DAY = 864e5
/** The story starts here (UTC); every time below is an offset in days. */
const START = Date.UTC(2026, 1, 2, 6)
const at = (day: number) => START + day * DAY

/** Course, lon and lat along the route, by day. The track interpolates between them. */
const WAYPOINTS: [day: number, lon: number, lat: number][] = [
  [0, 56.25, 26.6],
  [2, 56.45, 26.45],
  [4, 56.65, 26.3],
  [6, 56.95, 26.05],
  [8, 57.35, 25.75],
  [10, 57.85, 25.45],
  [12, 58.4, 25.05],
  [14, 58.95, 24.7],
  [16, 59.45, 24.4],
  [18, 59.8, 24.2],
  [20, 59.55, 24.45],
  [22, 59.1, 24.8],
  [24, 58.6, 25.1],
]

/** When AIS is spoofed (days), and when there's no AIS reception at all (a gap). */
const SPOOF_FROM = 12
const SPOOF_TO = 21
const DARK_FROM = 6
const DARK_TO = 12

const lerp = (a: number, b: number, f: number) => a + (b - a) * f

/** Position at a day by walking the waypoints — used to seed the track and place stops. */
function waypointAt(day: number): { lon: number; lat: number } {
  if (day <= WAYPOINTS[0][0]) return { lon: WAYPOINTS[0][1], lat: WAYPOINTS[0][2] }
  const last = WAYPOINTS[WAYPOINTS.length - 1]
  if (day >= last[0]) return { lon: last[1], lat: last[2] }
  const hi = WAYPOINTS.findIndex(([d]) => d >= day)
  const [d0, lon0, lat0] = WAYPOINTS[hi - 1]
  const [d1, lon1, lat1] = WAYPOINTS[hi]
  const f = (day - d0) / (d1 - d0)
  return { lon: lerp(lon0, lon1, f), lat: lerp(lat0, lat1, f) }
}

/** One point every 6 hours: dark (imaged, no AIS) then spoofed, by window. */
const track: TrackPoint[] = Array.from({ length: 24 * 4 + 1 }, (_, i) => {
  const day = i / 4
  const { lon, lat } = waypointAt(day)
  return {
    t: at(day),
    lon,
    lat,
    dark: day >= DARK_FROM && day < DARK_TO,
    spoofed: day >= SPOOF_FROM && day < SPOOF_TO,
  }
})

/** No reception gaps: the dark window has known (satellite) positions, drawn as a dark run. */
const gaps: TrackGap[] = []

/** Satellite captures bundled with the catalog, on-theme for the track's stops. */
const IMAGERY = {
  hormuz: {
    url: hormuzSingleShip,
    caption: 'Tanker imaged in the strait',
    source: 'Satellite imagery',
  },
  omanDark: {
    url: omanSingleShip,
    caption: 'Vessel holding in the gulf',
    source: 'Satellite imagery',
  },
  omanSpoof: {
    url: spoofTwoVessels,
    caption: 'Imaged here, broadcasting elsewhere',
    source: 'Satellite imagery',
  },
  sts: {
    url: stsTwoTankers,
    caption: 'Two tankers alongside, ship-to-ship',
    source: 'Satellite imagery',
  },
  omanAis: {
    url: aisUnderway,
    caption: 'Underway and broadcasting again',
    source: 'Satellite imagery',
  },
} as const

const stopAt = (day: number) => {
  const { lon, lat } = waypointAt(day)
  return { t: at(day), lon, lat }
}

const stops: PlaybackStop[] = [
  {
    id: 'det-1',
    ...stopAt(7),
    color: DET_DARK,
    icon: theiaIcons.dark,
    kind: 'Dark',
    title: 'Dark detection',
    detail: 'Imaged in the strait with no matching AIS broadcast.',
    place: 'Strait of Hormuz',
    image: IMAGERY.hormuz,
  },
  {
    id: 'det-2',
    ...stopAt(10.5),
    color: DET_DARK,
    icon: theiaIcons.dark,
    kind: 'Dark',
    title: 'Dark detection',
    detail: 'Still dark two days later, now in the Gulf of Oman.',
    place: 'Gulf of Oman',
    image: IMAGERY.omanDark,
  },
  {
    id: 'det-3',
    ...stopAt(13),
    color: DET_SPOOF,
    icon: theiaIcons.spoofingShip,
    kind: 'Spoofing',
    title: 'Spoofing ship',
    detail: 'AIS resumes, but broadcasts a position far from where it was imaged.',
    place: 'Gulf of Oman',
    image: IMAGERY.omanSpoof,
  },
  {
    id: 'det-4',
    ...stopAt(18),
    color: DET_STS,
    icon: theiaIcons.sts,
    kind: 'STS',
    title: 'Ship-to-ship transfer',
    detail: 'Alongside a second vessel for roughly six hours.',
    place: 'Arabian Sea',
    image: IMAGERY.sts,
  },
  {
    id: 'det-5',
    ...stopAt(23),
    color: DET_AIS,
    icon: theiaIcons.ais,
    kind: 'AIS',
    title: 'AIS resumed',
    detail: 'Broadcasting a genuine position again, heading back toward Hormuz.',
    place: 'Gulf of Oman',
    image: IMAGERY.omanAis,
  },
]

const chapters: PlaybackChapter[] = [
  {
    id: 'ch-transit',
    start: at(0),
    title: 'Normal transit',
    summary: 'Broadcasting AIS and matching satellite imagery as it approaches the strait.',
    color: DET_AIS,
    icon: theiaIcons.ais,
  },
  {
    id: 'ch-dark',
    start: at(DARK_FROM),
    title: 'Went dark',
    summary: 'AIS stops; Theia keeps imaging the vessel across two passes.',
    color: DET_DARK,
    icon: theiaIcons.dark,
  },
  {
    id: 'ch-spoof',
    start: at(SPOOF_FROM),
    title: 'AIS spoofing',
    summary: 'AIS returns, but the broadcast position is thousands of km from the truth.',
    color: DET_SPOOF,
    icon: theiaIcons.spoofedPosition,
  },
  {
    id: 'ch-sts',
    start: at(18),
    title: 'Ship-to-ship transfer',
    summary: 'Meets a second vessel in open water before resuming a genuine track.',
    color: DET_STS,
    icon: theiaIcons.sts,
  },
  {
    id: 'ch-resumed',
    start: at(SPOOF_TO),
    title: 'Genuine track resumed',
    summary: 'AIS resumes with a position that matches imagery; the vessel heads back toward Hormuz.',
    color: DET_AIS,
    icon: theiaIcons.ais,
  },
]

const headingAt = (day: number) => {
  const a = waypointAt(day - 0.25)
  const b = waypointAt(day + 0.25)
  return bearing(a.lat, a.lon, b.lat, b.lon)
}

/** A detection icon per stop; icon markers rotate to course. */
const markers: PlaybackMarker[] = stops.map(
  (stop): PlaybackMarker => ({
    id: `m-${stop.id}`,
    t: stop.t,
    lon: stop.lon,
    lat: stop.lat,
    color: stop.color,
    icon: stop.icon,
    heading: stop.icon?.default.rotates ? headingAt((stop.t - START) / DAY) : undefined,
    tooltip: stop.title,
  }),
)

/** Where the vessel claims to be while spoofing: a short hop south-east into the Gulf of Oman — enough to read as "off" while staying on-screen and over water. */
const claimedWhileSpoofing = (lon: number, lat: number) => ({ lon: lon + 0.6, lat: lat - 1.3 })

/** Card, labels and map annotations for the live moment. */
function describe(moment: PlaybackMoment): PlaybackFrame {
  const day = (moment.t - START) / DAY
  const spoofing = moment.spoofed
  const dark = day >= DARK_FROM && day < DARK_TO
  const vesselColor = spoofing ? DET_SPOOF : dark ? DET_DARK : DET_AIS
  const vesselIcon = spoofing ? theiaIcons.spoofingShip : dark ? theiaIcons.dark : theiaIcons.ais
  const aisStatus = spoofing ? 'Spoofed' : moment.inGap ? 'No reception' : dark ? 'Dark (no broadcast)' : 'Broadcasting'

  const frame: PlaybackFrame = {
    vesselLabel: 'ARYA C',
    vesselColor,
    vesselIcon,
    status: spoofing
      ? 'Broadcasting a spoofed AIS position.'
      : dark
        ? 'Dark: imaged by satellite with no AIS.'
        : 'Transiting with a genuine AIS broadcast.',
    rows: [
      { label: 'AIS status', title: aisStatus, color: vesselColor },
      { label: 'Imaged position', title: formatCoords(moment.lat, moment.lon) },
    ],
  }

  if (spoofing) {
    const claimed = claimedWhileSpoofing(moment.lon, moment.lat)
    const km = Math.round(distanceKm(moment.lat, moment.lon, claimed.lat, claimed.lon))
    frame.callout = { value: `${km.toLocaleString()} km`, label: 'between claimed and actual position', color: vesselColor }
    frame.companion = {
      ...claimed,
      color: DET_SPOOF,
      icon: theiaIcons.spoofedPosition,
      label: 'Claimed AIS',
      linkLabel: `${km.toLocaleString()} km off`,
    }
  }
  return frame
}

const tags: PlaybackTag[] = []

const stats: PlaybackStat[] = [
  { label: 'Dark detections', value: '2', icon: theiaIcons.dark },
  { label: 'Days spoofed', value: '9', color: DET_SPOOF },
  { label: 'Transit', value: '24 d' },
]

/** The sample playback, spread so it drops straight into `<Playback {...SAMPLE_PLAYBACK} />`. */
export const SAMPLE_PLAYBACK = {
  track,
  gaps,
  stops,
  chapters,
  markers,
  describe,
  title: 'ARYA C',
  subtitle: 'Crude oil tanker · IMO 9456781',
  badge: { symbol: '🇵🇦', label: 'Flag: Panama' },
  accent: 'primary' as const,
  tags,
  stats,
  runColors: { genuine: DET_AIS, dark: DET_DARK } as const,
  initialViewState: { longitude: 58.2, latitude: 25.3, zoom: 6.4 },
}

/** Sample brand for the video export — the mark, wordmark and copy shown on its cards. */
export const SAMPLE_VIDEO_BRANDING: VideoBranding = {
  brand: 'SynMax',
  product: 'Theia',
  tagline: 'Maritime intelligence from satellite imagery and AIS',
  url: 'synmax.com',
  markPath: SYNMAX_MARK_PATH,
  wordmarkPaths: SYNMAX_WORDMARK_PATHS,
}

/** A product lockup (the sample wordmark) tinted with `currentColor` for the report header. */
const LOCKUP_SVG = `<svg viewBox="0 0 140 34" xmlns="http://www.w3.org/2000/svg">${SYNMAX_WORDMARK_PATHS.map(
  (d, i) => `<path d="${d}" fill="currentColor" fill-rule="${i === 0 ? 'evenodd' : 'nonzero'}"/>`,
).join('')}</svg>`

/** Sample config for the one-page activity report. */
export const SAMPLE_REPORT: ActivityReportConfig = {
  branding: {
    lockupSvg: LOCKUP_SVG,
    url: 'SynMax.com',
    copyright: `© ${new Date().getFullYear()} SynMax. All rights reserved.`,
    disclaimer: 'Sample report for demonstration. Imagery and track are illustrative, not operational.',
  },
  title: 'ARYA C · IMO 9456781',
  region: 'Strait of Hormuz to the Arabian Sea',
  legend: [
    { label: 'Genuine AIS track', line: DET_AIS },
    { label: 'Spoofed AIS track', line: DET_SPOOF, dashed: true },
    { label: 'Dark detection', icon: theiaIcons.dark },
    { label: 'Ship-to-ship', icon: theiaIcons.sts },
  ],
}
