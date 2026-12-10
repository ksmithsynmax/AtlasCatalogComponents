import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box, Paper, SimpleGrid, Text } from '@mantine/core'
import { logos } from './logos'

/** A themed gallery of every registered logo; restyles with the Brand/Scheme toolbar. */
function LogoGallery() {
  if (logos.length === 0) {
    return (
      <Paper withBorder bg="var(--color-card)" p={32}>
        <Text c="var(--color-text-secondary)" ta="center">
          No logos yet — add a logo component to <code>src/logos</code> and register it in{' '}
          <code>logos.ts</code> to see it here.
        </Text>
      </Paper>
    )
  }
  return (
    <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing={16}>
      {logos.map(({ name, Component }) => (
        <Paper key={name} withBorder bg="var(--color-card)" p={24}>
          <Box style={{ color: 'var(--color-text)', display: 'flex', justifyContent: 'center' }}>
            <Component height={40} />
          </Box>
        </Paper>
      ))}
    </SimpleGrid>
  )
}

const meta = {
  title: 'Logos/Overview',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj

/** All logos in the catalog. Empty until the first one is added. */
export const Gallery: Story = { render: () => <LogoGallery /> }
