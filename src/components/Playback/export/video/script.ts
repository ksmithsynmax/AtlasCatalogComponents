import type { MapViewState } from '@deck.gl/core'
import { fitTrack } from '../../lib/layers'
import { nearestLon } from '../../lib/track'
import type { PlaybackChapter, PlaybackMarker, TrackPoint } from '../../lib/types'

/** Title card before the map starts moving, in seconds. */
const INTRO_S = 3.5
/** End card after the track finishes, in seconds. */
const OUTRO_S = 4
/** Shortest a chapter can run, so its caption can be read. */
const MIN_CHAPTER_S = 2.5
/** Time the camera takes to move to a new chapter, in seconds. */
const CAMERA_MOVE_S = 1.2
/** Closest a chapter camera zooms in, so short chapters keep some context. */
const CHAPTER_MAX_ZOOM = 5

export type VideoSegmentKind = 'intro' | 'chapter' | 'outro'

export interface VideoSegment {
  kind: VideoSegmentKind
  /** Video time, in seconds. */
  start: number
  duration: number
  /** Track time the segment plays, in ms. Intro and outro hold the track's start and end. */
  from: number
  to: number
  chapter?: PlaybackChapter
  /** Index into the script's chapters, for the progress bar. */
  chapterIndex?: number
  camera: MapViewState
}

export interface VideoScript {
  segments: VideoSegment[]
  /** Total length, in seconds. */
  duration: number
  chapters: PlaybackChapter[]
}

/** What a frame at one video time shows. */
export interface VideoMoment {
  segment: VideoSegment
  /** 0–1 through the segment. */
  progress: number
  /** Track time, in ms. */
  t: number
  camera: MapViewState
}

const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)

/**
 * Lays a playback out as a video of about `seconds`: a title card, one segment per chapter, then an
 * end card. Chapters share the time by how long they last, with a floor so every caption is readable.
 */
export function buildVideoScript({
  track,
  chapters = [],
  markers,
  seconds,
  mapWidth,
  mapHeight,
  focus,
  holds = [],
}: {
  track: TrackPoint[]
  chapters?: PlaybackChapter[]
  markers: PlaybackMarker[]
  seconds: number
  mapWidth: number
  mapHeight: number
  /** Other places a chapter's camera must show between two track times, e.g. linked positions. */
  focus?: (from: number, to: number) => { lon: number; lat: number }[]
  /** Shortest each segment may run, in order (title card, chapters, end card), e.g. to fit its narration. */
  holds?: number[]
}): VideoScript {
  const start = track[0].t
  const end = track[track.length - 1].t
  const minZoom = Math.log2(mapWidth / 512)
  const overview = fitTrack(track, mapWidth, mapHeight, minZoom)
  const parts = chapters.length > 0 ? chapters : [{ id: 'all', start, title: '', summary: '', color: 'primary' as const }]
  const spans = parts.map((chapter, index) => ({
    chapter,
    from: Math.max(start, chapter.start),
    to: parts[index + 1]?.start ?? end,
  }))

  const intro = Math.max(INTRO_S, holds[0] ?? 0)
  const outro = Math.max(OUTRO_S, holds[spans.length + 1] ?? 0)
  const floors = spans.map((_, index) => Math.max(MIN_CHAPTER_S, holds[index + 1] ?? 0))
  const extra = Math.max(0, seconds - intro - outro - floors.reduce((sum, floor) => sum + floor, 0))
  // Square roots keep a long quiet chapter from swallowing the short eventful ones.
  const weights = spans.map((span) => Math.sqrt(Math.max(span.to - span.from, 1)))
  const total = weights.reduce((sum, weight) => sum + weight, 0)

  const segments: VideoSegment[] = [{ kind: 'intro', start: 0, duration: intro, from: start, to: start, camera: overview }]
  let clock = intro
  spans.forEach((span, index) => {
    const points = [
      ...track.filter((point) => point.t >= span.from && point.t <= span.to),
      ...markers.filter((marker) => marker.t >= span.from && marker.t <= span.to),
      ...(focus?.(span.from, span.to) ?? []),
    ]
    const duration = floors[index] + (extra * weights[index]) / total
    segments.push({
      kind: 'chapter',
      start: clock,
      duration,
      from: span.from,
      to: span.to,
      chapter: chapters.length > 0 ? span.chapter : undefined,
      chapterIndex: chapters.length > 0 ? index : undefined,
      camera: points.length > 1 ? fitTrack(points, mapWidth, mapHeight, minZoom, CHAPTER_MAX_ZOOM) : overview,
    })
    clock += duration
  })
  segments.push({ kind: 'outro', start: clock, duration: outro, from: end, to: end, camera: overview })
  return { segments, duration: clock + outro, chapters }
}

/** The segment, track time and camera at `time` seconds into the video. */
export function momentAt(script: VideoScript, time: number): VideoMoment {
  const { segments } = script
  const index = Math.max(
    0,
    segments.findLastIndex((segment) => segment.start <= time),
  )
  const segment = segments[index]
  const progress = Math.min(1, Math.max(0, (time - segment.start) / segment.duration))
  const t = segment.from + (segment.to - segment.from) * progress

  // The camera eases from the previous segment's view over the first moments of each segment.
  const previous = segments[index - 1]?.camera ?? segment.camera
  const move = easeInOut(Math.min(1, (time - segment.start) / CAMERA_MOVE_S))
  const fromLon = nearestLon(previous.longitude, segment.camera.longitude)
  const camera: MapViewState = {
    longitude: fromLon + (segment.camera.longitude - fromLon) * move,
    latitude: previous.latitude + (segment.camera.latitude - previous.latitude) * move,
    zoom: previous.zoom + (segment.camera.zoom - previous.zoom) * move,
  }
  return { segment, progress, t, camera }
}
