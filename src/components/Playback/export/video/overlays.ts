import { playbackHex, type PlaybackPalette } from '../../lib/color'
import type { PlaybackBadge, PlaybackChapter, PlaybackColor, PlaybackStat } from '../../lib/types'
import type { VideoScript, VideoSegment } from './script'

export type VideoAspect = '1:1' | '16:9' | '9:16'

/** Frame size per aspect, with the caption band under the map. Sizes are even, as H.264 needs. */
export const VIDEO_LAYOUTS: Record<VideoAspect, { width: number; height: number; band: number; label: string }> = {
  '1:1': { width: 1080, height: 1080, band: 300, label: 'Square · LinkedIn, X' },
  '16:9': { width: 1920, height: 1080, band: 250, label: 'Landscape · YouTube, web' },
  '9:16': { width: 1080, height: 1920, band: 520, label: 'Vertical · Stories, Reels' },
}

const FONT = "'Inter Variable', Inter, system-ui, sans-serif"
/** Seconds the title and end cards take to fade. */
const FADE_S = 0.6
/** The end card's logo and text fade in after its backdrop, over this many seconds. */
const OUTRO_CONTENT_DELAY_S = 0.3
const OUTRO_CONTENT_FADE_S = 0.9

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2)

export interface VideoBranding {
  /** Brand shown on the cards and map pill, e.g. "SynMax". Omit for no brand lockup. */
  brand?: string
  /** e.g. "Theia", shown as "SynMax Theia". */
  product?: string
  /** One line under the brand on the end card. */
  tagline?: string
  /** e.g. "synmax.com". */
  url?: string
  /** Brand mark as an SVG path on a 28 × 28 grid, drawn on the map pill and title card (even-odd fill). */
  markPath?: string
  /** Brand wordmark as SVG paths on a 140 × 34 grid, drawn large on the end card (first path even-odd). */
  wordmarkPaths?: string[]
}

export interface VideoStory {
  title?: string
  subtitle?: string
  badge?: PlaybackBadge
  stats?: PlaybackStat[]
}

/** Loaded once before rendering, since canvases can only draw images that have loaded. */
export type IconImages = Map<string, HTMLImageElement>

export async function loadIconImages(chapters: PlaybackChapter[]): Promise<IconImages> {
  const images: IconImages = new Map()
  await Promise.all(
    chapters
      .filter((chapter) => chapter.icon)
      .map(async (chapter) => {
        const image = new Image()
        image.src = chapter.icon!.default.url
        await image.decode().catch(() => undefined)
        images.set(chapter.id, image)
      }),
  )
  return images
}

/** Draws everything that isn't the map: captions, labels and the title and end cards. */
export class VideoPainter {
  private readonly ctx: CanvasRenderingContext2D
  private readonly aspect: VideoAspect
  private readonly story: VideoStory
  private readonly branding: VideoBranding
  private readonly icons: IconImages
  private readonly palette: PlaybackPalette
  private readonly u: number
  private readonly mark: Path2D | null
  private readonly wordmark: Path2D[]

  constructor(
    ctx: CanvasRenderingContext2D,
    aspect: VideoAspect,
    palette: PlaybackPalette,
    story: VideoStory,
    branding: VideoBranding,
    icons: IconImages,
  ) {
    this.ctx = ctx
    this.aspect = aspect
    this.story = story
    this.branding = branding
    this.icons = icons
    this.palette = palette
    const { width, height } = VIDEO_LAYOUTS[aspect]
    this.u = Math.min(width, height) / 1080
    this.mark = branding.markPath ? new Path2D(branding.markPath) : null
    this.wordmark = (branding.wordmarkPaths ?? []).map((path) => new Path2D(path))
  }

  get layout() {
    return VIDEO_LAYOUTS[this.aspect]
  }

  get mapHeight() {
    return this.layout.height - this.layout.band
  }

  private color(color: PlaybackColor) {
    return playbackHex(color, this.palette)
  }

  private font(size: number, weight = 400) {
    return `${weight} ${Math.round(size * this.u)}px ${FONT}`
  }

  private brandName() {
    const { brand, product } = this.branding
    return [brand, product].filter(Boolean).join(' ')
  }

  /** The brand mark, `size` px square, with its top-left at (x, y). No-op without a mark path. */
  private drawMark(x: number, y: number, size: number, color: string) {
    if (!this.mark) return
    const { ctx } = this
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(size / 28, size / 28)
    ctx.fillStyle = color
    ctx.fill(this.mark, 'evenodd')
    ctx.restore()
  }

