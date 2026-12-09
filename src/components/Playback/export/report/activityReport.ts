import { WebMercatorViewport, type MapViewState } from '@deck.gl/core'
import type { MapIconSet } from '../../../Map/types'
import { playbackHex, type PlaybackPalette } from '../../lib/color'
import { BASEMAP, BASEMAP_CREDIT, fitTrack, playbackLayers } from '../../lib/layers'
import { nearestLon, trackRuns, type RunKind } from '../../lib/track'
import type { PlaybackBadge, PlaybackColor, PlaybackMarker, PlaybackStop, TrackGap, TrackPoint } from '../../lib/types'
import { MapFrameRenderer } from '../video/renderer'

/** The page in CSS px: portrait, like the marketing team's LinkedIn posts. */
export const REPORT_WIDTH = 1080
export const REPORT_HEIGHT = 1280
/** Canvas pixels per CSS px, so the PNG and PDF stay sharp. */
export const REPORT_PIXEL_RATIO = 2
export const REPORT_MAX_IMAGES = 4

const HEADER_H = 104
const CAPTION_H = 46
const IMAGE_H = 200
const STRIP_H = CAPTION_H + IMAGE_H
const FOOTER_H = 96
const MAP_H = REPORT_HEIGHT - HEADER_H - STRIP_H - FOOTER_H
const PAD = 28
/** Highest zoom when fitting the track: closer than the playback, since the page shows one story. */
const REPORT_MAX_ZOOM = 8
/** Map icons and lines draw this much larger than on screen, so they read in a feed. */
const LAYER_SCALE = 1.5
const FONT = "'Inter Variable', Inter, system-ui, sans-serif"

export interface ReportLegendItem {
  label: string
  /** A track line in this color. */
  line?: PlaybackColor
  dashed?: boolean
  icon?: MapIconSet
}

export interface ActivityReportBranding {
  /** Product lockup as SVG markup. Parts filled with `currentColor` draw in the text color. */
  lockupSvg: string
  /** e.g. "SynMax.com". */
  url: string
  copyright: string
  disclaimer: string
}

/** What a product passes to turn on the report: its branding, plus copy the user can edit before export. */
export interface ActivityReportConfig {
  branding: ActivityReportBranding
  /** e.g. "XU HAI 6 - IMO: 9123456". */
  title: string
  /** e.g. "Aegean Sea to Black Sea", shown as "Activity Report | Aegean Sea to Black Sea". */
  region: string
  legend: ReportLegendItem[]
}

/** The playback data the report draws: the same data `Playback` takes. */
export interface ReportPlayback {
  track: TrackPoint[]
  gaps?: TrackGap[]
  stops: PlaybackStop[]
  markers: PlaybackMarker[]
  runColors?: Partial<Record<RunKind, PlaybackColor>>
  accent?: PlaybackColor
  badge?: PlaybackBadge
}

export interface ReportContent {
  title: string
  subtitle: string
  period: string
  /** Up to four stops for the imagery strip, in time order, each with its caption's first line. */
  images: { stop: PlaybackStop; caption: string }[]
}

const formatDay = (t: number, withYear = true) =>
  new Date(t).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    ...(withYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  })

/** "11 October – 02 November 2026", or with both years when the track crosses New Year. */
export function reportPeriod(start: number, end: number) {
  const sameYear = new Date(start).getUTCFullYear() === new Date(end).getUTCFullYear()
  return `${formatDay(start, !sameYear)} – ${formatDay(end)}`
}

export const reportImageDate = (t: number) => formatDay(t)

/** Stops worth a picture: up to four with imagery, spread across the story. */
export function defaultReportStops(stops: PlaybackStop[]) {
  const imaged = stops.filter((stop) => stop.image)
  if (imaged.length <= REPORT_MAX_IMAGES) return imaged
  const last = imaged.length - 1
  return Array.from({ length: REPORT_MAX_IMAGES }, (_, i) => imaged[Math.round((i * last) / (REPORT_MAX_IMAGES - 1))])
}

