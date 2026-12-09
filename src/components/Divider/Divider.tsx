import { Divider as MantineDivider } from '@mantine/core'
import { useBrand } from '../../ThemeProvider'
import { token } from '../../theme'

/** `thin`: a 1px line between related content. `thick`: a 2px rule that closes a section. */
export type DividerVariant = 'thin' | 'thick'
/** `default`: the text color. `secondary`: the muted secondary-text color. */
export type DividerColor = 'default' | 'secondary'

export interface DividerProps {
  /** Omit for the brand's default: thin in Atlas, thick in Editorial. */
  variant?: DividerVariant
  /** Rule color: the default text color, or the muted secondary color. */
  color?: DividerColor
}

/** A horizontal rule in one of two weights. Colors come from our tokens. */
export function Divider({ variant, color = 'default' }: DividerProps) {
  const { brand } = useBrand()
  const thick = (variant ?? (brand === 'editorial' ? 'thick' : 'thin')) === 'thick'
  const lineColor = color === 'secondary' ? token.textSecondary : token.text

  return <MantineDivider my="sm" size={thick ? 2 : 1} color={lineColor} />
}
