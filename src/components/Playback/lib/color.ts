import { atlasVar, hexToRgb, type AtlasToken } from '../../Map/_mapTheme'
import type { PlaybackColor } from './types'

/** Exact hex for every Atlas token in the active brand + scheme, from `brandAtlasPalette`. */
export type PlaybackPalette = Record<AtlasToken, string>

const isHex = (color: PlaybackColor): color is `#${string}` => color.startsWith('#')

/** CSS value for a playback color; tokens follow the color scheme via the `--color-*` vars. */
export const playbackCss = (color: PlaybackColor) => (isHex(color) ? color : atlasVar(color))

/** Hex for a playback color, resolving tokens against `palette`. */
export const playbackHex = (color: PlaybackColor, palette: PlaybackPalette) =>
  isHex(color) ? color : palette[color]

/** deck.gl RGBA for a playback color, resolving tokens against `palette`. */
export const playbackRgba = (
  color: PlaybackColor,
  palette: PlaybackPalette,
  alpha = 255,
): [number, number, number, number] => [...hexToRgb(playbackHex(color, palette)), alpha]
