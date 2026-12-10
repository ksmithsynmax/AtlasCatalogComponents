import { Box, Stack, Text } from '@mantine/core'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { ChartCard } from '../ChartCard'
import { seriesColor, TOOLTIP_PROPS } from '../chartTheme'

const DATA = [
  { name: 'API', value: 38, color: seriesColor(0) },
  { name: 'Web', value: 30, color: seriesColor(1) },
  { name: 'Desktop', value: 22, color: seriesColor(2) },
  { name: 'Mobile', value: 10, color: seriesColor(3) },
]

export interface DonutChartProps {
  title?: string
  height?: number
  /** Center figure, e.g. "13.9K". */
  total?: string
  /** Caption under the center figure. */
  totalLabel?: string
  /** Show pencils next to the title and legend (edit state). */
  editable?: boolean
}

/** Donut: share of sessions by source, with a center total. Rounded slice ends and gaps. */
export function DonutChart({
  title = 'Donut Chart',
  height = 264,
  total = '13.9K',
  totalLabel = 'Sessions',
  editable = false,
}: DonutChartProps) {
  return (
    <ChartCard title={title} height={height} editable={editable} legend={DATA.map((d) => ({ label: `${d.name} ${d.value}%`, color: d.color }))}>
      <Box pos="relative" h="100%">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={DATA}
              dataKey="value"
              nameKey="name"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={3}
              cornerRadius={6}
              startAngle={90}
              endAngle={-270}
              stroke="none"
              isAnimationActive={false}
            >
              {DATA.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip {...TOOLTIP_PROPS} formatter={(value, name) => [`${value}%`, name]} />
          </PieChart>
        </ResponsiveContainer>
        <Stack
          gap={0}
          align="center"
          justify="center"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <Text fz={26} fw={600} c="var(--color-text)" lh={1}>
            {total}
          </Text>
          <Text fz={12} c="var(--color-text-secondary)" mt={4}>
            {totalLabel}
          </Text>
        </Stack>
      </Box>
    </ChartCard>
  )
}
