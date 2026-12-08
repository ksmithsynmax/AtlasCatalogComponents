import { Badge, Button, Card, Group, Image, Text } from '@mantine/core'
import { notifications } from '@mantine/notifications'

export interface WelcomeCardProps {
  /** Card title */
  title: string
  /** Supporting description text */
  description: string
  /** Badge label shown in the header */
  badge?: string
  /** Label for the primary action button */
  buttonLabel?: string
  /** Image URL shown at the top of the card */
  imageUrl?: string
}

/**
 * An example component built entirely from Mantine primitives.
 * Use it as a template for components in this catalog.
 */
export function WelcomeCard({
  title,
  description,
  badge = 'New',
  buttonLabel = 'Get started',
  imageUrl = 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?auto=format&fit=crop&w=600&q=60',
}: WelcomeCardProps) {
  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder maw={340}>
      <Card.Section>
        <Image src={imageUrl} height={160} alt={title} />
      </Card.Section>

      <Group justify="space-between" mt="md" mb="xs">
        <Text fw={600}>{title}</Text>
        {badge && (
          <Badge color="blue" variant="light">
            {badge}
          </Badge>
        )}
      </Group>

      <Text size="sm" c="dimmed">
        {description}
      </Text>

      <Button
        color="blue"
        fullWidth
        mt="md"
        radius="md"
        onClick={() =>
          notifications.show({
            title: 'Welcome!',
            message: 'Mantine + Storybook are wired up correctly.',
          })
        }
      >
        {buttonLabel}
      </Button>
    </Card>
  )
}
