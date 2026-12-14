import { TextInput, type TextInputProps } from '@mantine/core'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * text input don't break. Some of these may not be part of the long-term system.
 *
 * A thin wrapper over Mantine's `TextInput`. It carries no colors of its own — the
 * radius and surface come from the brand theme (square in Editorial, rounded in
 * Atlas) and all states resolve to palette tokens, so it restyles per Brand /
 * scheme. Props pass straight through, so it stays a drop-in.
 */
export type InputProps = TextInputProps

export function Input(props: InputProps) {
  return <TextInput {...props} />
}
