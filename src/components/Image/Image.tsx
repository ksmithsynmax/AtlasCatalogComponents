import { Box, Image as MantineImage, Stack, Text } from '@mantine/core'
import { Image01 } from '@untitledui/icons'
import { useBrand } from '../../ThemeProvider'
import { brands, token } from '../../theme'

export interface ImageBlockProps {
  /** Image source. When omitted, the empty "drop an image" placeholder shows. */
  src?: string
  /** Alt text for the image. */
  alt?: string
  /** Optional caption below the image (italic in Editorial). */
  caption?: string
  /** Placeholder label shown when there is no `src`. */
  emptyLabel?: string
}

const BORDER = 'var(--mantine-color-default-border)'

/**
 * An image block with an optional caption. The frame follows the active brand's
 * radius (Atlas rounded, Editorial square). With no `src` it renders a dashed
 * drop placeholder; colors come from our tokens.
 */
export function ImageBlock({ src, alt = '', caption, emptyLabel = 'No image yet' }: ImageBlockProps) {
  const { brand } = useBrand()
  const editorial = brand === 'editorial'
  const radius = brands[brand].radii.card

  return (
    <Stack gap={8}>
      {src ? (
        <MantineImage src={src} alt={alt} radius={radius} fit="cover" />
      ) : (
        <Box
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            minHeight: 200,
            padding: 16,
            border: `1px dashed ${BORDER}`,
            borderRadius: radius,
          }}
        >
          <Box c={token.textSecondary} style={{ display: 'flex', opacity: 0.7 }} aria-hidden>
            <Image01 size={24} />
          </Box>
          <Text fz="sm" c={token.textSecondary}>
            {emptyLabel}
          </Text>
        </Box>
      )}
      {caption && (
        <Text fz="sm" c={token.textSecondary} fs={editorial ? 'italic' : undefined}>
          {caption}
        </Text>
      )}
    </Stack>
  )
}
