import { Checkbox, Modal, TextInput } from '@mantine/core'
import { Button } from '../../../Button'
import { Download01 } from '@untitledui/icons'
import { useEffect, useMemo, useRef, useState } from 'react'
import { brandAtlasPalette } from '../../../Map/_mapTheme'
import { useBrand } from '../../../../ThemeProvider'
import { formatUtc } from '../../lib/track'
import {
  defaultCaption,
  defaultReportContent,
  drawActivityReport,
  loadFlag,
  loadLockup,
  loadReportImage,
  renderReportMap,
  REPORT_HEIGHT,
  REPORT_MAX_IMAGES,
  REPORT_WIDTH,
  reportPdf,
  reportPng,
  type ActivityReportConfig,
  type ReportAssets,
  type ReportPlayback,
} from './activityReport'
import classes from './ActivityReportDialog.module.css'

export interface ActivityReportDialogProps {
  opened: boolean
  onClose: () => void
  playback: ReportPlayback
  config: ActivityReportConfig
  /** Names the downloaded files, e.g. the vessel name. */
  name?: string
}

type Base = Omit<ReportAssets, 'photos'>

/** Previews the one-page activity report, lets the user pick its images and edit its copy, then downloads it. */
export function ActivityReportDialog({ opened, onClose, playback, config, name = 'activity-report' }: ActivityReportDialogProps) {
  const { brand } = useBrand()
  // The report is always dark, like the marketing posts, but still brand-colored.
  const palette = useMemo(() => brandAtlasPalette(brand, 'dark'), [brand])
  const defaults = useMemo(() => defaultReportContent(playback, config), [playback, config])
  const [title, setTitle] = useState(defaults.title)
  const [subtitle, setSubtitle] = useState(defaults.subtitle)
  const [period, setPeriod] = useState(defaults.period)
  const [picked, setPicked] = useState<string[]>(() => defaults.images.map(({ stop }) => stop.id))
  const [captions, setCaptions] = useState<Record<string, string>>({})
  const [base, setBase] = useState<Base | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [photos, setPhotos] = useState<ReportAssets['photos']>(new Map())
  const [saving, setSaving] = useState<'png' | 'pdf' | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  // Re-render the map when the brand (and so the palette) changes.
  useEffect(() => setBase(null), [palette])

  const imaged = useMemo(() => playback.stops.filter((stop) => stop.image), [playback.stops])
  const images = imaged
    .filter((stop) => picked.includes(stop.id))
    .map((stop) => ({ stop, caption: captions[stop.id] ?? defaultCaption(stop) }))
  const content = { title, subtitle, period, images }

  // The map is the slow part, so it renders once and is kept; copy and image changes redraw instantly.
  useEffect(() => {
    if (!opened || base) return
    let stale = false
    ;(async () => {
      await Promise.all([400, 500, 600, 700].map((weight) => document.fonts.load(`${weight} 20px 'Inter Variable'`)))
      const icons = config.legend.flatMap((item) => (item.icon ? [item.icon.default.url] : []))
      const [map, lockup, flag, legendImages] = await Promise.all([
        renderReportMap(playback, palette),
        loadLockup(config.branding.lockupSvg, palette.text),
        loadFlag(playback.badge),
        Promise.all(icons.map(loadReportImage)),
      ])
      if (!stale) setBase({ map, lockup, flag, legendIcons: new Map(icons.map((url, i) => [url, legendImages[i]])) })
    })().catch((reason: unknown) => {
      if (!stale) setError(reason instanceof Error ? reason.message : String(reason))
    })
    return () => {
      stale = true
    }
  }, [opened, base, playback, config, palette])

  const close = () => {
    setError(null)
    onClose()
  }

  const requested = useRef(new Set<string>())
  const wanted = images.flatMap(({ stop }) => (stop.image ? [stop.image.url] : [])).join('\n')
  useEffect(() => {
    if (!opened) return
    for (const url of wanted.split('\n')) {
      if (!url || requested.current.has(url)) continue
      requested.current.add(url)
      loadReportImage(url).then((image) => setPhotos((known) => new Map(known).set(url, image)))
    }
  }, [opened, wanted])

  const photosReady = images.every(({ stop }) => !stop.image || photos.has(stop.image.url))
  useEffect(() => {
    if (base && photosReady && canvas.current) drawActivityReport(canvas.current, config, content, { ...base, photos }, palette)
  })

  const toggle = (id: string, on: boolean) =>
    setPicked((ids) => (on ? [...ids, id] : ids.filter((item) => item !== id)))

  const download = async (kind: 'png' | 'pdf') => {
    if (!canvas.current) return
    setSaving(kind)
    setError(null)
    try {
      const blob = kind === 'png' ? await reportPng(canvas.current) : await reportPdf(canvas.current)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${slug(name)}-activity-report.${kind}`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (reason) {
      setError(
        reason instanceof DOMException && reason.name === 'SecurityError'
          ? "An image's host doesn't allow exporting it. Remove that image and try again."
          : `The report couldn't be saved: ${reason instanceof Error ? reason.message : String(reason)}`,
      )
    } finally {
      setSaving(null)
    }
  }

  const ready = Boolean(base && photosReady)

  return (
    <Modal
      opened={opened}
      onClose={close}
      size={1040}
      centered
      // Follow the template's brand radius (Atlas rounded, Editorial square) and
      // clip corners, but cap the height and let the body scroll so the footer
      // buttons are never cut off on short viewports.
      styles={{
        content: {
          overflow: 'hidden',
          borderRadius: 'var(--atlas-radius)',
          // Elevated card surface so the modal reads as a panel above the page
          // (the default maps to the page background, which blends in).
          backgroundColor: 'var(--color-card)',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90dvh',
        },
        header: {
          flexShrink: 0,
          backgroundColor: 'var(--color-card)',
          padding: '16px 20px',
          borderBottom: '1px solid var(--mantine-color-default-border)',
        },
        body: { flex: 1, minHeight: 0, overflowY: 'auto', backgroundColor: 'var(--color-card)', padding: 20 },
      }}
      title={<span className={classes.title}>Activity report</span>}
    >
      <div className={classes.layout}>
        <div className={classes.stage}>
          <div className={classes.page} style={{ aspectRatio: `${REPORT_WIDTH} / ${REPORT_HEIGHT}` }}>
            <canvas ref={canvas} className={classes.canvas} hidden={!ready} aria-label={`Preview of ${title}`} />
            {!ready && <div className={classes.loading}>{error ?? 'Drawing the map…'}</div>}
          </div>
        </div>

        <div className={classes.settings}>
          <TextInput label="Title" value={title} onChange={(event) => setTitle(event.currentTarget.value)} size="xs" />
          <TextInput label="Subtitle" value={subtitle} onChange={(event) => setSubtitle(event.currentTarget.value)} size="xs" />
          <TextInput label="Dates" value={period} onChange={(event) => setPeriod(event.currentTarget.value)} size="xs" />

          <div className={classes.field}>
            <span className={classes.label}>Satellite images</span>
            <span className={classes.hint}>
              Up to {REPORT_MAX_IMAGES}, numbered in time order on the map. {images.length} of {REPORT_MAX_IMAGES} picked.
            </span>
            {imaged.length === 0 ? (
              <span className={classes.hint}>This story has no satellite images yet.</span>
            ) : (
              <ul className={classes.images}>
                {imaged.map((stop) => {
                  const on = picked.includes(stop.id)
                  return (
                    <li key={stop.id} className={classes.image} data-on={on || undefined}>
                      <label className={classes.imageRow}>
                        <Checkbox
                          size="xs"
                          checked={on}
                          disabled={!on && images.length >= REPORT_MAX_IMAGES}
                          onChange={(event) => toggle(stop.id, event.currentTarget.checked)}
                          aria-label={`Show the ${formatUtc(stop.t)} image`}
                        />
                        <img className={classes.thumb} src={stop.image!.url} alt="" />
                        <span className={classes.imageText}>
                          <span className={classes.imageTitle}>{stop.place ?? stop.title}</span>
                          <span className={classes.hint}>{formatUtc(stop.t)}</span>
                        </span>
                      </label>
                      {on && (
                        <TextInput
                          size="xs"
                          value={captions[stop.id] ?? defaultCaption(stop)}
                          onChange={(event) => setCaptions({ ...captions, [stop.id]: event.currentTarget.value })}
                          aria-label="Caption"
                        />
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {error && ready && <p className={classes.error}>{error}</p>}
        </div>
      </div>

      <div className={classes.footer}>
        <Button variant="default" onClick={close}>
          Close
        </Button>
        <Button
          variant="default"
          leftSection={<Download01 size={16} />}
          disabled={!ready}
          loading={saving === 'png'}
          onClick={() => download('png')}
        >
          Download PNG
        </Button>
        <Button
          leftSection={<Download01 size={16} />}
          disabled={!ready}
          loading={saving === 'pdf'}
          onClick={() => download('pdf')}
        >
          Download PDF
        </Button>
      </div>
    </Modal>
  )
}

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
