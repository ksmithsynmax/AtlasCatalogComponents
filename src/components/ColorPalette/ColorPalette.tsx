import {
  Box,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
  useComputedColorScheme,
} from '@mantine/core'
import { useBrand } from '../../ThemeProvider'
import { brands } from '../../theme'

interface Swatch {
  label: string
  value: string
  /** Border helps light swatches stay visible on light surfaces */
  bordered?: boolean
}

/**
 * Visual reference of the Atlas V2 palette for the active color scheme.
 * Mirrors the design-system palette sheet.
 */
export function ColorPalette() {
  const scheme = useComputedColorScheme('dark')
  const { brand, colors } = useBrand()
  const c = colors[scheme]

  const swatches: Swatch[] = [
    { label: 'Background', value: c.background, bordered: true },
    { label: 'Card', value: c.card, bordered: true },
    { label: 'Primary', value: c.primary },
    { label: 'Secondary', value: c.secondary },
    { label: 'Accent 1', value: c.accent1 },
    { label: 'Accent 2', value: c.accent2 },
    { label: 'Accent 3 · Maritime', value: c.maritime },
    { label: 'Success · Energy', value: c.success },
    { label: 'Warning', value: c.warning },
    { label: 'Error', value: c.error },
    { label: 'Text', value: c.text, bordered: true },
    { label: 'Secondary text', value: c.textSecondary },
  ]

  return (
    <Paper p="xl" radius="md" withBorder maw={1040}>
      <Title order={4} mb="lg">
        {brands[brand].label} · {scheme === 'dark' ? 'Dark' : 'Light'} mode
        palette
      </Title>
      <SimpleGrid cols={{ base: 2, xs: 3, sm: 4, md: 6 }} spacing="md">
        {swatches.map((s) => (
          <Stack key={s.label} gap={6}>
            <Box
              style={{
                height: 56,
                borderRadius: 8,
                backgroundColor: s.value,
                border: s.bordered
                  ? '1px solid var(--mantine-color-default-border)'
                  : 'none',
              }}
            />
            <div>
              <Text size="sm" fw={500} lh={1.2}>
                {s.label}
              </Text>
              <Text size="xs" c="dimmed" ff="monospace">
                {s.value.toUpperCase()}
              </Text>
            </div>
          </Stack>
        ))}
      </SimpleGrid>
    </Paper>
  )
}