export const defaultCaption = (stop: PlaybackStop) => stop.place ?? stop.title

export function defaultReportContent(playback: ReportPlayback, config: ActivityReportConfig): ReportContent {
  const { track } = playback
  return {
    title: config.title,
    subtitle: `Activity Report | ${config.region}`,
    period: reportPeriod(track[0].t, track[track.length - 1].t),
    images: defaultReportStops(playback.stops).map((stop) => ({ stop, caption: defaultCaption(stop) })),
  }
}

export interface ReportMap {
  canvas: HTMLCanvasElement
  /** CSS px within the map for a position. */
  project: (lon: number, lat: number) => [number, number]
}

/** Renders the whole track and its detections once, fitted to the map area, for the report to draw around. */
export async function renderReportMap(playback: ReportPlayback, palette: PlaybackPalette): Promise<ReportMap> {
  const { track, gaps = [], markers, runColors, accent = 'text' } = playback
  const view: MapViewState = fitTrack(track, REPORT_WIDTH, MAP_H, Math.log2(REPORT_WIDTH / 512), REPORT_MAX_ZOOM)
  const renderer = await MapFrameRenderer.create(REPORT_WIDTH, MAP_H, BASEMAP.dark, view, REPORT_PIXEL_RATIO)
  const canvas = document.createElement('canvas')
  canvas.width = REPORT_WIDTH * REPORT_PIXEL_RATIO
  canvas.height = MAP_H * REPORT_PIXEL_RATIO
  const runs = trackRuns(track, gaps)
  const last = track[track.length - 1]
  try {
    await renderer.draw(
      canvas.getContext('2d')!,
      0,
      0,
      view,
      playbackLayers({
        palette,
        accent,
        runColors,
        fullRuns: runs,
        playedRuns: runs,
        active: true,
        t: Infinity,
        position: last,
        heading: 0,
        frame: null,
        stop: null,
        markers,
        scale: LAYER_SCALE,
      }),
    )
  } finally {
    renderer.destroy()
  }
  const viewport = new WebMercatorViewport({ width: REPORT_WIDTH, height: MAP_H, ...view })
  return {
    canvas,
    project: (lon, lat) => {
      const [x, y] = viewport.project([nearestLon(lon, view.longitude), lat])
      return [x, y]
    },
  }
}

/** Loads an image for drawing on a canvas; null when it can't load. Other origins must allow CORS, or the export fails. */
export async function loadReportImage(url: string): Promise<HTMLImageElement | null> {
  const image = new Image()
  if (new URL(url, window.location.href).origin !== window.location.origin) image.crossOrigin = 'anonymous'
  image.src = url
  try {
    await image.decode()
    return image
  } catch {
    return null
  }
}

