import { Edit05 } from '@untitledui/icons'
import { AXIS_TICK } from './chartTheme'

/** Pencil affordance shown next to editable labels in the charts' "edit" state. */
const PENCIL_COLOR = 'var(--color-text-secondary)'

/**
 * Inline pencil for HTML/Mantine contexts (card title, legend labels). It marks
 * the adjacent text as editable; it is decorative here (no handler) since these
 * stories only demonstrate the edit *state*.
 */
export function EditPencil({ size = 13 }: { size?: number }) {
  return <Edit05 width={size} height={size} style={{ color: PENCIL_COLOR, flexShrink: 0 }} aria-hidden />
}

interface EditableAxisTickProps {
  /** Which axis this tick belongs to — drives pencil placement and text anchor. */
  axis: 'x' | 'y'
  /** Formats numeric tick values (e.g. `kFormat`, `moneyFormat`). */
  formatter?: (value: number) => string
  /** Injected by Recharts when used as the `tick` element. */
  x?: number
  y?: number
  payload?: { value: string | number }
}

const ICON = 11
const GAP = 3
/** Rough text width so the pencil can sit beside the label without measuring. */
const charWidth = (label: string) => label.length * 6.5

/**
 * A Recharts custom tick that draws the tick label plus a pencil, for the edit
 * state. On the Y axis the pencil sits to the left of the (right-aligned) value;
 * on the X axis it sits to the right of the centered category label.
 */
export function EditableAxisTick({ axis, formatter, x = 0, y = 0, payload }: EditableAxisTickProps) {
  const raw = payload?.value
  const label = typeof raw === 'number' && formatter ? formatter(raw) : String(raw ?? '')
  const width = charWidth(label)
  const fill = AXIS_TICK.fill
  const fontSize = AXIS_TICK.fontSize

  if (axis === 'y') {
    return (
      <g>
        <text x={x} y={y} dy={4} textAnchor="end" fill={fill} fontSize={fontSize}>
          {label}
        </text>
        <g style={{ color: PENCIL_COLOR }} transform={`translate(${x - width - GAP - ICON}, ${y - ICON / 2})`}>
          <Edit05 width={ICON} height={ICON} />
        </g>
      </g>
    )
  }

  return (
    <g>
      <text x={x} y={y} dy={12} textAnchor="middle" fill={fill} fontSize={fontSize}>
        {label}
      </text>
      <g style={{ color: PENCIL_COLOR }} transform={`translate(${x + width / 2 + GAP}, ${y + 13 - ICON})`}>
        <Edit05 width={ICON} height={ICON} />
      </g>
    </g>
  )
}
