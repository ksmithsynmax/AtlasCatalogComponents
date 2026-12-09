import type { ReactNode } from 'react'
import classes from './TimelineRail.module.css'

export interface TimelineEntry {
  id: string
  content: ReactNode
}

export interface TimelineRailProps {
  entries: TimelineEntry[]
}

/** Vertical timeline: an open circle on a dashed rail beside each entry. Order the entries yourself. */
export function TimelineRail({ entries }: TimelineRailProps) {
  return (
    <ol className={classes.root}>
      {entries.map((entry, index) => (
        <li key={entry.id} className={classes.entry}>
          <span className={classes.rail} aria-hidden data-last={index === entries.length - 1 || undefined}>
            <span className={classes.node} />
          </span>
          <div className={classes.body}>{entry.content}</div>
        </li>
      ))}
    </ol>
  )
}
