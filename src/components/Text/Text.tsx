import { List, Text as MantineText } from '@mantine/core'
import { useBrand } from '../../ThemeProvider'
import { token } from '../../theme'

/** Block type / type-scale step. */
export type TextVariant = 'small' | 'body' | 'medium' | 'title' | 'large' | 'h1' | 'h2' | 'h3'
/** Named palette color (plus `default`, the variant's natural color). */
export type TextColor = 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error'
/** List rendering: unordered bullets or an ordered number list. */
export type TextList = 'bullet' | 'number'
/** Font weight, combinable with any variant. */
export type TextWeight = 'regular' | 'medium' | 'semibold' | 'bold'

const WEIGHTS: Record<TextWeight, number> = { regular: 400, medium: 500, semibold: 600, bold: 700 }

export interface TextBlockProps {
  /** Block type / type-scale step. */
  variant?: TextVariant
  /** Text color, from the named palette. */
  color?: TextColor
  /** Font weight. Omit for the variant's own: regular for body sizes, bold for titles and headings. */
  weight?: TextWeight
  /** Italic. */
  italic?: boolean
  /** Underline. */
  underline?: boolean
  /** Render as a list of `items` (bullets or numbers) instead of a paragraph. */
  list?: TextList
  /** The text for a paragraph block. */
  text?: string
  /** The items for a list block. */
  items?: string[]
}

const DEFAULT_TEXT =
  'The quick brown fox jumps over the lazy dog, carrying the supporting context that sits alongside the other components.'
const DEFAULT_ITEMS = ['First item in the list', 'Second item in the list', 'Third item in the list']

const COLORS: Record<Exclude<TextColor, 'default'>, string> = {
  // "Secondary" here is the muted secondary *text* color (labels, captions, meta),
  // i.e. the `textSecondary` token — not the purple brand `secondary`.
  secondary: token.textSecondary,
  primary: token.primary,
  success: token.success,
  warning: token.warning,
  error: token.error,
}

interface VariantStyle {
  /** Mantine font-size token (when the size is one of the scale tokens). */
  fz?: string
  /** Explicit font-size (for headings / display sizes). */
  fontSize?: string
  weight: number
  lh: number
  ls?: string
  defaultColor: string
  maw?: number
  /** Semantic heading tag, when applicable. */
  tag?: 'h1' | 'h2' | 'h3'
}

function variantStyle(variant: TextVariant, editorial: boolean): VariantStyle {
  switch (variant) {
    case 'small':
      return { fz: 'sm', weight: 400, lh: 1.5, defaultColor: token.text }
    case 'medium':
      return { fz: 'lg', weight: 400, lh: 1.5, defaultColor: token.text }
    case 'title':
      return { fontSize: '1.5rem', weight: editorial ? 800 : 700, lh: 1.2, ls: editorial ? '-0.01em' : undefined, defaultColor: token.text }
    case 'large':
      return { fontSize: '1.375rem', weight: 400, lh: 1.4, defaultColor: token.text }
    case 'h1':
      return { fontSize: 'clamp(1.875rem, 4vw, 2.5rem)', weight: 800, lh: 1.1, ls: '-0.01em', defaultColor: token.text, tag: 'h1' }
    case 'h2':
      return { fontSize: '1.5rem', weight: editorial ? 800 : 700, lh: 1.2, ls: editorial ? '-0.01em' : undefined, defaultColor: token.text, tag: 'h2' }
    case 'h3':
      return { fontSize: '1.25rem', weight: 700, lh: 1.3, defaultColor: token.text, tag: 'h3' }
    case 'body':
    default:
      return { fz: 'md', weight: 400, lh: editorial ? 1.65 : 1.55, defaultColor: token.text, maw: editorial ? 640 : undefined }
  }
}

/**
 * A text block covering the design system's type scale (`small`–`large`) and
 * heading levels (`h1`–`h3`), rendered as a paragraph or as a bullet / number
 * list. Supports bold, italic and the named palette colors. Typography restyles
 * per brand (Editorial sets headings bolder and tighter); all colors come from
 * our tokens.
 */
export function TextBlock({
  variant = 'body',
  color = 'default',
  weight,
  italic = false,
  underline = false,
  list,
  text = DEFAULT_TEXT,
  items = DEFAULT_ITEMS,
}: TextBlockProps) {
  const { brand } = useBrand()
  const editorial = brand === 'editorial'
  const s = variantStyle(variant, editorial)

  const c = color === 'default' ? s.defaultColor : COLORS[color]
  const fw = weight ? WEIGHTS[weight] : s.weight
  const typeStyle = {
    fontSize: s.fontSize,
    lineHeight: s.lh,
    letterSpacing: s.ls,
    fontStyle: italic ? ('italic' as const) : undefined,
    textDecoration: underline ? ('underline' as const) : undefined,
  }

  if (list) {
    return (
      <List
        type={list === 'number' ? 'ordered' : 'unordered'}
        c={c}
        fz={s.fz}
        fw={fw}
        spacing={6}
        style={typeStyle}
      >
        {items.map((item, i) => (
          <List.Item key={i}>{item}</List.Item>
        ))}
      </List>
    )
  }

  return (
    <MantineText component={s.tag ?? 'p'} c={c} fz={s.fz} fw={fw} maw={s.maw} m={0} style={typeStyle}>
      {text}
    </MantineText>
  )
}
