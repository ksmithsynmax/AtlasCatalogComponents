import { Fragment, type ReactNode } from 'react'
import { ActionIcon, Box, Button, Group, SimpleGrid, Stack, Text } from '@mantine/core'
import { Edit05 } from '@untitledui/icons'
import { useBrand } from '../../ThemeProvider'
import { Header } from '../../components/Header'
import { Section } from '../../components/Section'
import { SideNavReport } from '../../components/SideNav'
import { Table, type TableColumn, type TableRow } from '../../components/Table'
import { token } from '../../theme'

const noop = () => {}

/** One label + value line in the proposed-scope card. */
export interface ScopeLine {
  label: string
  value: string
}

/** Proposed-scope body: a label + placeholder value for each line. */
const SCOPE: ScopeLine[] = [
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

/**
 * Default content for every editable field. Exported so the Storybook Controls
 * panel can pre-fill its inputs from the same source of truth the component uses.
 */
export const customerProposalDefaults = {
  category: 'Atlas · Customer proposal',
  title: 'Title',
  publishedLabel: 'Prepared [date] · Valid until [date]',
  description:
    'Bottom line for this proposal. Name a customer, a product, and a scope in chat and Atlas replaces this with the fit, the offer, and the next step.',
  achieveBody:
    'Describe the decision or outcome the customer is working toward. Name it in chat and Atlas fills this in.',
  helpsBody:
    'Explain the capability that supports that goal and the outcome it drives for the customer.',
  scope: SCOPE,
  useCaseColumns: USE_CASE_COLUMNS,
  useCaseRows: USE_CASE_ROWS,
  pricingColumns: PRICING_COLUMNS,
  pricingRows: PRICING_ROWS,
  ctaLabel: 'Request order form',
} satisfies Required<Omit<CustomerProposalProps, 'editable'>>

export interface CustomerProposalProps {
  /**
   * Show the editing affordances — the Header's pencils / branding / background
   * menu and the Section / Table pencils. Defaults to `false` (a clean read view).
   */
  editable?: boolean
  /** Header eyebrow / category line. */
  category?: string
  /** Header title. */
  title?: string
  /** Header metadata line, e.g. prepared / valid-until dates. */
  publishedLabel?: string
  /** Header lead paragraph. */
  description?: string
  /** Body text for the "What you want to achieve" overview card. */
  achieveBody?: string
  /** Body text for the "How the product helps" overview card. */
  helpsBody?: string
  /** Label + value lines in the "Proposed scope" card. */
  scope?: ScopeLine[]
  /** Columns for the "Customer use cases" table. */
  useCaseColumns?: TableColumn[]
  /** Rows for the "Customer use cases" table. */
  useCaseRows?: TableRow[]
  /** Columns for the "Explore pricing" table. */
  pricingColumns?: TableColumn[]
  /** Rows for the "Explore pricing" table. */
  pricingRows?: TableRow[]
  /** Label on the "Next steps" call-to-action button. */
  ctaLabel?: string
}

/**
 * Customer Proposal — a sales-facing Atlas template. The {@link Header} up top,
 * then a "Proposal overview" {@link Section} holding the fit (two prompt cards)
 * and a proposed-scope card, two {@link Table}s (use cases and illustrative
 * pricing), and a "Next steps" section with the order-form CTA. Built only from
 * catalog components and driven by our tokens, so toggling Brand / color scheme
 * restyles the whole template at once.
 */
export function CustomerProposal({
  editable = false,
  category = customerProposalDefaults.category,
  title = customerProposalDefaults.title,
  publishedLabel = customerProposalDefaults.publishedLabel,
  description = customerProposalDefaults.description,
  achieveBody = customerProposalDefaults.achieveBody,
  helpsBody = customerProposalDefaults.helpsBody,
  scope = customerProposalDefaults.scope,
  useCaseColumns = customerProposalDefaults.useCaseColumns,
  useCaseRows = customerProposalDefaults.useCaseRows,
  pricingColumns = customerProposalDefaults.pricingColumns,
  pricingRows = customerProposalDefaults.pricingRows,
  ctaLabel = customerProposalDefaults.ctaLabel,
}: CustomerProposalProps) {
  const { brand } = useBrand()
  const isEditorial = brand === 'editorial'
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

  // On Editorial, wrap a bare panel (e.g. a Table) in a title-less Section so it
  // gets the same horizontal inset as the Section pages; Atlas uses it as-is.
  const panel = (node: ReactNode) => (isEditorial ? <Section>{node}</Section> : node)

  // Editorial groups the three overview subsections inside one shared card the
  // same color as the report tables (`token.card`); the subsections go
  // transparent so that surface shows through. Atlas keeps each as its own
  // bordered card, so it needs no override.
  const overviewSurface = isEditorial ? 'transparent' : undefined

  // A paragraph of body copy for an overview card, with an edit pencil beside it
  // in edit mode (mirroring the proposed-scope lines below).
  const cardBody = (text: string, label: string) => (
    <Group gap={6} align="flex-start" wrap="nowrap">
      <Text fz="sm" c={token.textSecondary} style={{ flex: 1 }}>
        {text}
      </Text>
      {editable && (
        <ActionIcon variant="subtle" color="gray" size="sm" aria-label={label} onClick={noop}>
          <Edit05 size={15} color={token.textSecondary} />
        </ActionIcon>
      )}
    </Group>
  )

  const overviewBody = (
    <Stack gap={componentGap}>
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={componentGap}>
        <Section
          title="What you want to achieve"
          subtitle="Customer goal or decision"
          background={overviewSurface}
          {...sectionEdit}
        >
          {cardBody(achieveBody, 'Edit what you want to achieve')}
        </Section>
        <Section
          title="How the product helps"
          subtitle="Use case and expected outcome"
          background={overviewSurface}
          {...sectionEdit}
        >
          {cardBody(helpsBody, 'Edit how the product helps')}
        </Section>
      </SimpleGrid>

      <Section
        title="Proposed scope"
        subtitle="What this section covers"
        background={overviewSurface}
        {...sectionEdit}
      >
        <Stack gap="sm">
          {scope.map((line) => (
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
  )

  // The report's pages, in order. On Editorial these render in a SideNavReport
  // (the rail pinned flush to the left edge); on Atlas they stack as plain
  // sections with no rail.
  const pages = [
    {
      id: 'cp-overview',
      label: 'Overview',
      content: (
        <Section title="Proposal overview" subtitle="The offer at a glance" {...sectionEdit}>
          {isEditorial ? <Box bg={token.card}>{overviewBody}</Box> : overviewBody}
        </Section>
      ),
    },
    {
      id: 'cp-use-cases',
      label: 'Use cases',
      content: panel(
        <Table title="Customer use cases" columns={useCaseColumns} rows={useCaseRows} {...tableEdit} />
      ),
    },
    {
      id: 'cp-pricing',
      label: 'Pricing',
      content: panel(
        <Table title="Explore pricing" columns={pricingColumns} rows={pricingRows} {...tableEdit} />
      ),
    },
    {
      id: 'cp-next-steps',
      label: 'Next steps',
      content: (
        <Section title="Next steps" subtitle="What this section covers" {...sectionEdit}>
          <Button>{ctaLabel}</Button>
        </Section>
      ),
    },
  ]

  const header = (
    <Header
      editable={editable}
      showPages
      navPages={pages.map((p) => ({ id: p.id, label: p.label }))}
      onAddPage={noop}
      category={category}
      title={title}
      publishedLabel={publishedLabel}
      description={description}
      onEditCategory={noop}
      onEditTitle={noop}
      onEditDescription={noop}
    />
  )

  // Atlas: the header above its stacked sections, boxed with the usual padding.
  if (!isEditorial) {
    return (
      <Box bg={token.background} p="md" style={{ minHeight: '100%' }}>
        <Stack gap={componentGap}>
          {header}
          {pages.map((page) => (
            <Fragment key={page.id}>{page.content}</Fragment>
          ))}
        </Stack>
      </Box>
    )
  }

  // Editorial: a full-bleed report with the rail pinned flush to the left edge.
  return (
    <Box bg={token.background} style={{ minHeight: '100%' }}>
      <SideNavReport pages={pages} header={header} editable={editable} onEditPageLabel={editable ? noop : undefined} />
    </Box>
  )
}