/** The lockup as an image, its `currentColor` parts in `textColor` (the report's text color). */
export function loadLockup(svg: string, textColor: string) {
  const [, , , w = '605', h = '82'] = svg.match(/viewBox="([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"/) ?? []
  const colored = svg.replaceAll('currentColor', textColor).replace('<svg', `<svg width="${w}" height="${h}"`)
  return loadReportImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(colored)}`)
}

const FLAG_SVGS = import.meta.glob<string>('/node_modules/flag-icons/flags/4x3/*.svg', { query: '?url', import: 'default' })

/** The flag for a badge whose symbol is a flag emoji, as an image. */
export async function loadFlag(badge: PlaybackBadge | undefined) {
  const letters = [...(badge?.symbol ?? '')].map((char) => char.codePointAt(0)! - 0x1f1a5)
  if (letters.length !== 2 || letters.some((code) => code < 65 || code > 90)) return null
  const code = String.fromCharCode(...letters).toLowerCase()
  const load = FLAG_SVGS[`/node_modules/flag-icons/flags/4x3/${code}.svg`]
  return load ? loadReportImage(await load()) : null
}

export interface ReportAssets {
  map: ReportMap
  lockup: HTMLImageElement | null
  flag: HTMLImageElement | null
  legendIcons: Map<string, HTMLImageElement | null>
  /** By image URL. */
  photos: Map<string, HTMLImageElement | null>
}

function ellipsize(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (ctx.measureText(text).width <= maxWidth) return text
  let cut = text
  while (cut && ctx.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1)
  return `${cut.trimEnd()}…`
}

const font = (size: number, weight = 400) => `${weight} ${size}px ${FONT}`

/** Draws `image` to fill the box, cropping the overflow from the centre. */
function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight)
  const sw = w / scale
  const sh = h / scale
  ctx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, x, y, w, h)
}

/** Draws `image` inside the box, keeping its shape. */
function drawContain(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, w: number, h: number, ratio: number) {
  const scale = Math.min(w / ratio, h)
  const dw = scale * ratio
  ctx.drawImage(image, x + (w - dw) / 2, y + (h - scale) / 2, dw, scale)
}

/** A white square with a black number, as on the marketing posts. */
function drawBadge(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, n: number) {
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(x, y, size, size)
  ctx.strokeStyle = '#000000'
  ctx.lineWidth = 1.5
  ctx.strokeRect(x, y, size, size)
  ctx.fillStyle = '#000000'
  ctx.font = font(Math.round(size * 0.62), 700)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(n), x + size / 2, y + size / 2 + 1)
}

function drawHeader(ctx: CanvasRenderingContext2D, content: ReportContent, assets: ReportAssets, p: PlaybackPalette) {
  ctx.fillStyle = p.background
  ctx.fillRect(0, 0, REPORT_WIDTH, HEADER_H)
  if (assets.lockup) {
    const h = 46
    drawContain(ctx, assets.lockup, PAD, (HEADER_H - h) / 2, 400, h, assets.lockup.naturalWidth / assets.lockup.naturalHeight)
  }
  const right = REPORT_WIDTH - PAD
  const room = REPORT_WIDTH - PAD * 2 - 440
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = p.text
  ctx.font = font(28, 700)
  const title = ellipsize(ctx, content.title, room - (assets.flag ? 46 : 0))
  ctx.fillText(title, right, 40)
  if (assets.flag) {
    const titleW = ctx.measureText(title).width
    ctx.drawImage(assets.flag, right - titleW - 46, 17, 34, 25)
  }
  ctx.font = font(20)
  ctx.fillText(ellipsize(ctx, content.subtitle, room), right, 68)
  ctx.fillText(ellipsize(ctx, content.period, room), right, 94)
}

function drawLegend(ctx: CanvasRenderingContext2D, items: ReportLegendItem[], icons: ReportAssets['legendIcons'], p: PlaybackPalette) {
  if (items.length === 0) return
  const row = 28
  const pad = 14
  const swatch = 30
  ctx.font = font(16, 500)
  const textW = Math.max(...items.map((item) => ctx.measureText(item.label).width))
  const w = pad * 2 + swatch + 10 + textW
  const h = pad * 2 + row * items.length - 6
  const x = REPORT_WIDTH - 20 - w
  const y = HEADER_H + 20
  ctx.fillStyle = `${p.background}EB`
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = `${p.text}26`
  ctx.lineWidth = 1
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)
  items.forEach((item, index) => {
    const cy = y + pad + index * row + (row - 6) / 2
    if (item.line) {
      ctx.save()
      ctx.strokeStyle = playbackHex(item.line, p)
      ctx.lineWidth = 3.5
      ctx.lineCap = 'round'
      if (item.dashed) ctx.setLineDash([6, 5])
      ctx.beginPath()
      ctx.moveTo(x + pad + 2, cy)
      ctx.lineTo(x + pad + swatch - 2, cy)
      ctx.stroke()
      ctx.restore()
    }
    const icon = item.icon && icons.get(item.icon.default.url)
    if (icon && item.icon) drawContain(ctx, icon, x + pad, cy - 11, swatch, 22, item.icon.default.width / item.icon.default.height)
    ctx.fillStyle = p.text
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(item.label, x + pad + swatch + 10, cy + 1)
  })
}

/** Numbers beside the detections pictured below, nudged so they don't cover each other. */
function drawCallouts(ctx: CanvasRenderingContext2D, content: ReportContent, map: ReportMap) {
  const size = 32
  const placed: { x: number; y: number }[] = []
  const overlaps = (x: number, y: number) => placed.some((box) => Math.abs(box.x - x) < size + 4 && Math.abs(box.y - y) < size + 4)
  content.images.forEach(({ stop }, index) => {
    const [px, py] = map.project(stop.lon, stop.lat)
    let x = px - size - 20
    let y = HEADER_H + py - size / 2
    for (let step = 0; step < 6 && overlaps(x, y); step++) {
      if (step % 2 === 0) x += size + 6
      else y += size + 6
    }
    x = Math.min(Math.max(x, 8), REPORT_WIDTH - size - 8)
    y = Math.min(Math.max(y, HEADER_H + 8), HEADER_H + MAP_H - size - 8)
    placed.push({ x, y })
    drawBadge(ctx, x, y, size, index + 1)
  })
}

function drawStrip(ctx: CanvasRenderingContext2D, content: ReportContent, assets: ReportAssets, p: PlaybackPalette) {
  const top = HEADER_H + MAP_H
  ctx.fillStyle = p.background
  ctx.fillRect(0, top, REPORT_WIDTH, STRIP_H)
  const count = content.images.length
  if (count === 0) {
    ctx.fillStyle = p.textSecondary
    ctx.font = font(18)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('Pick satellite images to show here.', REPORT_WIDTH / 2, top + STRIP_H / 2)
    return
  }
  const gap = 3
  const colW = (REPORT_WIDTH - gap * (count - 1)) / count
  content.images.forEach(({ stop, caption }, index) => {
    const x = index * (colW + gap)
    const cx = x + colW / 2
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = p.text
    ctx.font = font(15, 600)
    ctx.fillText(ellipsize(ctx, caption, colW - 16), cx, top + 20)
    ctx.fillStyle = p.textSecondary
    ctx.font = font(14)
    ctx.fillText(reportImageDate(stop.t), cx, top + 38)

    const y = top + CAPTION_H
    const photo = stop.image && assets.photos.get(stop.image.url)
    if (photo) drawCover(ctx, photo, x, y, colW, IMAGE_H)
    else {
      ctx.fillStyle = p.card
      ctx.fillRect(x, y, colW, IMAGE_H)
      ctx.fillStyle = p.textSecondary
      ctx.font = font(14)
      ctx.textBaseline = 'middle'
      ctx.fillText(stop.imageNote ? ellipsize(ctx, stop.imageNote, colW - 24) : 'No image', cx, y + IMAGE_H / 2)
    }
    const shade = ctx.createLinearGradient(0, y + IMAGE_H - 44, 0, y + IMAGE_H)
    shade.addColorStop(0, 'rgba(0, 0, 0, 0)')
    shade.addColorStop(1, 'rgba(0, 0, 0, 0.7)')
    ctx.fillStyle = shade
    ctx.fillRect(x, y + IMAGE_H - 44, colW, 44)
    drawBadge(ctx, x + 8, y + 8, 26, index + 1)
    if (stop.image?.source) {
      ctx.fillStyle = p.text
      ctx.font = font(12, 600)
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(ellipsize(ctx, stop.image.source, colW / 2 - 12), x + 10, y + IMAGE_H - 10)
    }
    // The injected lockup, small in the corner, in place of a hardcoded wordmark.
    if (assets.lockup) {
      const lw = 76
      drawContain(ctx, assets.lockup, x + colW - 10 - lw, y + IMAGE_H - 8 - 18, lw, 16, assets.lockup.naturalWidth / assets.lockup.naturalHeight)
    }
  })
}

function drawFooter(ctx: CanvasRenderingContext2D, branding: ActivityReportBranding, p: PlaybackPalette) {
  const top = REPORT_HEIGHT - FOOTER_H
  const mid = top + FOOTER_H / 2
  ctx.fillStyle = p.background
  ctx.fillRect(0, top, REPORT_WIDTH, FOOTER_H)
  ctx.fillStyle = `${p.text}1F`
  ctx.fillRect(0, top, REPORT_WIDTH, 1)
  ctx.fillStyle = p.text
  ctx.font = font(22, 600)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(branding.url, PAD + 4, mid)
  const ruleX = PAD + 4 + ctx.measureText(branding.url).width + 32
  ctx.fillStyle = `${p.text}40`
  ctx.fillRect(ruleX, mid - 24, 1, 48)
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = p.text
  ctx.font = font(18)
  ctx.fillText(branding.copyright, REPORT_WIDTH - PAD, mid + 2)
  ctx.fillStyle = p.textSecondary
  ctx.font = font(12)
  ctx.fillText(ellipsize(ctx, branding.disclaimer, REPORT_WIDTH - ruleX - PAD - 16), REPORT_WIDTH - PAD, mid + 24)
}

/** Draws the whole page onto `canvas`, sized to the report at `REPORT_PIXEL_RATIO`. */
export function drawActivityReport(
  canvas: HTMLCanvasElement,
  config: ActivityReportConfig,
  content: ReportContent,
  assets: ReportAssets,
  palette: PlaybackPalette,
) {
  const p = palette
  canvas.width = REPORT_WIDTH * REPORT_PIXEL_RATIO
  canvas.height = REPORT_HEIGHT * REPORT_PIXEL_RATIO
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(REPORT_PIXEL_RATIO, 0, 0, REPORT_PIXEL_RATIO, 0, 0)
  ctx.fillStyle = p.background
  ctx.fillRect(0, 0, REPORT_WIDTH, REPORT_HEIGHT)
  ctx.drawImage(assets.map.canvas, 0, HEADER_H, REPORT_WIDTH, MAP_H)
  ctx.fillStyle = `${p.text}99`
  ctx.font = font(12)
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(BASEMAP_CREDIT, REPORT_WIDTH - 14, HEADER_H + MAP_H - 12)
  drawLegend(ctx, config.legend, assets.legendIcons, p)
  drawCallouts(ctx, content, assets.map)
  drawHeader(ctx, content, assets, p)
  drawStrip(ctx, content, assets, p)
  drawFooter(ctx, config.branding, p)
}

const toBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The report image could not be encoded.'))), type, quality),
  )

export const reportPng = (canvas: HTMLCanvasElement) => toBlob(canvas, 'image/png')

/** A one-page PDF holding the report as a JPEG, sized to the page at 96 dpi. */
export async function reportPdf(canvas: HTMLCanvasElement): Promise<Blob> {
  const jpeg = new Uint8Array(await (await toBlob(canvas, 'image/jpeg', 0.92)).arrayBuffer())
  const [w, h] = [REPORT_WIDTH * 0.75, REPORT_HEIGHT * 0.75]
  const encoder = new TextEncoder()
  const parts: Uint8Array[] = []
  const offsets: number[] = []
  let length = 0
  const push = (chunk: string | Uint8Array) => {
    const bytes = typeof chunk === 'string' ? encoder.encode(chunk) : chunk
    parts.push(bytes)
    length += bytes.length
  }
  const object = (id: number, ...body: (string | Uint8Array)[]) => {
    offsets[id] = length
    push(`${id} 0 obj\n`)
    body.forEach(push)
    push('\nendobj\n')
  }
  const draw = `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`
  push('%PDF-1.4\n')
  object(1, '<< /Type /Catalog /Pages 2 0 R >>')
  object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
  object(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`)
  object(
    4,
    `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
    jpeg,
    '\nendstream',
  )
  object(5, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`)
  const xref = length
  const entries = offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`)
  push(`xref\n0 6\n0000000000 65535 f \n${entries.join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`)
  return new Blob(parts as BlobPart[], { type: 'application/pdf' })
}
