import { SegmentedControl, type SegmentedControlProps, type SegmentedControlOption } from './SegmentedControl'

/**
 * TEMPORARY / BACK-COMPAT — `ButtonGroup` is the old name for the single-select
 * segmented control. It now forwards to {@link SegmentedControl} so existing
 * dashboards keep working; prefer `SegmentedControl` (single-select) or
 * `FilterGroup` (multi-select) in new code.
 */
export type ButtonGroupOption = SegmentedControlOption
export type ButtonGroupProps = SegmentedControlProps

export function ButtonGroup(props: ButtonGroupProps) {
  return <SegmentedControl {...props} />
}
