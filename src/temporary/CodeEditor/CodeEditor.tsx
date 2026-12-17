import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Box } from '@mantine/core'
import { ChartCard } from '../../charts/ChartCard'
import { Button } from '../../components/Button'
import { useBrand } from '../../ThemeProvider'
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
  /** Language shown in the Editorial header meta (e.g. "SQL"). Editorial only. */
  language?: string
  /** An error to surface: a red square on `line` (1-based) + a message below. Editorial only. */
  error?: { line: number; message: string }
  /** When set, shows a "Run query" button in the Editorial header. Editorial only. */
  onRun?: () => void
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

/**
 * Editorial coloring per the spec: "blue keywords, bold functions, pale
 * strings, grey comments. No pink or green." Keywords carry the brand blue
 * (`primary`), functions stay ink but bold, everything quiet is secondary text.
 */
const EDITORIAL_TOKEN: Record<SqlTokenType, { color?: string; bold?: boolean }> = {
  keyword: { color: token.primary, bold: true },
  function: { color: token.text, bold: true },
  string: { color: token.textSecondary },
  number: { color: token.textSecondary },
  comment: { color: token.textSecondary },
  punct: { color: token.textSecondary },
  plain: {}, // inherits the base text color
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

/** Tokenize, then split into per-line token runs (for the gutter/line layout). */
function tokenizeLines(code: string): SqlToken[][] {
  const lines: SqlToken[][] = [[]]
  for (const tok of tokenizeSql(code)) {
    const parts = tok.value.split('\n')
    parts.forEach((part, index) => {
      if (index > 0) lines.push([])
      if (part) lines[lines.length - 1].push({ type: tok.type, value: part })
    })
  }
  return lines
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

/**
 * Picks the brand presentation: Editorial gets the flat header + gutter panel;
 * Atlas keeps its existing ChartCard-wrapped overlay editor, unchanged.
 */
export function CodeEditor(props: CodeEditorProps) {
  const { brand } = useBrand()
  return brand === 'editorial' ? <EditorialCodeEditor {...props} /> : <AtlasCodeEditor {...props} />
}

function AtlasCodeEditor({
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

/** Renders one line's tokens with the Editorial color/weight map. */
function renderEditorialLine(tokens: SqlToken[]): ReactNode {
  if (tokens.length === 0) return '\u200b' // zero-width space keeps empty lines tall
  return tokens.map((tok, index) => {
    const style = EDITORIAL_TOKEN[tok.type]
    return (
      <span key={index} style={{ color: style.color, fontWeight: style.bold ? 700 : undefined }}>
        {tok.value}
      </span>
    )
  })
}

/**
 * Editorial code editor: a flat panel with a header (`QUERY · SQL` left,
 * `READ ONLY · N LINES` or a Run button right), a line-number gutter, and
 * read-only-by-default syntax highlighting. Long lines scroll sideways (never
 * wrap). When editing, the caret's line is highlighted; an `error` paints a red
 * square in the gutter and a single message below. Tokens only.
 */
function EditorialCodeEditor({
  title = 'Query',
  value,
  defaultValue = DATA_METRICS_SQL,
  onChange,
  readOnly = false,
  height = 320,
  language = 'SQL',
  error,
  onRun,
}: CodeEditorProps) {
  const isControlled = value !== undefined
  const [internal, setInternal] = useState(defaultValue)
  const code = isControlled ? value : internal

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const preRef = useRef<HTMLPreElement>(null)
  const gutterRef = useRef<HTMLDivElement>(null)

  const [activeLine, setActiveLine] = useState<number | null>(null)
  const [focused, setFocused] = useState(false)

  const lines = useMemo(() => tokenizeLines(code), [code])
  const lineCount = lines.length

  const setCode = (next: string) => {
    if (!isControlled) setInternal(next)
    onChange?.(next)
  }

  // Read-only shows just the (readable, scrollable) highlight layer; editing
  // mounts a transparent textarea over it to capture input + the caret.
  const editing = !readOnly

  // Keep the gutter (and, while editing, the highlight layer) scrolled to match
  // whichever layer the user actually scrolls — the textarea when editing, the
  // highlight layer itself when read-only.
  const syncScroll = () => {
    const source = editing ? textareaRef.current : preRef.current
    if (!source) return
    if (editing && preRef.current) {
      preRef.current.scrollTop = source.scrollTop
      preRef.current.scrollLeft = source.scrollLeft
    }
    if (gutterRef.current) gutterRef.current.scrollTop = source.scrollTop
  }

  // Track the caret's line so we can highlight the active row while editing.
  const updateActiveLine = (ta: HTMLTextAreaElement) => {
    setActiveLine(ta.value.slice(0, ta.selectionStart).split('\n').length - 1)
  }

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

  const showActive = focused && !readOnly
  const meta = `${readOnly ? 'READ ONLY · ' : ''}${lineCount} ${lineCount === 1 ? 'LINE' : 'LINES'}`

  return (
    <Box className={classes.panel}>
      <Box className={classes.header}>
        <span className={classes.eyebrow}>
          {title} · {language}
        </span>
        {onRun ? (
          <Button size="xs" onClick={onRun}>
            Run query
          </Button>
        ) : (
          <span className={classes.eyebrow}>{meta}</span>
        )}
      </Box>

      <Box className={classes.divider} />

      <Box className={classes.body} style={{ height }}>
        <Box ref={gutterRef} className={classes.gutter} aria-hidden>
          {lines.map((_, index) => {
            const isError = error?.line === index + 1
            return (
              <Box
                key={index}
                className={classes.gutterLine}
                data-active={showActive && activeLine === index}
                data-error={isError}
              >
                {isError && <span className={classes.errorSquare} />}
                {index + 1}
              </Box>
            )
          })}
        </Box>

        {/* Highlight layer. While editing it's a silent visual under the
            textarea (aria-hidden); when read-only it IS the content — readable
            and the scroll driver, so there's no stray editable textbox. */}
        <pre
          ref={preRef}
          className={classes.pre}
          aria-hidden={editing || undefined}
          tabIndex={editing ? undefined : 0}
          onScroll={editing ? undefined : syncScroll}
          style={editing ? undefined : { pointerEvents: 'auto' }}
        >
          <code>
            {lines.map((lineTokens, index) => (
              <span key={index} className={classes.codeLine} data-active={showActive && activeLine === index}>
                {renderEditorialLine(lineTokens)}
              </span>
            ))}
          </code>
        </pre>

        {editing && (
          <textarea
            ref={textareaRef}
            className={classes.textarea}
            value={code}
            onChange={(event) => {
              setCode(event.target.value)
              updateActiveLine(event.currentTarget)
            }}
            onScroll={syncScroll}
            onKeyDown={handleKeyDown}
            onKeyUp={(event) => updateActiveLine(event.currentTarget)}
            onClick={(event) => updateActiveLine(event.currentTarget)}
            onSelect={(event) => updateActiveLine(event.currentTarget)}
            onFocus={(event) => {
              setFocused(true)
              updateActiveLine(event.currentTarget)
            }}
            onBlur={() => setFocused(false)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            style={{ caretColor: token.text }}
          />
        )}
      </Box>

      {error && (
        <Box className={classes.error}>
          <span className={classes.errorSquare} />
          {error.message}
        </Box>
      )}
    </Box>
  )
}
