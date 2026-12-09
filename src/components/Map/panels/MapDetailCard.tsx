import { UnstyledButton } from '@mantine/core';
import { Expand01, XClose } from '@untitledui/icons';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { IconButton, StatusDot } from '../ui';
import { Flag, flagsOf } from '../overlays/flag';
import { SatelliteImageViewer } from '../overlays/SatelliteImageViewer';
import classes from './MapDetailCard.module.css';
import { formatCoords } from '../lib/coords';
import type { MapFeature, MapFeatureKind } from '../types';

const HIDDEN = new Set(['Flag', 'Flags']);
export const DETAIL_CARD_WIDTH = 280;

export interface MapDetailCardProps {
  feature: MapFeature;
  kind?: MapFeatureKind;
  onClose: () => void;
  /** Top-left corner in px within the map. */
  position: { x: number; y: number };
  onPositionChange: (position: { x: number; y: number }) => void;
  /** The map's size, so the card can't be dragged off it. */
  bounds: { width: number; height: number };
  onHeightChange: (height: number) => void;
}

/** Compact card floating over the map for the selected feature: its image and a few key facts. Drag the header to move it. */
export function MapDetailCard({ feature, kind, onClose, position, onPositionChange, bounds, onHeightChange }: MapDetailCardProps) {
  const properties = Object.entries(feature.properties).filter(([key]) => !HIDDEN.has(key));
  const flags = flagsOf(feature);
  const cardRef = useRef<HTMLElement>(null);
  const drag = useRef<{ pointerX: number; pointerY: number; x: number; y: number } | null>(null);
  const [imageOpen, setImageOpen] = useState(false);
  useEffect(() => {
    setImageOpen(false);
  }, [feature.id]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const observer = new ResizeObserver(([entry]) => onHeightChange(entry.borderBoxSize[0]?.blockSize ?? entry.contentRect.height));
    observer.observe(card);
    return () => observer.disconnect();
  }, [onHeightChange]);

  const startDrag = (event: PointerEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointerX: event.clientX, pointerY: event.clientY, x: position.x, y: position.y };
  };
  const moveDrag = (event: PointerEvent<HTMLElement>) => {
    const start = drag.current;
    if (!start) return;
    const height = cardRef.current?.offsetHeight ?? 0;
    onPositionChange({
      x: Math.min(Math.max(0, start.x + event.clientX - start.pointerX), bounds.width - DETAIL_CARD_WIDTH),
      y: Math.min(Math.max(0, start.y + event.clientY - start.pointerY), bounds.height - height),
    });
  };
  const endDrag = () => {
    drag.current = null;
  };

  return (
    <aside ref={cardRef} className={classes.card} style={{ left: position.x, top: position.y, width: DETAIL_CARD_WIDTH }} aria-label={`${feature.name} details`}>
      <header className={classes.header} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
        <div className={classes.title}>
          <span className={classes.name}>
            {feature.name}
            {flags.map((flag) => (
              <Flag key={flag} flag={flag} />
            ))}
          </span>
          <span className={classes.kind}>
            {kind?.icon ? <img className={classes.kindIcon} src={kind.icon.default.url} alt="" /> : <StatusDot color={kind?.color ?? 'primary'} size={8} />}
            {kind?.label ?? feature.kind}
          </span>
        </div>
        <IconButton label="Close details" icon={<XClose size={16} />} size={28} onClick={onClose} />
      </header>
      {feature.image && (
        <figure className={classes.image}>
          <UnstyledButton
            className={classes.enlarge}
            aria-label={`Enlarge satellite imagery of ${feature.name}`}
            onClick={() => setImageOpen(true)}
          >
            <img src={feature.image.url} alt={feature.image.caption ?? `${feature.name} imagery`} draggable={false} />
            <span className={classes.enlargeIcon}>
              <Expand01 size={14} />
            </span>
          </UnstyledButton>
          {feature.image.caption && <figcaption>{feature.image.caption}</figcaption>}
        </figure>
      )}
      {feature.image && (
        <SatelliteImageViewer
          opened={imageOpen}
          onClose={() => setImageOpen(false)}
          name={feature.name}
          url={feature.image.url}
          caption={feature.image.caption}
        />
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
          <dd>{formatCoords(feature.position[1], feature.position[0])}</dd>
        </div>
      </dl>
    </aside>
  );
}
