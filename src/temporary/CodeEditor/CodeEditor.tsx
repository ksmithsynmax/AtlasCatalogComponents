import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Box } from '@mantine/core'
import { ChartCard } from '../../charts/ChartCard'
import { token } from '../../theme'
import classes from './CodeEditor.module.css'

/**
 * TEMPORARY COMPONENT — kept only so existing dashboards that already reference a
 * code editor don't break. Some of these may not be part of the long-term system.
 *
 * An editable, syntax-highlighted SQL pane. A transparent `<textarea>` sits over a
 * highlighted `<pre>` layer whose scroll is kept in sync; a tiny tokenizer colors
 * SQL using only palette tokens (keywords = primary, strings = success, numbers =
 * accent, functions = accent-1, comments = secondary text), so it restyles per
 * Brand / scheme. Pre-filled with the query behind the Data & Metrics grid.
 */
export interface CodeEditorProps {
  /** Card title. */
  title?: string
  /** Controlled value. When set, provide `onChange` too. */
  value?: string
  /** Initial value when uncontrolled. */
  defaultValue?: string
  /** Called with the new text on every edit. */
  onChange?: (value: string) => void
  /** Disable editing (still highlighted). */
  readOnly?: boolean
  /** Editor height in px. */
  height?: number
  /** Show the ChartCard edit pencil next to the title. */
  editable?: boolean
}

type SqlTokenType = 'keyword' | 'function' | 'string' | 'number' | 'comment' | 'punct' | 'plain'

const TOKEN_COLOR: Record<SqlTokenType, string | undefined> = {
  keyword: token.primary,
  function: token.accent1,
  string: token.success,
  number: token.accent2,
  comment: token.textSecondary,
  punct: token.textSecondary,
  plain: undefined, // inherits the base text color
}

const KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'GROUP', 'BY', 'ORDER', 'HAVING', 'JOIN', 'LEFT', 'RIGHT',
  'INNER', 'OUTER', 'FULL', 'ON', 'AS', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'LIMIT',
  'OFFSET', 'WITH', 'UNION', 'ALL', 'DISTINCT', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
  'BETWEEN', 'LIKE', 'ASC', 'DESC', 'INTERVAL', 'OVER', 'PARTITION', 'CAST', 'INTO',
  'VALUES', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'TABLE', 'CURRENT_DATE', 'DATE',
])

const FUNCTIONS = new Set([
  'AVG', 'SUM', 'COUNT', 'MIN', 'MAX', 'ROUND', 'COALESCE', 'NOW', 'DATE_TRUNC',
  'EXTRACT', 'LAG', 'LEAD', 'ABS',
])

/** Ordered scanner patterns — first match at the cursor wins. */
const PATTERNS: [SqlTokenType | 'word' | 'ws', RegExp][] = [
  ['comment', /^--[^\n]*/],
  ['comment', /^\/\*[\s\S]*?\*\//],
  ['string', /^'(?:[^']|'')*'/],
  ['number', /^\d+(?:\.\d+)?/],
  ['word', /^[A-Za-z_][A-Za-z0-9_]*/],
  ['ws', /^\s+/],
  ['punct', /^[^\sA-Za-z0-9_]+/],
]

interface SqlToken {
  type: SqlTokenType
  value: string
}

/** Split SQL into typed tokens for coloring. Unknown words fall back to `plain`. */
function tokenizeSql(code: string): SqlToken[] {
  const tokens: SqlToken[] = []
  let rest = code
  while (rest.length > 0) {
    let matched = false
    for (const [type, regex] of PATTERNS) {
      const match = regex.exec(rest)
      if (!match) continue
      const value = match[0]
      if (type === 'ws') {
        tokens.push({ type: 'plain', value })
      } else if (type === 'word') {
        const upper = value.toUpperCase()
        const wordType: SqlTokenType = KEYWORDS.has(upper)
          ? 'keyword'
          : FUNCTIONS.has(upper)
            ? 'function'
            : 'plain'
        tokens.push({ type: wordType, value })
      } else {
        tokens.push({ type, value })
      }
      rest = rest.slice(value.length)
      matched = true
      break
    }
    // Safety valve: consume one char if nothing matched (shouldn't happen).
    if (!matched) {
      tokens.push({ type: 'plain', value: rest[0] })
      rest = rest.slice(1)
    }
  }
  return tokens
}

export const DATA_METRICS_SQL = `-- SQL behind the Data & Metrics grid
-- Regional gas output vs each region's weekly average
SELECT
  region,
  day,
  output_bcf,
  AVG(output_bcf) OVER (PARTITION BY region) AS weekly_avg,
  output_bcf - AVG(output_bcf) OVER (PARTITION BY region) AS delta
FROM gas_ticks
WHERE day >= CURRENT_DATE - INTERVAL '7 days'
ORDER BY region, day;`

/** Shared text metrics so the textarea and highlight layer line up exactly. */
const BASE: CSSProperties = {
  position: 'absolute',
  inset: 0,
  margin: 0,
  padding: 12,
  border: 0,
  outline: 'none',
  fontFamily: 'var(--mantine-font-family-monospace)',
  fontSize: 13,
  lineHeight: 1.6,
  tabSize: 2,
  whiteSpace: 'pre',
  overflow: 'auto',
  boxSizing: 'border-box',
  background: 'transparent',
}

export function CodeEditor({
  title = 'Query',
  value,
  defaultValue = DATA_METRICS_SQL,
  onChange,
  readOnly = false,
  height = 320,
  editable = false,
}: CodeEditorProps) {
  const isControlled = value !== undefined
  const [internal, setInternal] = useState(defaultValue)
  const code = isControlled ? value : internal

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const preRef = useRef<HTMLPreElement>(null)

  const highlighted = useMemo<ReactNode[]>(
    () =>
      tokenizeSql(code).map((tok, index) => (
        <span key={index} style={{ color: TOKEN_COLOR[tok.type] }}>
          {tok.value}
        </span>
      )),
    [code],
  )

  const setCode = (next: string) => {
    if (!isControlled) setInternal(next)
    onChange?.(next)
  }

  // Keep the highlight layer scrolled to match the textarea.
  const syncScroll = () => {
    const ta = textareaRef.current
    const pre = preRef.current
    if (ta && pre) {
      pre.scrollTop = ta.scrollTop
      pre.scrollLeft = ta.scrollLeft
    }
  }

  // Insert two spaces on Tab instead of moving focus.
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Tab') return
    event.preventDefault()
    const ta = event.currentTarget
    const { selectionStart, selectionEnd } = ta
    const next = `${code.slice(0, selectionStart)}  ${code.slice(selectionEnd)}`
    setCode(next)
    requestAnimationFrame(() => {
      ta.selectionStart = ta.selectionEnd = selectionStart + 2
    })
  }

  return (
    <ChartCard title={title} height={height} editable={editable}>
      <Box pos="relative" h="100%">
        <pre
          ref={preRef}
          aria-hidden
          className={classes.highlight}
          style={{ ...BASE, color: token.text, pointerEvents: 'none' }}
        >
          <code>{highlighted}</code>
          {/* Trailing newline needs an extra line so heights match the textarea. */}
          {code.endsWith('\n') ? '\n' : null}
        </pre>
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          onScroll={syncScroll}
          onKeyDown={handleKeyDown}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          style={{ ...BASE, color: 'transparent', caretColor: token.text, resize: 'none' }}
        />
      </Box>
    </ChartCard>
  )
}
