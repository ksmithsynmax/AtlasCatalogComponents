import { Button, Loader, Stack, Text } from '@mantine/core'
import { AlertCircle } from '@untitledui/icons'
import { token } from '../../theme'

export interface PlaybackPlaceholderProps {
  /** Matches the playback's height so the layout doesn't jump when it loads. */
  height?: number | string
  error?: string | null
  /** Loading message, e.g. "Loading XU HAI 6…". */
  label: string
  onRetry?: () => void
}

/** Stand-in for a `Playback` while its data loads or after it fails. */
export function PlaybackPlaceholder({ height = 600, error, label, onRetry }: PlaybackPlaceholderProps) {
  return (
    <Stack
      align="center"
      justify="center"
      gap={8}
      p={16}
      h={height}
      bg={token.background}
      role={error ? 'alert' : 'status'}
      style={{ border: '1px solid var(--mantine-color-default-border)', borderRadius: 'var(--atlas-radius)', textAlign: 'center' }}
    >
      {error ? <AlertCircle size={20} color={token.error} /> : <Loader size="sm" />}
      <Text fz="sm" c={token.textSecondary}>
        {error ? `Couldn't load the playback. ${error}` : label}
      </Text>
      {error && onRetry && (
        <Button size="xs" variant="light" onClick={onRetry}>
          Try again
        </Button>
      )}
    </Stack>
  )
}
