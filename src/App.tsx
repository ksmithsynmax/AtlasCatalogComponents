import { Center, Stack, Title } from '@mantine/core'
import { WelcomeCard } from './components/WelcomeCard'

function App() {
  return (
    <Center mih="100vh" p="xl">
      <Stack align="center" gap="xl">
        <Title order={1}>Atlas Catalog Components</Title>
        <WelcomeCard
          title="Atlas Catalog"
          description="A starter component built with Mantine and documented in Storybook."
        />
      </Stack>
    </Center>
  )
}

export default App
