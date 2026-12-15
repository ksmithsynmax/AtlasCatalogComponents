// Select, Switch, Textarea are only used by the hidden Narrator controls (see below).
import { Modal, Progress, SegmentedControl } from '@mantine/core'
import { Button } from '../../../Button'
import { Download01, RefreshCw01 } from '@untitledui/icons'
import { useEffect, useMemo, useRef, useState } from 'react'
import { brandAtlasPalette, type AtlasScheme } from '../../../Map/_mapTheme'
import { useBrand } from '../../../../ThemeProvider'
import { canExportVideo, createVideoComposer, exportPlaybackVideo, type VideoPlayback } from './exportVideo'
import { defaultNarration, narrationAvailable, NARRATOR_VOICES } from './narration'
import { VIDEO_LAYOUTS, type VideoAspect, type VideoBranding } from './overlays'
import classes from './VideoExportDialog.module.css'

const ASPECTS: { value: VideoAspect; label: string }[] = [
  { value: '1:1', label: 'Square' },
  { value: '16:9', label: 'Landscape' },
  { value: '9:16', label: 'Vertical' },
]
const LENGTHS = ['20', '30', '60']
/** Seconds into the video the preview shows: the title card, fully faded in. */
const COVER_TIME = 1.5

type Render =
  | { state: 'setup' }
  | { state: 'rendering'; stage: 'voicing' | 'rendering'; progress: number }
  | { state: 'done'; url: string; blob: Blob; narrated: boolean }
  | { state: 'error'; message: string }

export interface VideoExportDialogProps {
  opened: boolean
  onClose: () => void
  playback: VideoPlayback
  branding: VideoBranding
  scheme: AtlasScheme
}

