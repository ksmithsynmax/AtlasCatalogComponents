import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ActionIcon, Group, Text, TextInput, Textarea, type MantineColor } from '@mantine/core'
import { Edit05 } from '@untitledui/icons'

export interface EditableTextProps {
  value: string
  onChange?: (value: string) => void
  multiline?: boolean
  /** Rendered element for the reading state, e.g. an `h3` or `p`. */
  component?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div'
  fz?: string | number
  fw?: number
  c?: MantineColor
  style?: CSSProperties
  'aria-label': string
}

/** A Mantine field with a pencil beside the copy; click it to type. Keeps its own local state. */
export function EditableText({
  value,
  onChange,
  multiline = false,
  component = 'div',
  fz,
  fw,
  c,
  style,
  'aria-label': ariaLabel,
}: EditableTextProps) {
  const [text, setText] = useState(value)
  const [open, setOpen] = useState(false)
  const draft = useRef(text)

  useEffect(() => {
    setText(value)
  }, [value])

  const openEditor = () => {
    draft.current = text
    setOpen(true)
  }

  const commit = () => {
    setText(draft.current)
    onChange?.(draft.current)
    setOpen(false)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      return
    }
    if (event.key === 'Enter' && !multiline) {
      event.preventDefault()
      commit()
    }
  }

  if (open) {
    const common = {
      defaultValue: text,
      autoFocus: true,
      'aria-label': ariaLabel,
      onChange: (event: { currentTarget: { value: string } }) => {
        draft.current = event.currentTarget.value
      },
      onBlur: commit,
      onKeyDown,
    }
    return multiline ? (
      <Textarea {...common} autosize minRows={2} styles={{ input: { fontSize: fz, fontWeight: fw } }} />
    ) : (
      <TextInput {...common} styles={{ input: { fontSize: fz, fontWeight: fw } }} />
    )
  }

  return (
    <Group gap={6} wrap="nowrap" align="flex-start">
      <Text component={component} m={0} fz={fz} fw={fw} c={c} style={style}>
        {text}
      </Text>
      <ActionIcon
        variant="subtle"
        color="gray"
        size="sm"
        aria-label={`Edit ${ariaLabel}`}
        onClick={openEditor}
      >
        <Edit05 size={14} />
      </ActionIcon>
    </Group>
  )
}
