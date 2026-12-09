import { AudioBufferSource, BufferTarget, CanvasSource, canEncodeVideo, Mp4OutputFormat, Output, QUALITY_HIGH } from 'mediabunny'
import type { AtlasScheme } from '../../../Map/_mapTheme'
import type { PlaybackPalette } from '../../lib/color'
import { BASEMAP, BASEMAP_CREDIT, playbackLayers } from '../../lib/layers'
import { courseAt, inGap, nearestLon, positionAt, trackRuns, type RunKind, type TrackPosition } from '../../lib/track'
import type {
  PlaybackChapter,
  PlaybackColor,
  PlaybackFrame,
  PlaybackMarker,
  PlaybackMoment,
  PlaybackStop,
  TrackGap,
  TrackPoint,
} from '../../lib/types'
import { loadIconImages, VIDEO_LAYOUTS, VideoPainter, type VideoAspect, type VideoBranding, type VideoStory } from './overlays'
import { MapFrameRenderer } from './renderer'
import { mixNarration, NARRATION_LEAD_S, NARRATION_TAIL_S, voiceNarration } from './narration'
import { buildVideoScript, momentAt, type VideoScript } from './script'

export const VIDEO_FPS = 30
/** Moments per chapter checked for linked positions the camera has to keep in view. */
const COMPANION_SAMPLES = 24
/** Map icons and lines are drawn this much larger than on screen, so they read on a phone. */
const LAYER_SCALE = 1.8

/** The playback being turned into a video: the same data `Playback` takes. */
export interface VideoPlayback extends VideoStory {
  track: TrackPoint[]
  gaps?: TrackGap[]
  stops: PlaybackStop[]
  chapters?: PlaybackChapter[]
  markers: PlaybackMarker[]
  describe: (moment: PlaybackMoment) => PlaybackFrame
  runColors?: Partial<Record<RunKind, PlaybackColor>>
  accent?: PlaybackColor
}

export interface VideoOptions {
  aspect: VideoAspect
  /** Target length; chapters with long summaries can stretch it a little. */
  seconds: number
  scheme: AtlasScheme
  /** Exact hex per token for the active brand + scheme. */
  palette: PlaybackPalette
  branding: VideoBranding
  /** Spoken lines, one per segment (title card, chapters, end card), and the ElevenLabs voice to read them. */
  narration?: { lines: string[]; voiceId: string }
  /** Called as rendering moves from voicing the narration to drawing frames. */
  onStage?: (stage: 'voicing' | 'rendering') => void
  /** 0–1 as frames are encoded. */
  onProgress?: (fraction: number) => void
  signal?: AbortSignal
}

const formatDay = (t: number) =>
  new Date(t).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })

/** Whether this browser can encode the H.264 MP4 that LinkedIn and X expect. */
export async function canExportVideo(aspect: VideoAspect) {
  if (typeof VideoEncoder === 'undefined') return false
  const { width, height } = VIDEO_LAYOUTS[aspect]
  return canEncodeVideo('avc', { width, height })
}

/** How long the video comes out for a target length, in seconds. Many chapters can stretch it. */
export const videoLength = ({ track, chapters, markers }: VideoPlayback, seconds: number) =>
  buildVideoScript({ track, chapters, markers, seconds, mapWidth: 1080, mapHeight: 1080 }).duration

export interface VideoComposer {
  canvas: HTMLCanvasElement
  script: VideoScript
  /** Length in seconds. */
  duration: number
  /** Draws the frame `time` seconds into the video onto `canvas`. */
  drawAt: (time: number) => Promise<void>
  destroy: () => void
}

