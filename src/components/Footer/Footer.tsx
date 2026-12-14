import { Anchor, Box, Group, Text } from '@mantine/core'
import { Mail01 } from '@untitledui/icons'
import { token } from '../../theme'

/**
 * Footer — a full-width site footer: a copyright line on the left and a contact
 * cluster (email + website) on the right. Token-driven (background, border, text,
 * links), so it restyles per Brand / color scheme. Wraps onto two rows on narrow
 * screens.
 */
export interface FooterProps {
  /** Copyright line. Defaults to the current year + SynMax. */
  copyright?: string
  /** Lead-in text before the contact email. */
  contactLabel?: string
  /** Contact email (rendered as a `mailto:` link). */
  email?: string
  /** Website link shown after the email. */
  website?: { label: string; href: string }
  /** Year used in the default copyright line. */
  year?: number
}

const CURRENT_YEAR = new Date().getFullYear()

export function Footer({
  year = CURRENT_YEAR,
  copyright = `© ${year} SynMax. All rights reserved.`,
  contactLabel = 'For further information, please contact',
  email = 'info@synmax.com',
  website = { label: 'SynMax.com', href: 'https://synmax.com' },
}: FooterProps) {
  return (
    <Box
      component="footer"
      style={{
        background: token.background,
        borderTop: '1px solid var(--mantine-color-default-border)',
        padding: '14px 20px',
      }}
    >
      <Group justify="space-between" align="center" wrap="wrap" gap="md">
        <Text fz={12} c={token.textSecondary}>
          {copyright}
        </Text>
        <Group gap={12} align="center" wrap="wrap">
          <Text fz={12} c={token.textSecondary}>
            {contactLabel}
          </Text>
          <Group gap={6} align="center" wrap="nowrap">
            <Mail01 width={14} height={14} style={{ color: token.textSecondary, flexShrink: 0 }} aria-hidden />
            <Anchor href={`mailto:${email}`} fz={12} c={token.text} underline="always">
              {email}
            </Anchor>
          </Group>
          <Text fz={12} c={token.textSecondary} aria-hidden>
            |
          </Text>
          <Anchor href={website.href} fz={12} c={token.text} underline="always" target="_blank" rel="noreferrer">
            {website.label}
          </Anchor>
        </Group>
      </Group>
    </Box>
  )
}