/** Renders the playback as a captioned MP4 for social posts: pick a format and length, render, preview, download. */
export function VideoExportDialog({ opened, onClose, playback, branding, scheme }: VideoExportDialogProps) {
  const { brand } = useBrand()
  const palette = useMemo(() => brandAtlasPalette(brand, scheme), [brand, scheme])
  const [aspect, setAspect] = useState<VideoAspect>('1:1')
  const [seconds, setSeconds] = useState('30')
  const [render, setRender] = useState<Render>({ state: 'setup' })
  // Each result remembers the settings it was made for, so a changed setting shows as loading.
  const [covers, setCovers] = useState<Record<string, string>>({})
  const [support, setSupport] = useState<Partial<Record<VideoAspect, boolean>>>({})
  const abort = useRef<AbortController | null>(null)
  const layout = VIDEO_LAYOUTS[aspect]
  const coverKey = `${aspect}|${seconds}|${scheme}|${brand}`
  const cover = covers[coverKey] ?? null
  const supported = support[aspect] ?? null

  const [narrationReady, setNarrationReady] = useState<boolean | null>(null)
  // On by default once a key is found; null until the user chooses.
  // The setters below are only used by the hidden Narrator controls (see below).
  const [narrateChoice] = useState<boolean | null>(null)
  const narrating = Boolean(narrationReady && (narrateChoice ?? true))
  const [voiceId] = useState(NARRATOR_VOICES[0].value)
  const slots = useMemo(() => defaultNarration(playback, playback.chapters ?? [], branding), [playback, branding])
  const [edits] = useState<Record<number, string>>({})
  const lines = slots.map((slot, index) => edits[index] ?? slot.text)

  useEffect(() => {
    if (opened && narrationReady === null) narrationAvailable().then(setNarrationReady)
  }, [opened, narrationReady])

  useEffect(() => {
    if (!opened || support[aspect] !== undefined) return
    canExportVideo(aspect).then((ok) => setSupport((known) => ({ ...known, [aspect]: ok })))
  }, [opened, aspect, support])

  useEffect(() => {
    if (!opened || render.state !== 'setup' || covers[coverKey]) return
    let stale = false
    ;(async () => {
      const composer = await createVideoComposer(playback, { aspect, seconds: Number(seconds), scheme, palette, branding })
      try {
        await composer.drawAt(COVER_TIME)
        const url = composer.canvas.toDataURL('image/jpeg', 0.85)
        if (!stale) setCovers((known) => ({ ...known, [coverKey]: url }))
      } finally {
        composer.destroy()
      }
    })().catch(() => {})
    return () => {
      stale = true
    }
  }, [opened, render.state, covers, coverKey, playback, aspect, seconds, scheme, palette, branding])

  useEffect(() => {
    if (render.state !== 'done') return
    return () => URL.revokeObjectURL(render.url)
  }, [render])

  const start = async () => {
    const controller = new AbortController()
    abort.current = controller
    setRender({ state: 'rendering', stage: narrating ? 'voicing' : 'rendering', progress: 0 })
    try {
      const blob = await exportPlaybackVideo(playback, {
        aspect,
        seconds: Number(seconds),
        scheme,
        palette,
        branding,
        narration: narrating ? { lines, voiceId } : undefined,
        signal: controller.signal,
        onStage: (stage) => setRender({ state: 'rendering', stage, progress: 0 }),
        onProgress: (progress) => setRender({ state: 'rendering', stage: 'rendering', progress }),
      })
      setRender({ state: 'done', blob, url: URL.createObjectURL(blob), narrated: narrating })
    } catch (error) {
      if (controller.signal.aborted) setRender({ state: 'setup' })
      else setRender({ state: 'error', message: error instanceof Error ? error.message : String(error) })
    } finally {
      abort.current = null
    }
  }

  const close = () => {
    abort.current?.abort()
    setRender({ state: 'setup' })
    onClose()
  }

  const fileName = `${slug(playback.title ?? 'playback')}-${aspect.replace(':', 'x')}.mp4`

  return (
    <Modal
      opened={opened}
      onClose={close}
      size={560}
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
      title={<span className={classes.title}>Create video</span>}
    >
      <div className={classes.frame}>
        <div
          className={classes.screen}
          data-wide={layout.width > layout.height || undefined}
          style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
        >
          {render.state === 'done' ? (
            // Narrated videos wait for a click, since browsers block autoplay with sound.
            <video className={classes.media} src={render.url} controls autoPlay={!render.narrated} muted={!render.narrated} loop playsInline />
          ) : cover ? (
            <img className={classes.media} src={cover} alt="Video cover" />
          ) : (
            <div className={classes.loading}>Preparing preview…</div>
          )}
        </div>
      </div>

      {render.state === 'setup' && (
        <>
          <div className={classes.field}>
            <span className={classes.label}>Format</span>
            <SegmentedControl
              fullWidth
              value={aspect}
              onChange={(value) => setAspect(value as VideoAspect)}
              data={ASPECTS}
            />
          </div>
          <div className={classes.field}>
            <span className={classes.label}>Length</span>
            <SegmentedControl
              fullWidth
              value={seconds}
              onChange={setSeconds}
              data={LENGTHS.map((value) => ({ value, label: `${value} s` }))}
            />
          </div>
          {/* Narrator controls hidden for now — no TTS proxy wired up yet.
          <div className={classes.field}>
            <div className={classes.labelRow}>
              <span className={classes.label}>Narrator</span>
              <Switch
                size="sm"
                checked={narrating}
                disabled={!narrationReady}
                onChange={(event) => setNarrateChoice(event.currentTarget.checked)}
                aria-label="Narrator"
              />
            </div>
            {narrationReady === false && (
              <span className={classes.hint}>
                Narration needs a text-to-speech proxy. Point <code>/api/tts</code> at a provider such as ElevenLabs to enable it; the video
                renders silently without one.
              </span>
            )}
            {narrating && (
              <>
                <Select data={NARRATOR_VOICES} value={voiceId} onChange={(value) => value && setVoiceId(value)} allowDeselect={false} />
                <div className={classes.script}>
                  {slots.map((slot, index) => (
                    <Textarea
                      key={index}
                      label={slot.label}
                      value={lines[index]}
                      onChange={(event) => setEdits({ ...edits, [index]: event.currentTarget.value })}
                      autosize
                      minRows={1}
                      maxRows={4}
                      size="xs"
                    />
                  ))}
                </div>
                <span className={classes.hint}>
                  {characters} characters, about as many ElevenLabs credits. Lines already voiced are reused for free.
                  {Object.keys(edits).length > 0 && (
                    <>
                      {' '}
                      <button type="button" className={classes.link} onClick={() => setEdits({})}>
                        Reset script
                      </button>
                    </>
                  )}
                </span>
              </>
            )}
          </div>
          */}
          {supported === false && (
            <p className={classes.error}>This browser can't encode H.264 video at this size. Try Chrome or Edge.</p>
          )}
          <div className={classes.footer}>
            <Button variant="default" onClick={close}>
              Cancel
            </Button>
            <Button onClick={start} disabled={!supported}>
              Render video
            </Button>
          </div>
        </>
      )}

      {render.state === 'rendering' && (
        <>
          <div className={classes.field}>
            <span className={classes.label}>
              {render.stage === 'voicing' ? 'Recording narration…' : `Rendering · ${Math.round(render.progress * 100)}%`}
            </span>
            <Progress
              value={render.stage === 'voicing' ? 100 : render.progress * 100}
              animated={render.progress < 1}
            />
            <span className={classes.hint}>Keep this tab open. Frames are drawn faster than real time.</span>
          </div>
          <div className={classes.footer}>
            <Button variant="default" onClick={() => abort.current?.abort()}>
              Cancel
            </Button>
          </div>
        </>
      )}

      {render.state === 'done' && (
        <>
          <p className={classes.hint}>
            {fileName} · {(render.blob.size / 1e6).toFixed(1)} MB
          </p>
          <div className={classes.footer}>
            <Button variant="default" leftSection={<RefreshCw01 size={16} />} onClick={() => setRender({ state: 'setup' })}>
              Change settings
            </Button>
            <Button component="a" href={render.url} download={fileName} leftSection={<Download01 size={16} />}>
              Download MP4
            </Button>
          </div>
        </>
      )}

      {render.state === 'error' && (
        <>
          <p className={classes.error}>The video couldn't be rendered: {render.message}</p>
          <div className={classes.footer}>
            <Button variant="default" onClick={() => setRender({ state: 'setup' })}>
              Back
            </Button>
          </div>
        </>
      )}
    </Modal>
  )
}

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
