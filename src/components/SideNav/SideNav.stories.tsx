import type { Meta, StoryObj } from '@storybook/react-vite'
import type { Decorator } from '@storybook/react-vite'
import { Box, Text } from '@mantine/core'
import { fn } from 'storybook/test'
import { token } from '../../theme'
import { Section } from '../Section'
import { SideNav, SideNavSection } from './SideNav'

const PAGES = [
  { value: 'page-1', label: 'Page 1' },
  { value: 'page-2', label: 'Page 2' },
  { value: 'page-3', label: 'Page 3' },
]

/**
 * The side nav is Editorial-only chrome. When the Brand toolbar is on Atlas the
 * component renders nothing (Atlas navigates via its header Tabs), so instead of
 * a blank frame we show a short note telling the reader to switch brands.
 * Storybook's sidebar can't be filtered by a toolbar global, so this is how we
 * make it clear the component isn't available on Atlas.
 */
const editorialOnly: Decorator = (Story, context) => {
  if (context.globals.brand === 'atlas') {
    return (
      <Box p="xl" maw={440}>
        <Text fw={600} c={token.text} mb={6}>
          Editorial-only component
        </Text>
        <Text c={token.textSecondary} fz="sm">
          The side nav belongs to the Editorial theme. Atlas navigates via its header Tabs
          instead — switch the Brand toolbar to Editorial to view this component.
        </Text>
      </Box>
    )
  }
  return <Story />
}

const meta = {
  title: 'Components/Side Nav',
  component: SideNav,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { items: PAGES },
  decorators: [editorialOnly],
} satisfies Meta<typeof SideNav>

export default meta
type Story = StoryObj<typeof meta>

/** Give the rail room to show its full height. Applied per-story (not globally)
 *  so the scrolling Report demo can take over the whole viewport. */
const framed: Decorator = (Story) => (
  <Box style={{ height: 460, display: 'flex', alignItems: 'stretch' }}>
    <Story />
  </Box>
)

/**
 * The page navigation: a numbered vertical rail. Toggle Brand in the toolbar to
 * flip its colors between Atlas and Editorial.
 */
export const Default: Story = {
  decorators: [framed],
}

/**
 * Edit state: the rail reveals its drag handle, a per-page rename pencil
 * (supplying `onEditLabel`), and an "Add a page" control (supplying
 * `onAddPage`), for building the report page by page.
 */
export const Editable: Story = {
  args: { editable: true, onEditLabel: fn(), onAddPage: fn() },
  decorators: [framed],
}

const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

/** Each report section, rendered with our Section component for its header + body. */
const SECTIONS = [
  {
    id: 'brief',
    label: 'Brief',
    subtitle: '01 · Brief',
    title: 'The brief',
    body: 'A top-level summary of the period: what happened, how much of it can be trusted, and what needs review.',
  },
  {
    id: 'explore',
    label: 'Explore',
    subtitle: '02 · Explore',
    title: 'Find and inspect incidents',
    body: 'Filter and drill into individual incidents, cross-checked against AIS tracking and satellite evidence.',
  },
  {
    id: 'analysis',
    label: 'Analysis',
    subtitle: '03 · Analysis',
    title: 'What the pattern shows',
    body: 'Charts that roll the incidents up by day, source label, category and region.',
  },
  {
    id: 'records',
    label: 'Records',
    subtitle: '04 · Records',
    title: 'Records',
    body: 'The underlying rows behind every number above, available for export and audit.',
  },
]

/**
 * In a real report `SideNavReport` computes this once and feeds it to every
 * rail. The manual Report demo below reconstructs that, so it shares one width
 * across the full nav and each slim marker to keep a constant left edge.
 */
const RAIL_WIDTH = Math.min(
  240,
  Math.max(92, Math.ceil(Math.max(...SECTIONS.map((s) => s.label.length)) * 9.2) + 40)
)

/**
 * A scrolling report, built the way the Editorial brief is: the first section
 * carries the full numbered rail (click a page to scroll to it), and every
 * section below it gets a slim `SideNavSection` that marks the current section
 * and offers a back-to-top control. Each section's header and body come from
 * our `Section` component. Scroll the preview to see it.
 */
export const Report: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <Box>
      {SECTIONS.map((section, i) => (
        <Box
          key={section.id}
          id={section.id}
          component="section"
          style={{ display: 'flex', alignItems: 'stretch', minHeight: '100vh' }}
        >
          {i === 0 ? (
            <SideNav
              {...args}
              items={SECTIONS.map((s) => ({ value: s.id, label: s.label }))}
              scrollToSection
              width={RAIL_WIDTH}
            />
          ) : (
            <SideNavSection
              index={i + 1}
              label={section.label}
              onBackToTop={() => scrollTo('brief')}
              width={RAIL_WIDTH}
            />
          )}
          <Box style={{ flex: 1 }}>
            <Section subtitle={section.subtitle} title={section.title}>
              <Text c={token.textSecondary} maw={640}>
                {section.body}
              </Text>
            </Section>
          </Box>
        </Box>
      ))}
    </Box>
  ),
}