  private roundRect(x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string) {
    const { ctx } = this
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fillStyle = fill
    ctx.fill()
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = Math.max(1, this.u * 1.5)
      ctx.stroke()
    }
  }

  /** Splits `text` into lines no wider than `maxWidth`, ending with an ellipsis past `maxLines`. */
  private wrap(text: string, maxWidth: number, maxLines: number) {
    const { ctx } = this
    const lines: string[] = []
    let line = ''
    for (const word of text.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word
      if (ctx.measureText(next).width <= maxWidth || !line) line = next
      else {
        lines.push(line)
        line = word
      }
    }
    if (line) lines.push(line)
    if (lines.length > maxLines) {
      const kept = lines.slice(0, maxLines)
      let last = kept[maxLines - 1]
      while (last && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1)
      kept[maxLines - 1] = `${last.trimEnd()}…`
      return kept
    }
    return lines
  }

  /** A pill on the map: brand on the left, date on the right. */
  private pill(text: string, x: number, y: number, align: 'left' | 'right', withMark = false) {
    const { ctx, u } = this
    ctx.font = this.font(26, 600)
    const markSize = withMark && this.mark ? 30 * u : 0
    const padX = 18 * u
    const gap = markSize ? 10 * u : 0
    const w = padX * 2 + markSize + gap + ctx.measureText(text).width
    const h = 52 * u
    const left = align === 'left' ? x : x - w
    this.roundRect(left, y, w, h, h / 2, `${this.palette.card}e6`, `${this.palette.text}24`)
    if (markSize) this.drawMark(left + padX, y + (h - markSize) / 2, markSize, this.palette.text)
    ctx.fillStyle = this.palette.text
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, left + padX + markSize + gap, y + h / 2 + u)
  }

  /** Brand, date and basemap credit over the map. */
  drawMapChrome(date: string, credit: string) {
    const { ctx, u } = this
    const margin = 32 * u
    const brand = this.brandName()
    if (brand) this.pill(brand, margin, margin, 'left', true)
    this.pill(date, this.layout.width - margin, margin, 'right')
    ctx.font = this.font(16)
    ctx.fillStyle = `${this.palette.text}99`
    ctx.textAlign = 'right'
    ctx.textBaseline = 'alphabetic'
    ctx.fillText(credit, this.layout.width - 16 * u, this.mapHeight - 14 * u)
  }

  /** The caption band under the map: chapter headline, summary and story progress. */
  drawBand(script: VideoScript, segment: VideoSegment, time: number) {
    const { ctx, u, palette } = this
    const { width, height, band } = this.layout
    const top = height - band
    ctx.fillStyle = palette.card
    ctx.fillRect(0, top, width, band)
    ctx.fillStyle = `${palette.text}14`
    ctx.fillRect(0, top, width, Math.max(1, u * 1.5))

    const pad = 48 * u
    // The end card fades in over the last caption, so the band doesn't blank first.
    const chapter = segment.kind === 'outro' ? script.segments.findLast((part) => part.kind === 'chapter')?.chapter : segment.chapter
    if (chapter) {
      let x = pad
      const titleY = top + pad + 24 * u
      const icon = this.icons.get(chapter.id)
      if (icon && chapter.icon) {
        const iconH = 40 * u
        const iconW = (iconH * chapter.icon.default.width) / chapter.icon.default.height
        ctx.drawImage(icon, x, titleY - iconH / 2, iconW, iconH)
        x += iconW + 16 * u
      } else {
        ctx.beginPath()
        ctx.arc(x + 10 * u, titleY, 10 * u, 0, Math.PI * 2)
        ctx.fillStyle = this.color(chapter.color)
        ctx.fill()
        x += 36 * u
      }
      ctx.font = this.font(44, 700)
      ctx.fillStyle = palette.text
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.fillText(chapter.title, x, titleY + 2 * u)

      ctx.font = this.font(30)
      ctx.fillStyle = palette.textSecondary
      ctx.textBaseline = 'top'
      const lineHeight = 42 * u
      const room = band - pad * 2 - 64 * u - 40 * u
      const lines = this.wrap(chapter.summary, width - pad * 2, Math.max(1, Math.floor(room / lineHeight)))
      lines.forEach((line, index) => ctx.fillText(line, pad, titleY + 44 * u + index * lineHeight))
    }
    this.drawProgress(script, time, pad, height - pad * 0.75 - 10 * u, width - pad * 2)
  }

  /** One bar per chapter in its color, lit up to the current moment. */
  private drawProgress(script: VideoScript, time: number, x: number, y: number, w: number) {
    const { u } = this
    const parts = script.segments.filter((segment) => segment.kind === 'chapter')
    const total = parts.reduce((sum, part) => sum + part.duration, 0)
    const gap = 6 * u
    const h = 10 * u
    let left = x
    for (const part of parts) {
      const partW = (part.duration / total) * (w - gap * (parts.length - 1))
      const color = part.chapter ? this.color(part.chapter.color) : this.palette.primary
      this.roundRect(left, y, partW, h, h / 2, `${color}40`)
      const filled = Math.min(1, Math.max(0, (time - part.start) / part.duration))
      if (filled > 0) this.roundRect(left, y, Math.max(h, partW * filled), h, h / 2, color)
      left += partW + gap
    }
  }

  /** Full-frame title card, fading out at the end of the intro. */
  drawIntro(segment: VideoSegment, time: number) {
    const alpha = Math.min(1, Math.max(0, (segment.start + segment.duration - time) / FADE_S))
    if (alpha <= 0) return
    const { ctx, u, palette, story } = this
    const { width, height } = this.layout
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.fillStyle = `${palette.background}eb`
    ctx.fillRect(0, 0, width, height)

    const pad = 80 * u
    let y = height * (this.aspect === '9:16' ? 0.3 : 0.22)
    const brand = this.brandName()
    if (brand) {
      this.drawMark(pad, y, 48 * u, palette.text)
      ctx.font = this.font(30, 600)
      ctx.fillStyle = palette.textSecondary
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.fillText(brand, pad + (this.mark ? 64 * u : 0), y + 25 * u)
    }

    y += 150 * u
    ctx.font = this.font(96, 700)
    ctx.fillStyle = palette.text
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    const title = story.title ?? ''
    ctx.fillText(title, pad, y)
    if (story.badge) {
      ctx.font = this.font(72)
      ctx.fillText(story.badge.symbol, pad + this.measure(title, 96, 700) + 24 * u, y - 4 * u)
    }
    if (story.subtitle) {
      y += 60 * u
      ctx.font = this.font(34)
      ctx.fillStyle = palette.textSecondary
      ctx.fillText(story.subtitle, pad, y)
    }

    const stats = (story.stats ?? []).slice(0, 4)
    if (stats.length > 0) {
      const columns = this.aspect === '16:9' ? stats.length : 2
      const colW = (width - pad * 2) / columns
      y += 120 * u
      stats.forEach((stat, index) => {
        const x = pad + (index % columns) * colW
        const rowY = y + Math.floor(index / columns) * 150 * u
        ctx.font = this.font(68, 700)
        ctx.fillStyle = stat.color ? this.color(stat.color) : palette.text
        ctx.fillText(stat.value, x, rowY)
        ctx.font = this.font(28)
        ctx.fillStyle = palette.textSecondary
        ctx.fillText(stat.label, x, rowY + 44 * u)
      })
    }
    ctx.restore()
  }

  /** Full-frame end card: the brand wordmark, product, tagline and URL fade in over a dimmed map. */
  drawOutro(segment: VideoSegment, time: number) {
    const local = time - segment.start
    const backdrop = clamp01(local / FADE_S)
    if (backdrop <= 0) return
    const content = easeInOut(clamp01((local - OUTRO_CONTENT_DELAY_S) / OUTRO_CONTENT_FADE_S))
    const { ctx, u, palette, branding } = this
    const { width, height } = this.layout
    ctx.save()
    ctx.globalAlpha = backdrop
    ctx.fillStyle = `${palette.background}f2`
    ctx.fillRect(0, 0, width, height)
    ctx.globalAlpha = content

    const logoW = 520 * u
    const logoH = (logoW * 34) / 140
    const cx = width / 2
    let y = height / 2 - 160 * u
    if (this.wordmark.length > 0) {
      this.drawWordmark(cx - logoW / 2, y, logoW, palette.text)
      y += logoH + 110 * u
    } else if (this.brandName()) {
      ctx.font = this.font(64, 700)
      ctx.fillStyle = palette.text
      ctx.textAlign = 'center'
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(this.brandName(), cx, y + logoH)
      y += logoH + 110 * u
    }
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    if (branding.product) {
      ctx.font = this.font(52, 700)
      ctx.fillStyle = palette.text
      ctx.fillText(branding.product, cx, y)
      y += 60 * u
    }
    if (branding.tagline) {
      ctx.font = this.font(32)
      ctx.fillStyle = palette.textSecondary
      for (const line of this.wrap(branding.tagline, width - 160 * u, 2)) {
        ctx.fillText(line, cx, y)
        y += 44 * u
      }
    }
    if (branding.url) {
      y += 40 * u
      ctx.font = this.font(34, 600)
      ctx.fillStyle = palette.primary
      ctx.fillText(branding.url, cx, y)
    }
    ctx.restore()
  }

  /** The brand wordmark, `width` px wide, with its top-left at (x, y). */
  private drawWordmark(x: number, y: number, width: number, color: string) {
    const { ctx } = this
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(width / 140, width / 140)
    ctx.fillStyle = color
    this.wordmark.forEach((path, index) => ctx.fill(path, index === 0 ? 'evenodd' : 'nonzero'))
    ctx.restore()
  }

  private measure(text: string, size: number, weight: number) {
    this.ctx.font = this.font(size, weight)
    return this.ctx.measureText(text).width
  }
}