/** Sets up the off-screen map and overlays for one aspect and length, ready to draw any frame. */
export async function createVideoComposer(
  playback: VideoPlayback,
  { aspect, seconds, scheme, palette, branding, holds }: Pick<VideoOptions, 'aspect' | 'seconds' | 'scheme' | 'palette' | 'branding'> & { holds?: number[] },
): Promise<VideoComposer> {
  const { track, gaps = [], chapters = [], markers, describe, runColors, accent = 'text' } = playback
  const layout = VIDEO_LAYOUTS[aspect]
  const mapHeight = layout.height - layout.band
  const u = Math.min(layout.width, layout.height) / 1080

  await Promise.all([400, 600, 700].map((weight) => document.fonts.load(`${weight} 32px 'Inter Variable'`)))
  const canvas = document.createElement('canvas')
  canvas.width = layout.width
  canvas.height = layout.height
  const ctx = canvas.getContext('2d')!

  const frameAt = (position: TrackPosition, t: number) =>
    describe({
      t,
      lon: position.lon,
      lat: position.lat,
      spoofed: track[Math.min(position.index + 1, track.length - 1)].spoofed,
      inGap: inGap(gaps, t),
    })
  const companions = (from: number, to: number) =>
    Array.from({ length: COMPANION_SAMPLES + 1 }, (_, index) => {
      const t = from + ((to - from) * index) / COMPANION_SAMPLES
      const position = positionAt(track, t)
      const companion = frameAt(position, t).companion
      // The track's longitudes are unwrapped, so use the companion's copy nearest the vessel.
      return companion && { lon: nearestLon(companion.lon, position.lon), lat: companion.lat }
    }).filter((point) => point != null)
  const script = buildVideoScript({ track, chapters, markers, seconds, mapWidth: layout.width, mapHeight, focus: companions, holds })
  const [renderer, icons] = await Promise.all([
    MapFrameRenderer.create(layout.width, mapHeight, BASEMAP[scheme], script.segments[0].camera),
    loadIconImages(chapters),
  ])
  const painter = new VideoPainter(ctx, aspect, palette, playback, branding, icons)
  const fullRuns = trackRuns(track, gaps)

  const drawAt = async (time: number) => {
    const moment = momentAt(script, time)
    const position = positionAt(track, moment.t)
    const frame = frameAt(position, moment.t)
    const layers = playbackLayers({
      palette,
      accent,
      runColors,
      fullRuns,
      playedRuns: trackRuns(track, gaps, position),
      active: true,
      t: moment.t,
      position,
      heading: courseAt(track, position.index),
      frame,
      stop: null,
      markers,
      scale: LAYER_SCALE * u,
    })
    await renderer.draw(ctx, 0, 0, moment.camera, layers)
    painter.drawMapChrome(formatDay(moment.t), BASEMAP_CREDIT)
    painter.drawBand(script, moment.segment, time)
    if (moment.segment.kind === 'intro') painter.drawIntro(moment.segment, time)
    if (moment.segment.kind === 'outro') painter.drawOutro(moment.segment, time)
  }

  return { canvas, script, duration: script.duration, drawAt, destroy: () => renderer.destroy() }
}

const leadFor = (kind: VideoScript['segments'][number]['kind']) => NARRATION_LEAD_S[kind]

/** Renders the playback as an H.264 MP4, frame by frame, faster than real time, with optional AAC narration. */
export async function exportPlaybackVideo(playback: VideoPlayback, options: VideoOptions): Promise<Blob> {
  const { narration, onStage, onProgress, signal } = options
  let clips: (AudioBuffer | null)[] = []
  if (narration) {
    onStage?.('voicing')
    clips = await voiceNarration(narration.lines, narration.voiceId, signal)
  }
  if (signal?.aborted) throw new DOMException('Video export cancelled', 'AbortError')
  onStage?.('rendering')

  // Segments are held open long enough for their line, given where it starts.
  const kinds = ['intro', ...(playback.chapters?.length ? playback.chapters : [null]).map(() => 'chapter' as const), 'outro'] as const
  const holds = clips.map((clip, index) => (clip ? leadFor(kinds[index]) + clip.duration + NARRATION_TAIL_S : 0))
  const composer = await createVideoComposer(playback, { ...options, holds })
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() })
  const source = new CanvasSource(composer.canvas, { codec: 'avc', bitrate: QUALITY_HIGH })
  output.addVideoTrack(source, { frameRate: VIDEO_FPS })
  const placed = clips.flatMap((buffer, index) => {
    const segment = composer.script.segments[index]
    return buffer && segment ? [{ buffer, at: segment.start + leadFor(segment.kind) }] : []
  })
  const audio = placed.length > 0 ? new AudioBufferSource({ codec: 'aac', quality: QUALITY_HIGH }) : null
  if (audio) output.addAudioTrack(audio)
  await output.start()

  const frames = Math.ceil(composer.duration * VIDEO_FPS)
  try {
    // Audio goes in alongside the frames rather than first, since the muxer interleaves the two tracks.
    const audioDone = audio
      ? mixNarration(placed, frames / VIDEO_FPS).then(async (mixed) => {
          await audio.add(mixed)
          audio.close()
        })
      : Promise.resolve()
    for (let index = 0; index < frames; index++) {
      if (signal?.aborted) throw new DOMException('Video export cancelled', 'AbortError')
      const time = index / VIDEO_FPS
      await composer.drawAt(time)
      await source.add(time, 1 / VIDEO_FPS)
      onProgress?.((index + 1) / frames)
    }
    source.close()
    await audioDone
    await output.finalize()
    return new Blob([output.target.buffer!], { type: 'video/mp4' })
  } catch (error) {
    await output.cancel()
    throw error
  } finally {
    composer.destroy()
  }
}
