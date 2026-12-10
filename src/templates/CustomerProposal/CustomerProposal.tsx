import { ActionIcon, Box, Button, Group, SimpleGrid, Stack, Text } from '@mantine/core'
import { Edit05 } from '@untitledui/icons'
import { useBrand } from '../../ThemeProvider'
import { Header } from '../../components/Header'
import { Section } from '../../components/Section'
import { Table, type TableColumn, type TableRow } from '../../components/Table'
import { token } from '../../theme'

const noop = () => {}

/** Proposed-scope body: a label + placeholder value for each line. */
const SCOPE: { label: string; value: string }[] = [
  { label: 'Product', value: '[Product or dataset]' },
  { label: 'Coverage', value: '[Included areas]' },
  { label: 'Deliverables', value: '[Access, updates and support]' },
]

const USE_CASE_COLUMNS: TableColumn[] = [
  { key: 'useCase', label: 'Use case' },
  { key: 'helps', label: 'How the product helps' },
  { key: 'outcome', label: 'Expected outcome' },
]

const USE_CASE_ROWS: TableRow[] = [
  {
    useCase: 'Compare nearby operators',
    helps: 'Compare activity by operator or area',
    outcome: 'Prioritize operators for outreach',
  },
  { useCase: '[Customer workflow]', helps: '[Relevant capability]', outcome: '[Decision or action]' },
]

const PRICING_COLUMNS: TableColumn[] = [
  { key: 'item', label: 'Line' },
  { key: 'proposed', label: 'Proposed scope' },
  { key: 'expanded', label: 'Expanded scope' },
]

const PRICING_ROWS: TableRow[] = [
  { item: 'Areas', proposed: '2 areas', expanded: '3 areas' },
  { item: 'User seats', proposed: '5 seats', expanded: '8 seats' },
  { item: 'Coverage at $4,000 per area', proposed: '$8,000', expanded: '$12,000' },
  { item: 'Access at $200 per seat', proposed: '$1,000', expanded: '$1,600' },
  { item: 'Annual estimate', proposed: '$9,000', expanded: '$13,600' },
]

export interface CustomerProposalProps {
  /**
   * Show the editing affordances — the Header's pencils / branding / background
   * menu and the Section / Table pencils. Defaults to `false` (a clean read view).
   */
  editable?: boolean
}

/**
 * Customer Proposal — a sales-facing Atlas template. The {@link Header} up top,
 * then a "Proposal overview" {@link Section} holding the fit (two prompt cards)
 * and a proposed-scope card, two {@link Table}s (use cases and illustrative
 * pricing), and a "Next steps" section with the order-form CTA. Built only from
 * catalog components and driven by our tokens, so toggling Brand / color scheme
 * restyles the whole template at once.
 */
export function CustomerProposal({ editable = false }: CustomerProposalProps) {
  const { brand } = useBrand()
  // Atlas spaces components 8px apart; Editorial keeps its roomier rhythm.
  const componentGap = brand === 'atlas' ? 8 : 'md'
  // Sections / tables show their pencils only when edit handlers are supplied.
  const sectionEdit = editable
    ? { onEditTitle: noop, onEditSubtitle: noop, onOpenMenu: noop }
    : {}
  const tableEdit = editable
    ? {
        onEditTitle: noop,
        onOpenMenu: noop,
        onAddRow: noop,
        onAddColumn: noop,
        onEditColumn: noop,
        onDeleteColumn: noop,
        onDeleteRow: noop,
      }
    : {}

  return (
    <Box bg={token.background} p="md" style={{ minHeight: '100%' }}>
      <Stack gap={componentGap}>
        <Header
          editable={editable}
          category="Atlas · Customer proposal"
          title="Title"
          publishedLabel="Prepared [date] · Valid until [date]"
          description="Bottom line for this proposal. Name a customer, a product, and a scope in chat and Atlas replaces this with the fit, the offer, and the next step."
          onEditCategory={noop}
          onEditTitle={noop}
          onEditDescription={noop}
        />

        <Section
          title="Proposal overview"
          subtitle="The offer at a glance"
          {...sectionEdit}
        >
          <Stack gap={componentGap}>
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={componentGap}>
              <Section
                title="What you want to achieve"
                subtitle="Customer goal or decision"
                {...sectionEdit}
              >
                <></>
              </Section>
              <Section
                title="How the product helps"
                subtitle="Use case and expected outcome"
                {...sectionEdit}
              >
                <></>
              </Section>
            </SimpleGrid>

            <Section title="Proposed scope" subtitle="What this section covers" {...sectionEdit}>
              <Stack gap="sm">
                {SCOPE.map((line) => (
                  <Group key={line.label} justify="space-between" wrap="nowrap" align="flex-start">
                    <Box>
                      <Text fz="sm" c={token.text}>
                        {line.label}
                      </Text>
                      <Text fz="sm" c={token.textSecondary}>
                        {line.value}
                      </Text>
                    </Box>
                    {editable && (
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        size="sm"
                        aria-label={`Edit ${line.label}`}
                        onClick={noop}
                      >
                        <Edit05 size={15} color={token.textSecondary} />
                      </ActionIcon>
                    )}
                  </Group>
                ))}
              </Stack>
            </Section>
          </Stack>
        </Section>

        <Table
          title="Customer use cases"
          columns={USE_CASE_COLUMNS}
          rows={USE_CASE_ROWS}
          {...tableEdit}
        />

        <Table title="Explore pricing" columns={PRICING_COLUMNS} rows={PRICING_ROWS} {...tableEdit} />

        <Section title="Next steps" subtitle="What this section covers" {...sectionEdit}>
          <Button>Request order form</Button>
        </Section>
      </Stack>
    </Box>
  )
}
