import type { PlaybackChapter, PlaybackStat } from '../../lib/types'
import type { VideoBranding, VideoStory } from './overlays'

/** ElevenLabs premade voices suited to a measured intelligence-briefing read. */
export const NARRATOR_VOICES = [
  { value: 'onwK4e9ZLuTAKqWW03F9', label: 'Daniel · British, news presenter' },
  { value: 'JBFqnCBsd6RMkjVDRZzb', label: 'George · British, warm' },
  { value: 'nPczCjzI2devNBz1zQrb', label: 'Brian · American, deep' },
  { value: 'pqHfZKP75CvOlQylNhV4', label: 'Bill · American, documentary' },
]

/** Seconds into a segment before its line starts: after the title card settles, the camera starts moving, the end card fades in. */
export const NARRATION_LEAD_S = { intro: 0.6, chapter: 0.4, outro: 0.9 } as const
/** Quiet kept after each line before the next segment. */
export const NARRATION_TAIL_S = 0.5

const SAMPLE_RATE = 48000

/** One narrated line per video segment: the title card, each chapter, then the end card. */
export interface NarrationSlot {
  label: string
  text: string
}

const UNITS: Record<string, [string, string]> = {
  d: ['day', 'days'],
  h: ['hour', 'hours'],
  km: ['kilometre', 'kilometres'],
  cm: ['centimetre', 'centimetres'],
  nm: ['nautical mile', 'nautical miles'],
}

/** Rewrites dashboard shorthand ("10 h", "IMO 9211121", "·") into words a voice reads naturally. */
export function speakable(text: string) {
  return text
    .replace(/\s·\s/g, ', ')
    .replace(/(\d[\d,.]*)\s?(km|cm|nm|d|h)\b/g, (_, value: string, unit: string) => {
      const [one, many] = UNITS[unit]
      return `${value} ${value === '1' ? one : many}`
    })
    .replace(/\b\d{5,}\b/g, (digits) => digits.split('').join(' '))
    .replace(/\s+/g, ' ')
    .trim()
}

const sentence = (text: string) => (/[.!?]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`)

const statsLine = (stats: PlaybackStat[]) =>
  stats
    .slice(0, 3)
    .map((stat) => `${stat.value} ${stat.label.toLowerCase()}`)
    .join(', ')

/** A starting script from the story: who it's about and the headline numbers, each chapter's caption, then the brand. */
export function defaultNarration(story: VideoStory, chapters: PlaybackChapter[], branding: VideoBranding): NarrationSlot[] {
  const intro = [story.title, story.subtitle, story.stats?.length ? statsLine(story.stats) : undefined]
    .filter((part): part is string => Boolean(part))
    .map(sentence)
    .join(' ')
  const parts = chapters.length > 0 ? chapters : [{ title: story.title ?? 'Track', summary: '' }]
  const brand = [branding.brand, branding.product].filter(Boolean).join(' ') || 'This map'
  return [
    { label: 'Title card', text: speakable(intro) },
    ...parts.map((chapter) => ({
      label: chapter.title,
      text: speakable([chapter.title, chapter.summary].filter(Boolean).map(sentence).join(' ')),
    })),
    { label: 'End card', text: speakable([brand, branding.tagline].filter(Boolean).map((part) => sentence(part!)).join(' ')) },
  ]
}

/** Whether the dev server has an ElevenLabs key. Narration degrades to a silent video without one. */
export async function narrationAvailable() {
  try {
    const response = await fetch('/api/tts')
    return response.ok && ((await response.json()) as { configured: boolean }).configured
  } catch {
    return false
  }
}

/** Voiced lines by voice and text, so re-rendering an unchanged script doesn't spend credits. */
const voiced = new Map<string, Promise<AudioBuffer>>()

async function voice(text: string, voiceId: string, signal?: AbortSignal) {
  const response = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text, voiceId }),
    signal,
  })
  if (!response.ok) throw new Error(`Narration failed (${response.status}): ${await response.text()}`)
  return new OfflineAudioContext(1, 1, SAMPLE_RATE).decodeAudioData(await response.arrayBuffer())
}

/** Voices each line, or null for blank ones, in order. */
export function voiceNarration(lines: string[], voiceId: string, signal?: AbortSignal) {
  return Promise.all(
    lines.map((line) => {
      const text = line.trim()
      if (!text) return null
      const key = `${voiceId}\n${text}`
      let clip = voiced.get(key)
      if (!clip) {
        clip = voice(text, voiceId, signal)
        voiced.set(key, clip)
        clip.catch(() => voiced.delete(key))
      }
      return clip
    }),
  )
}

/** Lays the voiced lines out on one stereo track as long as the video. */
export async function mixNarration(clips: { buffer: AudioBuffer; at: number }[], duration: number) {
  const context = new OfflineAudioContext(2, Math.ceil(duration * SAMPLE_RATE), SAMPLE_RATE)
  for (const { buffer, at } of clips) {
    const source = context.createBufferSource()
    source.buffer = buffer
    source.connect(context.destination)
    source.start(at)
  }
  return context.startRendering()
}
