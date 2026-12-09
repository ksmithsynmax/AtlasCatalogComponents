import { useLayoutEffect, useRef, useState } from 'react';
import { Flag, flagsOf } from '../overlays/flag';
import classes from './MapHoverCard.module.css';
import type { MapFeature } from '../types';

const HIDDEN = new Set(['Flag', 'Flags']);

export interface MapHoverCardProps {
  feature: MapFeature;
  /** Name and flag only, or the full property list. */
  detailed: boolean;
  x: number;
  y: number;
  bounds: { width: number; height: number };
}

/** Hover chip for a map feature. Compact is identity; detailed is the same facts as the click card. */
export function MapHoverCard({ feature, detailed, x, y, bounds }: MapHoverCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState({ left: x + 12, top: y + 12 });
  const flags = flagsOf(feature);
  const fields = detailed ? Object.entries(feature.properties).filter(([key]) => !HIDDEN.has(key)) : [];

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    setPlace({
      left: Math.min(Math.max(8, x + 12), Math.max(8, bounds.width - width - 8)),
      top: Math.min(Math.max(8, y + 12), Math.max(8, bounds.height - height - 8)),
    });
  }, [x, y, bounds.width, bounds.height, feature.id, detailed]);

  return (
    <div ref={ref} className={classes.card} data-detailed={detailed || undefined} style={{ left: place.left, top: place.top }}>
      <div className={classes.title}>
        <span className={classes.name}>{feature.name}</span>
        {flags.map((flag) => (
          <Flag key={flag} flag={flag} />
        ))}
      </div>
      {fields.length > 0 && (
        <dl className={classes.fields}>
          {fields.map(([key, value]) => (
            <div key={key} className={classes.field} data-wide={String(value).length > 18 || undefined}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
