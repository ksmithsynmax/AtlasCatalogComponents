import { Modal } from '@mantine/core';
import classes from './SatelliteImageViewer.module.css';

export interface SatelliteImageViewerProps {
  opened: boolean;
  onClose: () => void;
  name: string;
  url: string;
  caption?: string;
}

/** Large satellite still so an analyst can inspect the chip from the map or timeline. */
export function SatelliteImageViewer({ opened, onClose, name, url, caption }: SatelliteImageViewerProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size={720}
      radius="lg"
      centered
      title={<span className={classes.title}>Satellite Imagery — {name}</span>}
    >
      <img className={classes.image} src={url} alt={caption ?? `${name} satellite imagery`} />
      {caption && <p className={classes.caption}>{caption}</p>}
    </Modal>
  );
}
