import { UnstyledButton } from '@mantine/core';
import { ArrowLeft, ChevronDown, Expand01, Trash01 } from '@untitledui/icons';
import { useEffect, useState, type CSSProperties } from 'react';
import { IconButton, StatusDot } from '../ui';
import type { MapAreaOfInterest } from '../lib/area';
import { Flag, flagsOf } from '../overlays/flag';
import { SatelliteImageViewer } from '../overlays/SatelliteImageViewer';
import classes from './MapSidePanel.module.css';
import { formatCoords } from '../lib/coords';
import type { MapFeature, MapFeatureKind } from '../types';

const HIDDEN = new Set(['Flag', 'Flags']);

export interface MapSidePanelProps {
  kinds: Record<string, MapFeatureKind>;
  selected: MapFeature | null;
  onSelect: (feature: MapFeature | null) => void;
  areas: MapAreaOfInterest[];
  onRemoveArea: (id: string) => void;
  /** Area to outline on the map while its row is hovered. */
  onHoverArea?: (id: string | null) => void;
  /** Keep the satellite-chip card when nothing is selected yet. */
  emptyChip?: boolean;
}

export type MapPanelSide = 'left' | 'right';

function KindSymbol({ kind }: { kind?: MapFeatureKind }) {
  if (!kind) return <StatusDot color="primary" size={6} />;
  if (!kind.icon) return <StatusDot color={kind.color} size={8} />;
  return <img className={classes.kindIcon} src={kind.icon.default.url} alt="" />;
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/**
 * Panel beside the map for what you've picked on it: the selected feature's details and imagery, and the
 * areas of interest you've drawn with what falls inside them. Later sections (e.g. ports) stack here too.
 */
export function MapSidePanel({ kinds, selected, onSelect, areas, onRemoveArea, onHoverArea, emptyChip }: MapSidePanelProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [imageOpen, setImageOpen] = useState(false);
  useEffect(() => {
    setImageOpen(false);
  }, [selected?.id]);
  const toggle = (id: string) => {
    const next = new Set(collapsed);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCollapsed(next);
  };

  if (selected) {
    const kind = kinds[selected.kind];
    const flags = flagsOf(selected);
    const properties = Object.entries(selected.properties).filter(([key]) => !HIDDEN.has(key));
    return (
      <aside className={classes.panel} aria-label={`${selected.name} details`}>
        <header className={classes.header}>
          {areas.length > 0 && (
            <IconButton label="Back to areas of interest" icon={<ArrowLeft size={16} />} size={28} onClick={() => onSelect(null)} />
          )}
          <div className={classes.title}>
            <span className={classes.name}>
              {selected.name}
              {flags.map((flag) => (
                <Flag key={flag} flag={flag} />
              ))}
            </span>
            <span
              className={classes.kindPill}
              style={{ '--kind': kind?.icon?.color ?? `var(--atlas-${kind?.color ?? 'primary'})` } as CSSProperties}
            >
              {kind?.label ?? selected.kind}
            </span>
          </div>
        </header>
        <div className={classes.body}>
          {selected.image ? (
            <>
              <figure className={classes.chip}>
                <UnstyledButton
                  className={classes.enlarge}
                  aria-label={`Enlarge satellite imagery of ${selected.name}`}
                  onClick={() => setImageOpen(true)}
                >
                  <img src={selected.image.url} alt={selected.image.caption ?? `${selected.name} imagery`} />
                  <span className={classes.enlargeIcon}>
                    <Expand01 size={14} />
                  </span>
                </UnstyledButton>
                {selected.image.caption && <figcaption>{selected.image.caption}</figcaption>}
              </figure>
              <SatelliteImageViewer
                opened={imageOpen}
                onClose={() => setImageOpen(false)}
                name={selected.name}
                url={selected.image.url}
                caption={selected.image.caption}
              />
            </>
          ) : (
            <figure className={classes.chip}>
              <div className={classes.imageEmpty}>No imagery yet</div>
            </figure>
          )}
          <dl className={classes.properties}>
            {properties.map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            <div>
              <dt>Position</dt>
              <dd>{formatCoords(selected.position[1], selected.position[0])}</dd>
            </div>
          </dl>
        </div>
      </aside>
    );
  }

  if (emptyChip && areas.length === 0) {
    return (
      <aside className={classes.panel} aria-label="Selected feature">
        <header className={classes.header}>
          <div className={classes.title}>
            <span className={classes.name}>Click a feature on the map</span>
          </div>
        </header>
        <div className={classes.body}>
          <figure className={classes.chip}>
            <div className={classes.imageEmpty}>No imagery yet</div>
          </figure>
        </div>
      </aside>
    );
  }

  return (
    <aside className={classes.panel} aria-label="Areas of interest">
      <header className={classes.header}>
        <div className={classes.title}>
          <span className={classes.name}>Areas of interest</span>
          <span className={classes.kind}>{plural(areas.length, 'area')}</span>
        </div>
      </header>
      <div className={classes.body}>
        {areas.map((area) => {
          const open = !collapsed.has(area.id);
          return (
            <section
              key={area.id}
              className={classes.area}
              onMouseEnter={() => onHoverArea?.(area.id)}
              onMouseLeave={() => onHoverArea?.(null)}
            >
              <div className={classes.areaHeader}>
                <UnstyledButton
                  className={classes.areaToggle}
                  data-open={open || undefined}
                  aria-expanded={open}
                  onClick={() => toggle(area.id)}
                >
                  <ChevronDown size={16} />
                  <span className={classes.areaName}>{area.name}</span>
                  <span className={classes.count}>{plural(area.inside.length, 'feature')}</span>
                </UnstyledButton>
                <IconButton label={`Delete ${area.name}`} icon={<Trash01 size={14} />} size={28} onClick={() => onRemoveArea(area.id)} />
              </div>
              {open &&
                (area.inside.length > 0 ? (
                  <ul className={classes.features}>
                    {area.inside.map((feature) => (
                      <li key={feature.id}>
                        <UnstyledButton className={classes.feature} onClick={() => onSelect(feature)}>
                          <KindSymbol kind={kinds[feature.kind]} />
                          <span className={classes.featureName}>{feature.name}</span>
                          <span className={classes.count}>{kinds[feature.kind]?.label}</span>
                        </UnstyledButton>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={classes.empty}>Nothing shown on the map falls inside this area.</p>
                ))}
            </section>
          );
        })}
      </div>
    </aside>
  );
}
