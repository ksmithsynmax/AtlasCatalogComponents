import {
  Button,
  Container,
  Group,
  SegmentedControl,
  Stack,
  Title,
  useMantineColorScheme,
} from '@mantine/core'
import { useBrand } from './ThemeProvider'
import { brandOrder, brands } from './theme'
import { ColorPalette } from './components/ColorPalette'
import { Header } from './components/Header'

function App() {
  const { toggleColorScheme } = useMantineColorScheme()
  const { brand, setBrand } = useBrand()

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Group justify="space-between" align="center">
          <Title order={1}>Catalog Components</Title>
          <Group>
            <SegmentedControl
              value={brand}
              onChange={(v) => setBrand(v as typeof brand)}
              data={brandOrder.map((id) => ({
                value: id,
                label: brands[id].label,
              }))}
            />
            <Button variant="default" onClick={toggleColorScheme}>
              Toggle color scheme
            </Button>
          </Group>
        </Group>

        <ColorPalette />

        <Header
          category="Maritime · Vessel of interest"
          title="Untitled vessel"
          description="Bottom line up front. Name a vessel in chat and Atlas replaces this with the takeaway on its path, dark events and deception."
        />
      </Stack>
    </Container>
  )
}

export default App
